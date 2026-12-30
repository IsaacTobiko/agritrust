import { DecimalPipe, PercentPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

interface Loan {
  _id: string;
  amount: number;
  turnover: number;
  months: number;
  balance: number;
  score?: number;
  status: string;
}

@Component({
  selector: 'app-applications',
  imports: [DecimalPipe, PercentPipe],
  template: `
    <h2>Loan applications</h2>
    <button (click)="logout()">Log out</button>
    <p>{{ error() }}</p>
    <table>
      <tr>
        <th>Amount</th>
        <th>Turnover</th>
        <th>Months</th>
        <th>AI score</th>
        <th>Balance</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
      @for (loan of loans(); track loan._id) {
        <tr>
          <td>{{ loan.amount | number }}</td>
          <td>{{ loan.turnover | number }}</td>
          <td>{{ loan.months }}</td>
          <td>{{ loan.score === undefined ? '-' : (loan.score | percent) }}</td>
          <td>{{ loan.balance | number }}</td>
          <td>{{ loan.status }}</td>
          <td>
            @if (loan.status === 'pending') {
              <button (click)="decide(loan, 'approved')">Approve</button>
              <button (click)="decide(loan, 'rejected')">Reject</button>
            }
            @if (loan.status === 'approved') {
              <button (click)="disburse(loan)">Disburse</button>
            }
          </td>
        </tr>
      } @empty {
        <tr>
          <td colspan="7">No applications</td>
        </tr>
      }
    </table>
  `,
})
export class Applications {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private router = inject(Router);

  loans = signal<Loan[]>([]);
  error = signal('');

  constructor() {
    this.load();
  }

  load() {
    this.http.get<Loan[]>('/api/loans').subscribe({
      next: (loans) => this.loans.set(loans),
      error: (e: HttpErrorResponse) => this.showError(e),
    });
  }

  decide(loan: Loan, status: 'approved' | 'rejected') {
    this.update(`/api/loans/${loan._id}/decision`, { status });
  }

  disburse(loan: Loan) {
    this.update(`/api/loans/${loan._id}/disburse`, {});
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  private update(url: string, body: object) {
    this.error.set('');
    this.http.patch(url, body).subscribe({
      next: () => this.load(),
      error: (e: HttpErrorResponse) => this.showError(e),
    });
  }

  private showError(e: HttpErrorResponse) {
    this.error.set(e.error?.message ?? 'Something went wrong');
  }
}
