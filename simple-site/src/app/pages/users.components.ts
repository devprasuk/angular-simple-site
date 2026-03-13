import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';

import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { firstValueFrom } from 'rxjs';

type CardItem = {
  id: number;
  type: 'Primary' | 'Secondary';
  bank: 'DBL Bank' | 'ABM Bank' | 'IBRC Bank' | 'MCP Bank' | string;
  numberMasked: string;
  holder: string;
  brand?: 'visa' | 'master' | 'amex' | 'generic';
};

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, BaseChartDirective],
  templateUrl: './users.html',
  styleUrls: ['./users.scss'],
})
export class UsersComponent implements OnInit {
  /** Header search */
  search = signal('');

  /** Palette used by both chart and legend (string[]) */
  readonly colorPalette: string[] = ['#6366f1', '#22c55e', '#f59e0b', '#06b6d4', '#a855f7'];

  /** My Cards (top) */
  myCards = signal<CardItem[]>([
    { id: 1, type: 'Primary',   bank: 'DBL Bank',  numberMasked: '3778 **** **** 1234', holder: 'Eddy Cusuma', brand: 'visa'    },
    { id: 2, type: 'Secondary', bank: 'ABM Bank',  numberMasked: '3778 **** **** 1234', holder: 'Eddy Cusuma', brand: 'master'  },
    { id: 3, type: 'Secondary', bank: 'MCP Bank',  numberMasked: '3778 **** **** 1234', holder: 'Eddy Cusuma', brand: 'generic' },
  ]);

  /** Right-side list */
  cards = signal<CardItem[]>([
    { id: 11, type: 'Secondary', bank: 'DBL Bank',  numberMasked: '**** **** **** 5960', holder: 'William', brand: 'visa'   },
    { id: 12, type: 'Secondary', bank: 'IBRC Bank', numberMasked: '**** **** **** 4320', holder: 'Michel',  brand: 'master' },
    { id: 13, type: 'Secondary', bank: 'ABM Bank',  numberMasked: '**** **** **** 7560', holder: 'Edward',  brand: 'visa'   },
  ]);

  /** New card form model */
  newCard = signal({
    type: 'Classic',
    name: 'My Cards',
    number: '',
    exp: '',
  });

  /** Derived expense stats */
  expenseStats = computed(() => {
    const counts: Record<string, number> = {};
    for (const c of this.cards()) counts[c.bank] = (counts[c.bank] ?? 0) + 1;

    const labels = Object.keys(counts).length
      ? Object.keys(counts)
      : ['DBL Bank', 'IBRC Bank', 'ABM Bank', 'MCP Bank'];

    const values = labels.map(l => counts[l] ?? 1);
    return { labels, values };
  });

  /** Doughnut chart data/options */
  doughnutData = computed<ChartConfiguration<'doughnut'>['data']>(() => {
    const e = this.expenseStats();
    return {
      labels: e.labels,
      datasets: [{
        data: e.values,
        backgroundColor: this.colorPalette, // ensure string[]
        borderWidth: 0,
      }],
    };
  });

  doughnutOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom', labels: { usePointStyle: true, boxHeight: 10, boxWidth: 10 } },
      tooltip: { enabled: true },
    },
  };

  constructor(private http: HttpClient) {}

  async ngOnInit() {
    try {
      const users = await firstValueFrom(
        this.http.get<any[]>('https://jsonplaceholder.typicode.com/users?_limit=6')
      );
      if (users?.length) {
        const names = users.map(u => u.name);
        this.myCards.update(list => list.map((c, i) => ({ ...c, holder: names[i % names.length] })));
        this.cards.update(list => list.map((c, i) => ({ ...c, holder: names[(i + 3) % names.length] })));
      }
    } catch {
      // keep defaults on failure
    }
  }

  addCard() {
    const { number, exp } = this.newCard();
    if (!number || !exp) return;

    const masked = this.maskCardNumber(number);
    const id = Math.max(0, ...this.cards().map(c => c.id)) + 1;
    this.cards.update(list => [
      ...list,
      { id, type: 'Secondary', bank: 'MCP Bank', numberMasked: masked, holder: 'New Holder', brand: 'generic' },
    ]);
    this.newCard.update(v => ({ ...v, number: '', exp: '' }));
  }

  private maskCardNumber(raw: string) {
    const last4 = raw.replace(/\s+/g, '').slice(-4).padStart(4, '•');
    return '**** **** **** ' + last4;
  }

  brandIcon(b?: CardItem['brand']): string {
    switch (b) {
      case 'visa':   return '🟦';
      case 'master': return '🟥';
      case 'amex':   return '🟩';
      default:       return '💳';
    }
  }
}
