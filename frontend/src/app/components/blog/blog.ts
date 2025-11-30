import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService, Post } from '../../services/api';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-12">
      <div class="border-b border-gray-200 pb-8">
        <h1 class="text-3xl font-bold tracking-tight text-system-text sm:text-4xl">Latest Thoughts</h1>
        <p class="mt-4 text-lg text-gray-500">Insights on technology, coding, and everything in between.</p>
      </div>

      <div *ngIf="loading" class="text-center py-12">
        <div class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]" role="status">
          <span class="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">Loading...</span>
        </div>
      </div>

      <div *ngIf="!loading && posts.length === 0" class="text-center py-12 text-gray-500">
        No posts found. Check back later!
      </div>

      <div class="space-y-12">
        <article *ngFor="let post of posts" class="flex flex-col items-start justify-between">
          <div class="flex items-center gap-x-4 text-xs">
            <time [attr.datetime]="post.created_at" class="text-gray-500">{{ post.created_at | date:'mediumDate' }}</time>
            <span *ngIf="post.tags" class="relative z-10 rounded-full bg-gray-100 px-3 py-1.5 font-medium text-gray-600 hover:bg-gray-200">{{ post.tags }}</span>
          </div>
          <div class="group relative">
            <h3 class="mt-3 text-2xl font-semibold leading-6 text-system-text group-hover:text-gray-600">
              <span class="absolute inset-0"></span>
              {{ post.title }}
            </h3>
            <p class="mt-5 line-clamp-3 text-sm leading-6 text-gray-600">{{ post.content }}</p>
          </div>
        </article>
      </div>
    </div>
  `
})
export class BlogComponent implements OnInit {
  posts: Post[] = [];
  loading = true;

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.api.getPosts().subscribe({
      next: (data) => {
        this.posts = data;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to fetch posts', err);
        this.loading = false;
      }
    });
  }
}
