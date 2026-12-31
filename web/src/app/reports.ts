import { DecimalPipe, PercentPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';

interface Report {
  _id: string;
  count: number;
  amount: number;
  balance: number;
  averageScore: number | null;
}

@Component({
  selector: 'app-reports',
  imports: [DecimalPipe, PercentPipe],
  template: `
    <h2>Reports</h2>
    <p>{{ error() }}</p>
    <table>
      <tr>
        <th>Status</th>
        <th>Loans</th>
        <th>Total amount</th>
        <th>Outstanding</th>
        <th>Average score</th>
      </tr>
      @for (row of rows(); track row._id) {
        <tr>
          <td>{{ row._id }}</td>
          <td>{{ row.count }}</td>
          <td>{{ row.amount | number }}</td>
          <td>{{ row.balance | number }}</td>
          <td>{{ row.averageScore === null ? '-' : (row.averageScore | percent) }}</td>
        </tr>
      } @empty {
        <tr>
          <td colspan="5">No data</td>
        </tr>
      }
    </table>
  `,
})
export class Reports {
  private http = inject(HttpClient);

  rows = signal<Report[]>([]);
  error = signal('');

  constructor() {
    this.http.get<Report[]>('/api/reports').subscribe({
      next: (rows) => this.rows.set(rows),
      error: () => this.error.set('Could not load reports'),
    });
  }
}
