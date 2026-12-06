import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth/auth.guards';
import { Home } from './features/home/home';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Triage List',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/login/login').then((m) => m.Login),
    title: 'Admin Login | TriageList',
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/admin/admin-shell/admin-shell').then((m) => m.AdminShell),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard').then((m) => m.AdminDashboard),
        title: 'Admin Dashboard | TriageList',
      },
      {
        path: 'upload',
        loadComponent: () => import('./features/admin/upload/upload').then((m) => m.AdminUpload),
        title: 'Upload Resumes | Admin | TriageList',
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/admin/profile/profile').then((m) => m.AdminProfile),
        title: 'Profile | Admin | TriageList',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
