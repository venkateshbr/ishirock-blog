import { Routes } from '@angular/router';
import { BlogComponent } from './components/blog/blog';
import { NewsComponent } from './components/news/news';
import { CvComponent } from './components/cv/cv';

export const routes: Routes = [
    { path: '', component: BlogComponent },
    { path: 'news', component: NewsComponent },
    { path: 'cv', component: CvComponent },
    { path: '**', redirectTo: '' }
];
