import { Routes } from '@angular/router';
import { Applications } from './applications';
import { authGuard } from './auth.guard';
import { Login } from './login';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'applications', component: Applications, canActivate: [authGuard] },
  { path: '**', redirectTo: 'applications' },
];
