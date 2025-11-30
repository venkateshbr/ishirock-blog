import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, switchMap, map } from 'rxjs';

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

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = '/api'; // Proxy will handle this in dev, absolute URL in prod

  constructor(private http: HttpClient) { }

  getPosts(): Observable<Post[]> {
    return this.http.get<Post[]>(`${this.apiUrl}/posts`);
  }

  getFeeds(): Observable<Feed[]> {
    return this.http.get<Feed[]>(`${this.apiUrl}/rss`);
  }

  addFeed(url: string, name: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/rss`, { url, name });
  }

  deleteFeed(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/rss?id=${id}`);
  }

  // Fetch API Key from backend
  private getApiKey(): Observable<string> {
    return this.http.get<{ openRouterApiKey: string }>(`${this.apiUrl}/config`).pipe(
      map(res => res.openRouterApiKey)
    );
  }

  summarize(articles: any[], model: string): Observable<{ title: string, content: string }> {
    return this.getApiKey().pipe(
      switchMap(apiKey => {
        const headers = new HttpHeaders({
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin, // Dynamic origin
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
    return this.http.post(`${this.apiUrl}/posts`, { title, content, tags });
  }
}
