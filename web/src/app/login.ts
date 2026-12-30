import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  template: `
    <h2>Officer login</h2>
    <form (ngSubmit)="submit()">
      <input type="email" name="email" placeholder="Email" [(ngModel)]="email" required />
      <input
        type="password"
        name="password"
        placeholder="Password"
        [(ngModel)]="password"
        required
      />
      <button type="submit">Log in</button>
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
      next: () => this.router.navigate(['/applications']),
      error: () => this.error.set('Wrong email or password'),
    });
  }
}
