/** Admin overview: key metrics, revenue trend chart, top turfs, low stock, recent activity. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AdminDashboardService } from '../../../core/services/admin-dashboard.service';
import { AdminDashboard } from '../../../shared/models/dashboard.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { Loading } from '../../../shared/components/loading/loading';

/**
 * Real admin dashboard (Phase 10): counts, revenue trend, reports
 * (top turfs, low stock) and recent bookings/orders from the backend.
 */
@Component({
  selector: 'app-admin-dashboard',
  imports: [CurrencyPipe, RouterLink, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-dashboard.html'
})
export class AdminDashboardPage {
  private readonly dashboardService = inject(AdminDashboardService);

  protected readonly data = signal<AdminDashboard | undefined>(undefined);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  /** Max daily revenue, used to scale the trend bars. */
  protected readonly maxTrendRevenue = signal(0);

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const dashboard = await firstValueFrom(this.dashboardService.get());
      this.data.set(dashboard);
      this.maxTrendRevenue.set(
        Math.max(1, ...dashboard.revenueTrend.map((point) => point.revenue))
      );
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  /** Height percentage for a trend bar (2px minimum so zero is visible). */
  protected barHeight(revenue: number): string {
    const percent = Math.round((revenue / this.maxTrendRevenue()) * 100);
    return `${Math.max(2, percent)}%`;
  }

  protected dayLabel(date: string): string {
    const [year, month, day] = date.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    return d.toLocaleDateString('en-IN', { weekday: 'short' });
  }
}
