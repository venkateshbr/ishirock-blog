import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, switchMap, map, of, from, catchError } from 'rxjs';

export interface Post {
  id: number;
  title: string;
  content: string;
  created_at: string;
  tags?: string;
}

export interface Feed {
  id: number;
  url: string;
  name: string;
  created_at: string;
}

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private supabase: SupabaseClient;

  constructor(private http: HttpClient) {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  getPosts(): Observable<Post[]> {
    return from(this.supabase.from('posts').select('*').order('created_at', { ascending: false })).pipe(
      map((response: any) => {
        if (response.error) throw response.error;
        return response.data as Post[];
      })
    );
  }

  getFeeds(): Observable<Feed[]> {
    return from(this.supabase.from('feeds').select('*')).pipe(
      map((response: any) => {
        if (response.error) throw response.error;
        return response.data as Feed[];
      })
    );
  }

  addFeed(url: string, name: string): Observable<any> {
    return from(this.supabase.from('feeds').insert({ url, name })).pipe(
      map((response: any) => {
        if (response.error) throw response.error;
        return response.data;
      })
    );
  }

  deleteFeed(id: number): Observable<any> {
    return from(this.supabase.from('feeds').delete().eq('id', id)).pipe(
      map((response: any) => {
        if (response.error) throw response.error;
        return response.data;
      })
    );
  }

  // Fetch API Key from backend or local config
  private getApiKey(): Observable<string> {
    // Try fetching from Supabase config table first
    return from(this.supabase.from('config').select('value').eq('key', 'openRouterApiKey').single()).pipe(
      map((response: any) => {
        if (response.data && response.data.value) {
          return response.data.value;
        }
        // Fallback to local config if not found in DB (or if DB call fails/returns empty)
        if (environment.useLocalApiKey && environment.openRouterApiKey) {
          return environment.openRouterApiKey;
        }
        return '';
      }),
      // Catch error (e.g. table doesn't exist yet or network error) and fallback
      catchError(() => {
        if (environment.useLocalApiKey && environment.openRouterApiKey) {
          return of(environment.openRouterApiKey);
        }
        return of('');
      })
    );
  }

  summarize(articles: any[], model: string): Observable<{ title: string, content: string }> {
    return this.getApiKey().pipe(
      switchMap(apiKey => {
        if (!apiKey) {
          throw new Error('OpenRouter API Key not found. Please configure it in environment.ts');
        }
        const headers = new HttpHeaders({
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Ishirock Blog'
        });

        let articlesText = "";
        articles.forEach((art, i) => {
          articlesText += `Article ${i + 1}:\nTitle: ${art.title}\nContent: ${art.description || ''}\n\n`;
        });

        const prompt = `
        You are a tech blogger. Write a cohesive blog post summarizing the following news articles. 
        The blog post should have a catchy title and synthesize the information from these sources.
        
        ${articlesText}
        
        Format the output as JSON with 'title' and 'content' fields. Content should be HTML.
        `;

        const payload = {
          model: model,
          messages: [
            { role: "system", content: "You are a helpful assistant that writes blog posts based on news." },
            { role: "user", content: prompt }
          ],
          response_format: { type: "json_object" }
        };

        return this.http.post<any>('https://openrouter.ai/api/v1/chat/completions', payload, { headers }).pipe(
          map(response => {
            const contentStr = response.choices[0].message.content;
            try {
              return JSON.parse(contentStr);
            } catch (e) {
              return { title: 'Generated Summary', content: contentStr };
            }
          })
        );
      })
    );
  }

  createPost(title: string, content: string, tags: string): Observable<any> {
    return from(this.supabase.from('posts').insert({ title, content, tags })).pipe(
      map((response: any) => {
        if (response.error) throw response.error;
        return response.data;
      })
    );
  }
}
