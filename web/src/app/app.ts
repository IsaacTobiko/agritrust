import { Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <h1>AgriTrust</h1>
    @if (auth.role() === 'officer' || auth.role() === 'admin') {
      <nav>
        <a routerLink="/applications">Applications</a> |
        <a routerLink="/reports">Reports</a>
      </nav>
    }
    <router-outlet />
  `,
})
export class App {
  auth = inject(AuthService);
}
