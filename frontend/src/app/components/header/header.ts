import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <div class="flex-shrink-0">
            <a routerLink="/" class="text-xl font-semibold tracking-tight text-system-text hover:opacity-80 transition-opacity">
              Ishirock Blog
            </a>
          </div>
          <nav class="flex space-x-8">
            <a routerLink="/" routerLinkActive="text-system-blue" [routerLinkActiveOptions]="{exact: true}" class="text-sm font-medium text-gray-500 hover:text-system-text transition-colors">
              Blog
            </a>
            <a routerLink="/news" routerLinkActive="text-system-blue" class="text-sm font-medium text-gray-500 hover:text-system-text transition-colors">
              News
            </a>
            <a routerLink="/cv" routerLinkActive="text-system-blue" class="text-sm font-medium text-gray-500 hover:text-system-text transition-colors">
              CV
            </a>
          </nav>
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent { }
