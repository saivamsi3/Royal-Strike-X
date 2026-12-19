/** Admin order list: filter by status, move orders through the lifecycle (ship/deliver/cancel). */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { AdminOrderService } from '../../../../core/services/order.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { Order, OrderStatus, orderStatusLabel } from '../../../../shared/models/order.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { Loading } from '../../../../shared/components/loading/loading';

/**
 * Admin order management: list with a status filter, status updates
 * (confirmed → shipped → delivered) and cancellation with automatic restock.
 * Status values always come from / go to the backend.
 */
@Component({
  selector: 'app-admin-orders',
  imports: [CurrencyPipe, DatePipe, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-orders.html'
})
export class AdminOrders {
  private readonly adminOrderService = inject(AdminOrderService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly orders = signal<Order[]>([]);
  protected readonly total = signal(0);
  protected readonly statusFilter = signal<OrderStatus | 'all'>('all');
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly busyOrderId = signal<number | null>(null);

  protected readonly statusLabel = orderStatusLabel;
  protected readonly filters: ReadonlyArray<OrderStatus | 'all'> = [
    'all',
    'pending',
    'confirmed',
    'shipped',
    'delivered',
    'cancelled'
  ];

  constructor() {
    void this.load();
  }

  protected async setFilter(status: OrderStatus | 'all'): Promise<void> {
    this.statusFilter.set(status);
    await this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const status = this.statusFilter();
      const result = await firstValueFrom(
        this.adminOrderService.list(status === 'all' ? undefined : status, 1, 50)
      );
      this.orders.set(result.items);
      this.total.set(result.total);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  /** The statuses an order can legally move to from its current state. */
  protected allowedStatuses(order: Order): OrderStatus[] {
    switch (order.status) {
      case 'pending':
        return ['confirmed', 'cancelled'];
      case 'confirmed':
        return ['shipped', 'cancelled'];
      case 'shipped':
        return ['delivered'];
      default:
        // delivered and cancelled are terminal
        return [];
    }
  }

  protected async changeStatus(order: Order, nextStatus: OrderStatus): Promise<void> {
    if (nextStatus === 'cancelled') {
      const confirmed = await this.confirmDialog.confirm({
        title: 'Cancel Order',
        message: `Cancel order ${order.orderReference}? Items will be restocked.`,
        confirmText: 'Cancel Order',
        cancelText: 'Keep Order',
        tone: 'danger'
      });
      if (!confirmed) {
        return;
      }
    }
    this.busyOrderId.set(order.id);
    this.actionError.set(null);
    try {
      const updated = await firstValueFrom(
        this.adminOrderService.updateStatus(order.id, nextStatus)
      );
      this.orders.update((list) =>
        list.map((item) => (item.id === order.id ? updated : item))
      );
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busyOrderId.set(null);
    }
  }

  protected statusClass(status: OrderStatus): string {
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
}
