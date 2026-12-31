import { Routes } from '@angular/router';
import { Applications } from './applications';
import { authGuard } from './auth.guard';
import { Dashboard } from './dashboard';
import { Login } from './login';
import { Reports } from './reports';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'dashboard', component: Dashboard, canActivate: [authGuard] },
  { path: 'applications', component: Applications, canActivate: [authGuard] },
  { path: 'reports', component: Reports, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' },
];
