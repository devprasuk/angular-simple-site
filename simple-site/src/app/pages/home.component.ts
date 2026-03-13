import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// Forms for the search box in the header
import { FormsModule } from '@angular/forms';

// ng2-charts v10 uses a standalone directive (no NgModule)
import { BaseChartDirective } from 'ng2-charts';

// Chart.js typings
import { ChartConfiguration } from 'chart.js';

// Your components/services (flat structure)
//import { SchemaRelationshipComponent } from '../components/schema-relationship.component';
import { DashboardService } from '../dashboard.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,            // for [(ngModel)]
    BaseChartDirective,     // ng2-charts v10 standalone directive
    //SchemaRelationshipComponent
  ],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
})
export class HomeComponent implements OnInit {

  /** Search box state (demo only) */
  search = signal<string>('');

  constructor(public db: DashboardService) {}

  ngOnInit(): void {
    // Load dashboard data once (dummy API → transactions + derived chart data)
    if (this.db.transactions().length === 0) {
      this.db.load();
    }
  }

  /* -------------------- Bar chart (Weekly Activity) -------------------- */

  /** Reactive bar data built from signals in DashboardService */
  barData = computed<ChartConfiguration<'bar'>['data']>(() => ({
    labels: this.db.weeklyLabels,
    datasets: [
      {
        label: 'Deposit',
        data: this.db.weeklyDeposits(),
        backgroundColor: '#10b981',  // green
        borderRadius: 8,
        barThickness: 22,
      },
      {
        label: 'Withdraw',
        data: this.db.weeklyWithdraws(),
        backgroundColor: '#3b82f6',  // blue
        borderRadius: 8,
        barThickness: 22,
      },
    ],
  }));

  /** Bar options */
  barOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      tooltip: { enabled: true }
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        grid: { color: '#e5e7eb' },
        ticks: { stepSize: 100 }
      },
    },
  };

  /* -------------------- Doughnut chart (Expense Statistics) -------------------- */

  /** Reactive doughnut data from derived stats in DashboardService */
  doughnutData = computed<ChartConfiguration<'doughnut'>['data']>(() => {
    const stat = this.db.expenseStats();
    return {
      labels: stat.labels,
      datasets: [
        {
          data: stat.values,
          backgroundColor: ['#6366f1', '#f97316', '#22c55e', '#a855f7'],
          borderWidth: 0,
        },
      ],
    };
  });

  /** Doughnut options */
  doughnutOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { usePointStyle: true, boxWidth: 10, boxHeight: 10 },
      },
      tooltip: { enabled: true },
    },
  };
}
