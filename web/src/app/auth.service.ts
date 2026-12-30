import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  get token() {
    return sessionStorage.getItem('token');
  }

  login(email: string, password: string) {
    return this.http
      .post<{ accessToken: string }>('/api/auth/login', { email, password })
      .pipe(tap((res) => sessionStorage.setItem('token', res.accessToken)));
  }

  logout() {
    sessionStorage.removeItem('token');
  }
}
