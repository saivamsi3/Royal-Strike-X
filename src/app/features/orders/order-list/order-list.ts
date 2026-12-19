/** My orders: list with status badges. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe, Location } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { OrderService } from '../../../core/services/order.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { Order } from '../../../shared/models/order.model';
import { orderStatusLabel } from '../../../shared/models/order.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { Loading } from '../../../shared/components/loading/loading';

/** Customer order history with status badges and cancellation. */
@Component({
  selector: 'app-order-list',
  imports: [CurrencyPipe, DatePipe, RouterLink, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './order-list.html'
})
export class OrderList {
  private readonly orderService = inject(OrderService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  /**
   * Back button: returns to the previous page (e.g. the account dashboard).
   * If this page was the first one opened (deep link), go to the account
   * dashboard instead of leaving the site.
   */
  protected goBack(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if (state && typeof state.navigationId === 'number' && state.navigationId > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/account']);
    }
  }

  protected readonly orders = signal<Order[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionMessage = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly busyOrderId = signal<number | null>(null);

  protected readonly statusLabel = orderStatusLabel;

  protected statusClass(status: Order['status']): string {
    switch (status) {
      case 'pending':
        return 'border border-amber-500/40 bg-amber-500/15 text-amber-300';
      case 'confirmed':
        return 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-sm shadow-emerald-500/20';
      case 'shipped':
        return 'border border-sky-500/40 bg-sky-500/15 text-sky-300 shadow-sm shadow-sky-500/20';
      case 'delivered':
        return 'border border-green-500/40 bg-green-500/20 text-green-300';
      case 'cancelled':
        return 'border border-[#A31C18]/40 bg-[#A31C18]/20 text-[#ff4d4d]';
      default:
        return 'border border-[#303030] bg-[#202020] text-zinc-300';
    }
  }

  constructor() {
    void this.reload();
  }

  protected async reload(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const result = await firstValueFrom(this.orderService.list(1, 50));
      this.orders.set(result.items);
      this.total.set(result.total);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected async cancel(order: Order): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Cancel Order',
      message: `Cancel order ${order.orderReference}? The items will return to stock.`,
      confirmText: 'Yes, Cancel Order',
      cancelText: 'Keep Order',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.busyOrderId.set(order.id);
    this.actionMessage.set(null);
    this.actionError.set(null);
    try {
      const updated = await firstValueFrom(this.orderService.cancel(order.id));
      this.actionMessage.set(
        `Order ${updated.orderReference} cancelled. The items are back in stock.`
      );
      await this.reload();
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busyOrderId.set(null);
    }
  }
}
