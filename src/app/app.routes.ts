import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component')
      .then(m => m.HomeComponent)
  },
  {
    path: 'instructions',
    loadComponent: () => import('./pages/instructions/instructions.component')
      .then(m => m.InstructionsComponent)
  },
  {
    path: 'parsers',
    loadComponent: () => import('./pages/files/files.component')
      .then(m => m.FilesComponent)
  },
  {
    path: 'parsers/:parserId',
    loadComponent: () => import('./features/components/parsers/parser-detail.component/parser-detail.component')
      .then(m => m.ParserDetailComponent)
  },
  // Legacy /files aliases — keep so bookmarks don't break.
  { path: 'files', redirectTo: '/parsers', pathMatch: 'full' },
  { path: 'files/:parserId', redirectTo: '/parsers/:parserId', pathMatch: 'full' },
  {
    path: 'components',
    loadComponent: () => import('./pages/components/components.component')
    .then(m => m.ComponentsComponent)
  },
  {
    path: 'components/:parserId',
    loadComponent: () => import('./pages/components/components.component')
      .then(m => m.ComponentsComponent)
  },
  {
    path: 'components/:parserId/enums/:enumId',
    loadComponent: () =>
      import('./features/components/enums/enums-detail.component/enums-detail.component')
        .then(m => m.EnumsDetailComponent),
  },
  {
    path: 'components/:parserId/bitfields/:bitfieldId',
    loadComponent: () =>
      import('./features/components/bitfields/bitfields-detail.component/bitfields-detail.component')
        .then(m => m.BitfieldsDetailComponent),
  },
  {
    path: 'components/:parserId/objects/:objectId',
    loadComponent: () =>
      import('./features/components/objects/objects-detail.component/objects-detail.component')
        .then(m => m.ObjectsDetailComponent),
  },
  {
    path: 'review',
    loadComponent: () => import('./pages/review/review.component')
      .then(m => m.ReviewComponent)
  },
  {
    path: 'export',
    loadComponent: () => import('./pages/export/export.component')
      .then(m => m.ExportComponent)
  },
  {
    path: '**',
    redirectTo: '/instructions'
  }
];
