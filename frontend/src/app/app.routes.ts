import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/landing-page/landing-page.component').then(m => m.LandingPageComponent)
  },
  {
    path: 'instructions',
    loadComponent: () => import('./components/instructions/instructions.component').then(m => m.InstructionsComponent)
  },
  {
    path: 'files',
    loadComponent: () => import('./components/files/files.component').then(m => m.FilesComponent)
  },
  {
    path: 'components',
    loadComponent: () => import('./components/components/components.component').then(m => m.ComponentsComponent)
  },
  {
    path: 'review',
    loadComponent: () => import('./components/review/review.component').then(m => m.ReviewComponent)
  },
  {
    path: 'export',
    loadComponent: () => import('./components/export-files/export-files.component').then(m => m.ExportFilesComponent)
  },
  {
    path: 'parsers',
    loadComponent: () => import('./components/parser-list/parser-list.component').then(m => m.ParserListComponent)
  },
  {
    path: 'parser/:id',
    loadComponent: () => import('./components/parser-detail/parser-detail.component').then(m => m.ParserDetailComponent)
  }
];
