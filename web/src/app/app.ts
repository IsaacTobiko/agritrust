import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <h1>AgriTrust</h1>
    <nav>
      <a routerLink="/applications">Applications</a> |
      <a routerLink="/reports">Reports</a>
    </nav>
    <router-outlet />
  `,
})
export class App {}
