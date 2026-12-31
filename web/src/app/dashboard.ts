import { DecimalPipe } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

interface Loan {
  _id: string;
  amount: number;
  balance: number;
  status: string;
}

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe, FormsModule],
  template: `
    <h2>My dashboard</h2>
    <button (click)="logout()">Log out</button>
    <p>Available limit: KES {{ available() | number }}</p>
    <p>{{ message() }}</p>

    <h3>Apply for a loan</h3>
    <form (ngSubmit)="apply()">
      <label>Months in business <input type="number" name="months" [(ngModel)]="months" /></label>
      <label>Monthly turnover <input type="number" name="turnover" [(ngModel)]="turnover" /></label>
      <label>Amount <input type="number" name="amount" [(ngModel)]="amount" /></label>
      <button type="submit">Apply</button>
    </form>

    <h3>My loans</h3>
    <label
      >M-Pesa phone <input name="phone" placeholder="2547XXXXXXXX" [(ngModel)]="phone"
    /></label>
    <label>Repay amount <input type="number" name="repay" [(ngModel)]="repayAmount" /></label>
    <button (click)="load()">Refresh</button>
    <table>
      <tr>
        <th>Amount</th>
        <th>Balance</th>
        <th>Status</th>
        <th>Action</th>
      </tr>
      @for (loan of loans(); track loan._id) {
        <tr>
          <td>{{ loan.amount | number }}</td>
          <td>{{ loan.balance | number }}</td>
          <td>{{ loan.status }}</td>
          <td>
            @if (loan.status === 'disbursed') {
              <button (click)="repay(loan)">Pay with M-Pesa</button>
            }
          </td>
        </tr>
      } @empty {
        <tr>
          <td colspan="4">No loans yet</td>
        </tr>
      }
    </table>
  `,
})
export class Dashboard {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private router = inject(Router);

  loans = signal<Loan[]>([]);
  available = signal(0);
  message = signal('');

  months = 12;
  turnover = 300000;
  amount = 10000;
  phone = '';
  repayAmount = 1;

  constructor() {
    this.load();
  }

  load() {
    this.http.get<Loan[]>('/api/loans/mine').subscribe({
      next: (loans) => this.loans.set(loans),
      error: (e: HttpErrorResponse) => this.showError(e),
    });
    this.http.get<{ available: number }>('/api/loans/limit').subscribe({
      next: (res) => this.available.set(res.available),
      error: (e: HttpErrorResponse) => this.showError(e),
    });
  }

  apply() {
    const body = { months: this.months, turnover: this.turnover, amount: this.amount };
    this.http.post('/api/loans', body).subscribe({
      next: () => {
        this.message.set('Application sent');
        this.load();
      },
      error: (e: HttpErrorResponse) => this.showError(e),
    });
  }

  repay(loan: Loan) {
    const body = { phone: this.phone, amount: this.repayAmount };
    this.http.post(`/api/payments/loans/${loan._id}/stk`, body).subscribe({
      next: () => this.message.set('Check your phone then click Refresh'),
      error: (e: HttpErrorResponse) => this.showError(e),
    });
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  private showError(e: HttpErrorResponse) {
    this.message.set(e.error?.message ?? 'Something went wrong');
  }
}
