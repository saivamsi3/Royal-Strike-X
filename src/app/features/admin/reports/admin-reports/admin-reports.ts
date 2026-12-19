/** Admin sales reports: totals, monthly revenue bars, top products, coupon performance. */ 
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { AdminReportService } from '../../../../core/services/admin-report.service';
import { AdminReports } from '../../../../shared/models/reports.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { Loading } from '../../../../shared/components/loading/loading';

/**
 * Sales analytics (Phase 11): 6-month revenue bars, top products,
 * coupon usage and all-time totals. All data comes from /api/admin/reports.
 */
@Component({
  selector: 'app-admin-reports',
  imports: [CurrencyPipe, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-reports.html'
})
export class AdminReportsPage {
  private readonly reportService = inject(AdminReportService);

  protected readonly data = signal<AdminReports | undefined>(undefined);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  /** Max monthly revenue, used to scale the bars. */
  protected readonly maxMonthRevenue = computed(() =>
    Math.max(1, ...(this.data()?.monthlyRevenue ?? []).map((point) => point.revenue))
  );

  /** Max product revenue for the horizontal bars. */
  protected readonly maxProductRevenue = computed(() =>
    Math.max(1, ...(this.data()?.topProducts ?? []).map((product) => product.revenue))
  );

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const reports = await firstValueFrom(this.reportService.get());
      this.data.set(reports);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected barHeight(revenue: number): string {
    const percent = Math.round((revenue / this.maxMonthRevenue()) * 100);
    return `${Math.max(2, percent)}%`;
  }

  protected barWidth(revenue: number): string {
    const percent = Math.round((revenue / this.maxProductRevenue()) * 100);
    return `${Math.max(2, percent)}%`;
  }

  protected monthLabel(month: string): string {
    const [year, monthNumber] = month.split('-').map(Number);
    return new Date(year, monthNumber - 1, 1).toLocaleDateString('en-IN', {
      month: 'short',
      year: '2-digit'
    });
  }
}
