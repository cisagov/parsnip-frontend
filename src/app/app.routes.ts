import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/instructions',
    pathMatch: 'full'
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
    path: 'components',
    loadComponent: () => import('./features/components/components.component')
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
