import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService, Feed } from '../../services/api';

@Component({
  selector: 'app-news',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-8 relative">
      <!-- Header & Actions -->
      <div class="border-b border-gray-200 pb-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-system-text sm:text-4xl">News Feed</h1>
          <p class="mt-4 text-lg text-gray-500">Curated updates from around the web.</p>
        </div>
        <div class="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <select [(ngModel)]="selectedModel" class="block w-full rounded-md border-0 py-1.5 pl-3 pr-10 text-gray-900 ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-system-blue sm:text-sm sm:leading-6">
                <option value="meta-llama/llama-3-8b-instruct">Llama 3 8B</option>
                <option value="mistralai/mistral-7b-instruct">Mistral 7B</option>
                <option value="google/gemma-7b-it">Gemma 7B</option>
            </select>
            <button (click)="summarizeSelected()" [disabled]="selectedArticles.length === 0 || summarizing" class="rounded-md bg-system-blue px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-system-blue disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap">
                <span *ngIf="!summarizing">Summarize Selected ({{selectedArticles.length}})</span>
                <span *ngIf="summarizing">Generating...</span>
            </button>
        </div>
      </div>

      <!-- RSS Management -->
      <div class="bg-gray-50 rounded-xl p-6 border border-gray-200">
        <h3 class="text-lg font-semibold text-system-text mb-4">Manage Feeds</h3>
        <div class="flex gap-4 mb-6">
          <input [(ngModel)]="newFeedName" placeholder="Feed Name" class="flex-1 rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-system-blue sm:text-sm sm:leading-6">
          <input [(ngModel)]="newFeedUrl" placeholder="RSS URL" class="flex-[2] rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-system-blue sm:text-sm sm:leading-6">
          <button (click)="addFeed()" [disabled]="!newFeedName || !newFeedUrl" class="rounded-md bg-system-blue px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-system-blue disabled:opacity-50 disabled:cursor-not-allowed">Add Feed</button>
        </div>
        
        <div class="flex flex-wrap gap-2">
            <div *ngFor="let feed of feeds" class="inline-flex items-center gap-x-1 rounded-md bg-white px-2 py-1 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-200">
                {{ feed.name }}
                <button (click)="deleteFeed(feed.id)" class="text-gray-400 hover:text-red-500 ml-1">
                    <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                    </svg>
                </button>
            </div>
        </div>
      </div>

      <!-- News Cards -->
      <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <div *ngFor="let item of newsItems" class="relative flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200 hover:shadow-md transition-shadow group">
          <!-- Selection Checkbox -->
          <div class="absolute top-3 right-3 z-10">
            <input type="checkbox" [checked]="isSelected(item)" (change)="toggleSelection(item)" class="h-5 w-5 rounded border-gray-300 text-system-blue focus:ring-system-blue cursor-pointer">
          </div>

          <div class="flex-1 p-6 flex flex-col justify-between">
            <div class="flex-1">
              <div class="flex items-center gap-x-2 text-xs mb-3">
                 <span class="font-medium text-system-blue">{{ item.source }}</span>
                 <span class="text-gray-500">•</span>
                 <time class="text-gray-500">{{ item.date | date:'shortDate' }}</time>
              </div>
              <a [href]="item.link" target="_blank" class="block mt-2">
                <p class="text-xl font-semibold text-system-text hover:text-system-blue transition-colors pr-6">{{ item.title }}</p>
                <p class="mt-3 text-base text-gray-600 line-clamp-3">{{ item.description }}</p>
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- Review Modal -->
      <div *ngIf="showReviewModal" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
        <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
          <div class="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" aria-hidden="true" (click)="closeReviewModal()"></div>
          <span class="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
          <div class="inline-block align-bottom bg-white rounded-lg px-4 pt-5 pb-4 text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full sm:p-6">
            <div>
              <div class="mt-3 text-center sm:mt-0 sm:text-left">
                <h3 class="text-lg leading-6 font-medium text-gray-900" id="modal-title">Review Blog Post</h3>
                <div class="mt-4 space-y-4">
                  <div>
                    <label for="post-title" class="block text-sm font-medium text-gray-700">Title</label>
                    <input [(ngModel)]="generatedPost.title" id="post-title" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-system-blue focus:ring-system-blue sm:text-sm">
                  </div>
                  <div>
                    <label for="post-content" class="block text-sm font-medium text-gray-700">Content (HTML)</label>
                    <textarea [(ngModel)]="generatedPost.content" id="post-content" rows="12" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-system-blue focus:ring-system-blue sm:text-sm font-mono"></textarea>
                  </div>
                  <div>
                    <label for="post-tags" class="block text-sm font-medium text-gray-700">Tags</label>
                    <input [(ngModel)]="generatedPost.tags" id="post-tags" placeholder="tech, news, summary" class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-system-blue focus:ring-system-blue sm:text-sm">
                  </div>
                </div>
              </div>
            </div>
            <div class="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
              <button (click)="approveAndPost()" [disabled]="posting" class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-system-blue text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-system-blue sm:col-start-2 sm:text-sm disabled:opacity-50">
                <span *ngIf="!posting">Approve & Post</span>
                <span *ngIf="posting">Posting...</span>
              </button>
              <button (click)="closeReviewModal()" class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-system-blue sm:mt-0 sm:col-start-1 sm:text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NewsComponent implements OnInit {
  feeds: Feed[] = [];
  newFeedName = '';
  newFeedUrl = '';
  selectedModel = 'meta-llama/llama-3-8b-instruct';

  // Mock data
  newsItems: any[] = [
    {
      id: 1,
      title: 'Angular 18 Released',
      link: 'https://angular.dev',
      description: 'Angular 18 brings a host of new features including zoneless change detection, signal-based inputs, and more.',
      source: 'Angular Blog',
      date: new Date()
    },
    {
      id: 2,
      title: 'Cloudflare Workers Python Support',
      link: 'https://blog.cloudflare.com',
      description: 'You can now write Cloudflare Workers in Python using the standard library and packages from PyPI.',
      source: 'Cloudflare',
      date: new Date()
    },
    {
      id: 3,
      title: 'OpenAI Releases GPT-4o',
      link: 'https://openai.com',
      description: 'GPT-4o is a new flagship model that can reason across audio, vision, and text in real time.',
      source: 'OpenAI',
      date: new Date()
    }
  ];

  selectedArticles: any[] = [];
  summarizing = false;
  showReviewModal = false;
  generatedPost = { title: '', content: '', tags: '' };
  posting = false;

  constructor(private api: ApiService) { }

  ngOnInit() {
    this.loadFeeds();
  }

  loadFeeds() {
    this.api.getFeeds().subscribe(feeds => this.feeds = feeds);
  }

  addFeed() {
    if (this.newFeedName && this.newFeedUrl) {
      this.api.addFeed(this.newFeedUrl, this.newFeedName).subscribe(() => {
        this.loadFeeds();
        this.newFeedName = '';
        this.newFeedUrl = '';
      });
    }
  }

  deleteFeed(id: number) {
    this.api.deleteFeed(id).subscribe(() => {
      this.loadFeeds();
    });
  }

  isSelected(item: any): boolean {
    return this.selectedArticles.some(a => a.id === item.id);
  }

  toggleSelection(item: any) {
    if (this.isSelected(item)) {
      this.selectedArticles = this.selectedArticles.filter(a => a.id !== item.id);
    } else {
      this.selectedArticles.push(item);
    }
  }

  summarizeSelected() {
    if (this.selectedArticles.length === 0) return;

    this.summarizing = true;
    this.api.summarize(this.selectedArticles, this.selectedModel).subscribe({
      next: (res) => {
        this.generatedPost = {
          title: res.title || 'Weekly Digest',
          content: res.content || '',
          tags: 'news, summary'
        };
        this.summarizing = false;
        this.showReviewModal = true;
      },
      error: (err) => {
        console.error(err);
        this.summarizing = false;
        alert('Failed to generate summary. Please try again.');
      }
    });
  }

  closeReviewModal() {
    this.showReviewModal = false;
  }

  approveAndPost() {
    this.posting = true;
    this.api.createPost(this.generatedPost.title, this.generatedPost.content, this.generatedPost.tags).subscribe({
      next: () => {
        this.posting = false;
        this.showReviewModal = false;
        this.selectedArticles = []; // Clear selection
        alert('Blog post published successfully!');
      },
      error: (err) => {
        console.error(err);
        this.posting = false;
        alert('Failed to publish post.');
      }
    });
  }
}
