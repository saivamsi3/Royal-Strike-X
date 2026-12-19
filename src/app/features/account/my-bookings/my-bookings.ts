/** My bookings: upcoming + history with cancel. */ 
import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';
import { CurrencyPipe, Location } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { BookingService } from '../../../core/services/booking.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { Booking, BookingListResult } from '../../../shared/models/booking.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { Loading } from '../../../shared/components/loading/loading';

/**
 * Customer bookings page: upcoming confirmed bookings and history
 * (cancelled or past). Cancel asks for confirmation and refreshes both lists.
 */
@Component({
  selector: 'app-my-bookings',
  imports: [CurrencyPipe, RouterLink, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './my-bookings.html'
})
export class MyBookingsPage {
  private readonly bookingService = inject(BookingService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  /**
   * Back button: returns to the previous page (e.g. the account dashboard
   * or a turf page). If this page was the first one opened (deep link),
   * go to the account dashboard instead of leaving the site.
   */
  protected goBack(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if (state && typeof state.navigationId === 'number' && state.navigationId > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/account']);
    }
  }

  protected readonly upcoming = signal<Booking[]>([]);
  protected readonly history = signal<Booking[]>([]);
  protected readonly upcomingTotal = signal(0);
  protected readonly historyTotal = signal(0);
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionMessage = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly busyBookingId = signal<number | null>(null);

  private readonly loadRef = effect(() => {
    untracked(() => void this.reload());
  });

  protected async reload(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const [upcoming, history] = await Promise.all([
        firstValueFrom(this.bookingService.listMyBookings('upcoming', 1, 50)),
        firstValueFrom(this.bookingService.listMyBookings('history', 1, 50))
      ]);
      this.upcoming.set(upcoming.items);
      this.upcomingTotal.set(upcoming.total);
      this.history.set(history.items);
      this.historyTotal.set(history.total);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected async cancel(booking: Booking): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Cancel Booking',
      message: `Cancel the ${booking.slot.startTime}–${booking.slot.endTime} booking on ${booking.slot.slotDate}?`,
      confirmText: 'Cancel Booking',
      cancelText: 'Keep Booking',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.busyBookingId.set(booking.id);
    this.actionMessage.set(null);
    this.actionError.set(null);
    try {
      await firstValueFrom(this.bookingService.cancel(booking.id));
      this.actionMessage.set(
        `Booking ${booking.bookingReference} cancelled. The slot is available again.`
      );
      await this.reload();
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busyBookingId.set(null);
    }
  }
}
