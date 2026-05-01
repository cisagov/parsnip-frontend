import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home.component')
      .then(m => m.HomeComponent)
  },
  {
    path: 'overview',
    loadComponent: () => import('./pages/overview/overview.component')
      .then(m => m.OverviewComponent)
  },
  {
    path: 'walkthrough',
    loadComponent: () => import('./pages/walkthrough/walkthrough.component')
      .then(m => m.WalkthroughComponent)
  },
  {
    path: 'parsers',
    loadComponent: () => import('./pages/parsers/parsers.component')
      .then(m => m.ParsersComponent)
  },
  {
    path: 'parsers/:parserId',
    loadComponent: () => import('./features/components/parsers/parser-detail.component/parser-detail.component')
      .then(m => m.ParserDetailComponent)
  },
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
    path: 'components/:parserId/switches/:switchId',
    loadComponent: () =>
      import('./features/components/switches/switches-detail.component/switches-detail.component')
        .then(m => m.SwitchesDetailComponent),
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
    path: 'import',
    loadComponent: () => import('./pages/import/import.component')
      .then(m => m.ImportComponent)
  },
  {
    path: 'compile',
    loadComponent: () => import('./pages/compile/compile.component')
      .then(m => m.CompileComponent)
  },
  {
    path: '**',
    redirectTo: '/'
  }
];
