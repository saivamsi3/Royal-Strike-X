/** Customer dashboard: booking/order stats and recent activity. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { BookingService } from '../../../core/services/booking.service';
import { OrderService } from '../../../core/services/order.service';
import { Booking } from '../../../shared/models/booking.model';
import { Order } from '../../../shared/models/order.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { Loading } from '../../../shared/components/loading/loading';

/**
 * Customer dashboard (`/account`): booking and order overview with quick
 * links. Detailed lists live on the bookings and orders pages.
 */
@Component({
  selector: 'app-account-home',
  imports: [CurrencyPipe, DatePipe, RouterLink, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './account-home.html'
})
export class AccountHome {
  private readonly auth = inject(AuthService);
  private readonly bookingService = inject(BookingService);
  private readonly orderService = inject(OrderService);

  protected readonly user = this.auth.currentUser;

  protected readonly upcomingCount = signal(0);
  protected readonly pastCount = signal(0);
  protected readonly orderCount = signal(0);
  /** Sum of non-cancelled order totals; computed from the first 50 orders. */
  protected readonly totalSpent = signal(0);
  protected readonly recentOrders = signal<Order[]>([]);
  protected readonly recentBookings = signal<Booking[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const [upcoming, history, orders] = await Promise.all([
        firstValueFrom(this.bookingService.listMyBookings('upcoming', 1, 5)),
        firstValueFrom(this.bookingService.listMyBookings('history', 1, 5)),
        firstValueFrom(this.orderService.list(1, 50))
      ]);
      this.upcomingCount.set(upcoming.total);
      this.pastCount.set(history.total);
      this.orderCount.set(orders.total);
      this.totalSpent.set(
        Number(
          orders.items
            .filter((order) => order.status !== 'cancelled')
            .reduce((sum, order) => sum + order.totalAmount, 0)
            .toFixed(2)
        )
      );
      this.recentOrders.set(orders.items.slice(0, 3));
      this.recentBookings.set(upcoming.items.slice(0, 3));
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }
}
