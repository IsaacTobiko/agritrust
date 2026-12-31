import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { switchMap, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  role = signal(sessionStorage.getItem('role'));

  get token() {
    return sessionStorage.getItem('token');
  }

  register(email: string, password: string) {
    return this.http.post('/api/auth/register', { email, password });
  }

  login(email: string, password: string) {
    return this.http.post<{ accessToken: string }>('/api/auth/login', { email, password }).pipe(
      tap((res) => sessionStorage.setItem('token', res.accessToken)),
      switchMap(() => this.http.get<{ role: string }>('/api/auth/me')),
      tap((user) => {
        sessionStorage.setItem('role', user.role);
        this.role.set(user.role);
      }),
    );
  }

  logout() {
    sessionStorage.clear();
    this.role.set(null);
  }
}
