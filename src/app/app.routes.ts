import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component')
      .then(m => m.HomeComponent)
  },
  {
    path: 'instructions',
    loadComponent: () => import('./features/instructions/instructions.component')
      .then(m => m.InstructionsComponent)
  },
  {
    path: 'files',
    loadComponent: () => import('./features/files/files.component')
      .then(m => m.FilesComponent)
  },
  {
    path: 'files/:name',
    loadComponent: () => import('./features/components/parsers/parser-detail.component/parser-detail.component')
      .then(m => m.ParserDetailComponent)
  },
  {
    path: 'components',
    loadComponent: () => import('./features/components/components/components.component')
      .then(m => m.ComponentsComponent)
  },
  {
    path: 'review',
    loadComponent: () => import('./features/review/review.component')
      .then(m => m.ReviewComponent)
  },
  {
    path: 'export',
    loadComponent: () => import('./features/export/export.component')
      .then(m => m.ExportComponent)
  },
  {
    path: '**',
    redirectTo: '/instructions'
  }
];
