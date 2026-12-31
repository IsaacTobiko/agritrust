import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { switchMap } from 'rxjs';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <h2>Log in or register</h2>
    <form (ngSubmit)="submit()">
      <input type="email" name="email" placeholder="Email" [(ngModel)]="email" required />
      <input
        type="password"
        name="password"
        placeholder="Password (8+ characters)"
        [(ngModel)]="password"
        required
      />
      <button type="submit">Log in</button>
      <button type="button" (click)="register()">Register</button>
    </form>
    <p>{{ error() }}</p>
  `,
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  error = signal('');

  submit() {
    this.auth.login(this.email, this.password).subscribe({
      next: (user) => this.open(user.role),
      error: () => this.error.set('Wrong email or password'),
    });
  }

  register() {
    this.auth
      .register(this.email, this.password)
      .pipe(switchMap(() => this.auth.login(this.email, this.password)))
      .subscribe({
        next: (user) => this.open(user.role),
        error: (e: HttpErrorResponse) => this.error.set(e.error?.message ?? 'Registration failed'),
      });
  }

  private open(role: string) {
    this.router.navigate([role === 'customer' ? '/dashboard' : '/applications']);
  }
}
