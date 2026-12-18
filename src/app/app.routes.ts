import { Routes } from '@angular/router';
import { AdminLayout } from './core/layout/admin-layout';

export const routes: Routes = [
  {
    path: '',
    component: AdminLayout,
    children: [
      {
        path: '',
        redirectTo: 'panel-gestion',
        pathMatch: 'full',
      },
      {
        path: 'panel-gestion',
        title: 'Panel de Gestión',
        loadComponent: () =>
          import('./features/gestion/panel-gestion').then((m) => m.PanelGestion),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'panel-gestion',
  },
];
