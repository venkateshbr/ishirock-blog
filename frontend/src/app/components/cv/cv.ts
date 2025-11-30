import { Component } from '@angular/core';

@Component({
  selector: 'app-cv',
  standalone: true,
  template: `
    <div class="max-w-2xl mx-auto">
      <div class="text-center mb-12">
        <h1 class="text-4xl font-bold tracking-tight text-system-text sm:text-5xl">Venkatesh</h1>
        <p class="mt-4 text-xl text-gray-500">Tech Enthusiast & Vibe Coder</p>
      </div>

      <div class="space-y-12">
        <section>
          <h2 class="text-2xl font-bold text-system-text mb-4 border-b border-gray-200 pb-2">About</h2>
          <p class="text-gray-600 leading-relaxed">
            Passionate developer building modern web experiences. I love exploring new technologies and finding creative solutions to complex problems.
            "Vibe coding" isn't just a phrase, it's a lifestyle of flow state and elegant code.
          </p>
        </section>

        <section>
          <h2 class="text-2xl font-bold text-system-text mb-4 border-b border-gray-200 pb-2">Experience</h2>
          <div class="space-y-6">
            <div class="group relative pl-8 border-l-2 border-gray-200 hover:border-system-blue transition-colors">
              <div class="absolute -left-[9px] top-0 h-4 w-4 rounded-full bg-white border-2 border-gray-300 group-hover:border-system-blue transition-colors"></div>
              <h3 class="text-lg font-semibold text-system-text">Senior Developer</h3>
              <p class="text-sm text-gray-500 mb-2">2020 - Present</p>
              <p class="text-gray-600">Leading frontend initiatives and architecting scalable solutions.</p>
            </div>
            <!-- Add more experience items here -->
          </div>
        </section>

        <section>
          <h2 class="text-2xl font-bold text-system-text mb-4 border-b border-gray-200 pb-2">Skills</h2>
          <div class="flex flex-wrap gap-2">
            <span class="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700">Angular</span>
            <span class="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700">Python</span>
            <span class="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700">Cloudflare Workers</span>
            <span class="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700">Tailwind CSS</span>
            <span class="px-3 py-1 rounded-full bg-gray-100 text-sm font-medium text-gray-700">LLM Integration</span>
          </div>
        </section>
      </div>
    </div>
  `
})
export class CvComponent { }
