/** Admin bookings list with status/turf filters and cancel. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { AdminBookingService, BookingService } from '../../../../core/services/booking.service';
import { TurfService } from '../../../../core/services/turf.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { Booking } from '../../../../shared/models/booking.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { Loading } from '../../../../shared/components/loading/loading';

/**
 * Admin booking management: status/turf filters, full booking list and
 * cancellation (frees the slot — same rules as customer cancel).
 */
@Component({
  selector: 'app-admin-bookings',
  imports: [CurrencyPipe, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-bookings.html'
})
export class AdminBookings {
  private readonly adminBookingService = inject(AdminBookingService);
  private readonly bookingService = inject(BookingService);
  private readonly turfService = inject(TurfService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly bookings = signal<Booking[]>([]);
  protected readonly total = signal(0);
  protected readonly turfs = signal<Array<{ id: number; name: string }>>([]);
  protected readonly statusFilter = signal<'all' | Booking['status']>('all');
  protected readonly turfFilter = signal<number | 'all'>('all');
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly busyBookingId = signal<number | null>(null);

  protected readonly filters: ReadonlyArray<'all' | Booking['status']> = [
    'all',
    'confirmed',
    'completed',
    'cancelled'
  ];

  /** Converts the select's string value into the filter state. */
  protected onTurfChange(value: string): void {
    void this.setTurf(value === 'all' ? 'all' : Number(value));
  }

  constructor() {
    void this.loadTurfs();
    void this.load();
  }

  protected async loadTurfs(): Promise<void> {
    try {
      const result = await firstValueFrom(
        this.turfService.list({ page: 1, limit: 50, sort: 'newest' })
      );
      this.turfs.set(result.items.map((turf) => ({ id: turf.id, name: turf.name })));
    } catch {
      // Filter dropdown is optional; the page still works without it.
    }
  }

  protected async setStatus(status: 'all' | Booking['status']): Promise<void> {
    this.statusFilter.set(status);
    await this.load();
  }

  protected async setTurf(turfId: number | 'all'): Promise<void> {
    this.turfFilter.set(turfId);
    await this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const status = this.statusFilter();
      const turfId = this.turfFilter();
      const result = await firstValueFrom(
        this.adminBookingService.list({
          status: status === 'all' ? undefined : status,
          turfId: turfId === 'all' ? undefined : turfId,
          limit: 50
        })
      );
      this.bookings.set(result.items);
      this.total.set(result.total);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected async cancel(booking: Booking): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Cancel Booking',
      message: `Cancel booking ${booking.bookingReference}? The slot becomes available again.`,
      confirmText: 'Cancel Booking',
      cancelText: 'Keep Booking',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.busyBookingId.set(booking.id);
    this.actionError.set(null);
    try {
      const updated = await firstValueFrom(this.bookingService.cancel(booking.id));
      this.bookings.update((list) =>
        list.map((item) => (item.id === booking.id ? updated : item))
      );
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busyBookingId.set(null);
    }
  }

  protected statusClass(status: Booking['status']): string {
    switch (status) {
      case 'confirmed':
        return 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-sm shadow-emerald-500/20';
      case 'completed':
        return 'border border-green-500/40 bg-green-500/20 text-green-300';
      case 'cancelled':
        return 'border border-[#A31C18]/40 bg-[#A31C18]/20 text-[#ff4d4d]';
      default:
        return 'border border-[#303030] bg-[#202020] text-zinc-300';
    }
  }
}
