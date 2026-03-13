import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export type Transaction = {
  id: number;
  title: string;
  date: string;            // ISO or short date string
  amount: number;          // positive or negative
  note?: string;
};

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private loadingSig = signal(false);
  private errorSig = signal<string | null>(null);
  private transactionsSig = signal<Transaction[]>([]);

  loading = computed(() => this.loadingSig());
  error = computed(() => this.errorSig());
  transactions = computed(() => this.transactionsSig());

  // Derived signals for charts
  weeklyLabels = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  weeklyDeposits = computed(() => {
    // Simple mock from transactions: map positive amounts onto weekdays
    const base = [420, 160, 280, 100, 320, 220, 400]; // fallback values
    const tx = this.transactionsSig();
    if (!tx.length) return base;
    const arr = Array(7).fill(0);
    tx.forEach((t, i) => {
      if (t.amount > 0) arr[i % 7] += Math.round(Math.abs(t.amount));
    });
    return arr.map((v, i) => v || base[i]);
  });

  weeklyWithdraws = computed(() => {
    const base = [120, 360, 120, 220, 100, 140, 380]; // fallback values
    const tx = this.transactionsSig();
    if (!tx.length) return base;
    const arr = Array(7).fill(0);
    tx.forEach((t, i) => {
      if (t.amount < 0) arr[i % 7] += Math.round(Math.abs(t.amount));
    });
    return arr.map((v, i) => v || base[i]);
  });

  expenseStats = computed(() => {
    // Pie segments; fallback if no transactions
    // Try to infer split from amounts; otherwise fixed
    const tx = this.transactionsSig();
    if (!tx.length) {
      return {
        labels: ['Entertainment', 'Bill Expense', 'Investment', 'Others'],
        values: [30, 15, 20, 35],
      };
    }
    // Create a rough split: negatives -> Bill/Others; positives -> Entertainment/Investment
    let ent = 0, bill = 0, inv = 0, oth = 0;
    tx.forEach((t, i) => {
      const val = Math.round(Math.abs(t.amount));
      if (t.amount > 0) {
        if (i % 2 === 0) ent += val; else inv += val;
      } else {
        if (i % 2 === 0) bill += val; else oth += val;
      }
    });
    const total = ent + bill + inv + oth || 1;
    const toPct = (n: number) => Math.round((n / total) * 100);
    return {
      labels: ['Entertainment', 'Bill Expense', 'Investment', 'Others'],
      values: [toPct(ent), toPct(bill), toPct(inv), toPct(oth)],
    };
  });

  constructor(private http: HttpClient) {}

  async load() {
    this.loadingSig.set(true);
    this.errorSig.set(null);
    try {
      // Dummy API: grab a few comments and turn them into "transactions"
      // You can swap to any open API you prefer.
      const data = await firstValueFrom(
        this.http.get<any[]>('https://jsonplaceholder.typicode.com/comments?_limit=6')
      );

      // Map into recent transactions with random +/- amounts
      const now = new Date();
      const tx: Transaction[] = (data ?? []).map((d, i) => {
        const day = new Date(now.getTime() - i * 86400000);
        const positive = i % 2 === 0;
        const amt = (Math.random() * 500 + 50) * (positive ? 1 : -1);
        return {
          id: d.id,
          title: (positive ? 'Deposit' : 'Payment') + ' - ' + (d.name || 'Transaction'),
          date: day.toLocaleDateString(),
          amount: Math.round(amt),
          note: d.email,
        };
      });

      this.transactionsSig.set(tx);
    } catch (e) {
      this.errorSig.set('Failed to load dashboard data.');
    } finally {
      this.loadingSig.set(false);
    }
  }
}
