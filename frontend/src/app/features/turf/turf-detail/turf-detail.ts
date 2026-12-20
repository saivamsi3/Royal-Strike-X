/** One turf: gallery, facilities, map, rating + reviews, and the slot grid with date picker -> booking. */ 
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';
import { CurrencyPipe, Location } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { firstValueFrom } from 'rxjs';
import { TurfService } from '../../../core/services/turf.service';
import { BookingService } from '../../../core/services/booking.service';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { TurfDetail } from '../../../shared/models/turf.model';
import { SlotAvailability, TurfSlotWithStatus } from '../../../shared/models/turf-slot.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { Loading } from '../../../shared/components/loading/loading';
import { StarRating } from '../../../shared/components/star-rating/star-rating';
import { ReviewSection } from '../../../shared/components/review-section/review-section';

/**
 * Public turf detail page: gallery, description, facilities, map, the price
 * card, the slot availability grid and the reviews block.
 */
@Component({
  selector: 'app-turf-detail',
  imports: [CurrencyPipe, RouterLink, Card, Loading, StarRating, ReviewSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './turf-detail.html'
})
export class TurfDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly turfService = inject(TurfService);
  private readonly bookingService = inject(BookingService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly location = inject(Location);

  /**
   * Back button: returns to the previous page (e.g. the turf listing with
   * its filters). If this page was the first one opened (deep link), go to
   * the turf listing instead of leaving the site.
   */
  protected goBack(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if (state && typeof state.navigationId === 'number' && state.navigationId > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/turfs']);
    }
  }

  protected readonly isAuthenticated = this.auth.isAuthenticated;

  protected readonly params = toSignal(this.route.paramMap);

  protected readonly turf = signal<TurfDetail | undefined>(undefined);
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly selectedImage = signal<string | null>(null);

  // ---- Slot availability (Phase 6) ----
  /** YYYY-MM-DD in the browser's local time. */
  protected readonly selectedDate = signal(this.todayString());
  protected readonly minDate = this.todayString();
  protected readonly availability = signal<SlotAvailability | undefined>(undefined);
  protected readonly slotsLoading = signal(false);
  protected readonly slotsError = signal<string | null>(null);

  // ---- Booking flow (Phase 7) ----
  protected readonly selectedSlot = signal<TurfSlotWithStatus | null>(null);
  protected readonly bookingMessage = signal<string | null>(null);
  protected readonly bookingError = signal<string | null>(null);
  protected readonly bookingNotes = signal('');
  protected readonly bookingBusy = signal(false);
  /** Bumped to force a slots refetch after booking/cancel. */
  private readonly slotsRefreshTick = signal(0);

  /** The main image shown in the gallery: selected thumbnail, else primary. */
  protected readonly heroImage = computed(
    () => this.selectedImage() ?? this.turf()?.primaryImageUrl ?? 'images/ui/turf-arena.jpg'
  );

  /** OpenStreetMap embed URL for the turf coordinates (safe resource). */
  protected readonly mapUrl = computed<SafeResourceUrl | null>(() => {
    const turf = this.turf();
    if (turf?.latitude == null || turf.longitude == null) {
      return null;
    }
    const delta = 0.008;
    const bbox = [
      turf.longitude - delta,
      turf.latitude - delta / 2,
      turf.longitude + delta,
      turf.latitude + delta / 2
    ].join('%2C');
    const url =
      `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}` +
      `&layer=mapnik&marker=${turf.latitude}%2C${turf.longitude}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  private readonly fetchRef = effect(() => {
    const params = this.params();
    const rawId = params?.get('id') ?? '';
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      untracked(() => {
        this.turf.set(undefined);
        this.loadError.set('This turf could not be found. Check the link and try again.');
      });
      return;
    }

    untracked(async () => {
      const requestId = ++this.currentRequest;
      this.loading.set(true);
      this.loadError.set(null);
      this.selectedImage.set(null);
      try {
        const detail = await firstValueFrom(this.turfService.getById(id));
        if (requestId === this.currentRequest) {
          this.turf.set(detail);
        }
      } catch (error: unknown) {
        if (requestId === this.currentRequest) {
          this.loadError.set(extractApiErrorMessage(error, 'Turf not found.'));
          this.turf.set(undefined);
        }
      } finally {
        if (requestId === this.currentRequest) {
          this.loading.set(false);
        }
      }
    });
  });

  /** Refetches availability whenever the turf, the picked date or the
   * refresh tick changes. */
  private readonly slotsRef = effect(() => {
    const turf = this.turf();
    const date = this.selectedDate();
    const tick = this.slotsRefreshTick();
    if (!turf) {
      return;
    }
    untracked(async () => {
      const requestId = ++this.slotsRequest;
      this.slotsLoading.set(true);
      this.slotsError.set(null);
      try {
        const data = await firstValueFrom(this.turfService.getSlots(turf.id, date));
        if (requestId === this.slotsRequest) {
          this.availability.set(data);
        }
      } catch (error: unknown) {
        if (requestId === this.slotsRequest) {
          this.slotsError.set(extractApiErrorMessage(error));
          this.availability.set(undefined);
        }
      } finally {
        if (requestId === this.slotsRequest) {
          this.slotsLoading.set(false);
        }
      }
    });
  });

  /** Monotonic tokens so only the latest request can write results. */
  private currentRequest = 0;
  private slotsRequest = 0;

  protected onDateChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (value) {
      this.selectedDate.set(value);
    }
  }

  // ---- Booking flow (Phase 7) ----

  protected selectSlot(slot: TurfSlotWithStatus): void {
    if (slot.status !== 'available') {
      return;
    }
    this.selectedSlot.set(slot);
    this.bookingMessage.set(null);
    this.bookingError.set(null);
  }

  protected onNotesInput(event: Event): void {
    this.bookingNotes.set((event.target as HTMLTextAreaElement).value);
  }

  protected async confirmBooking(): Promise<void> {
    const slot = this.selectedSlot();
    if (!slot || this.bookingBusy()) {
      return;
    }
    // Guests are sent to login first and come straight back here.
    if (!this.auth.isAuthenticated()) {
      await this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }
    this.bookingBusy.set(true);
    this.bookingError.set(null);
    try {
      const booking = await firstValueFrom(
        this.bookingService.createBooking({
          slotId: slot.id,
          notes: this.bookingNotes().trim() || undefined
        })
      );
      this.bookingMessage.set(
        `Booking confirmed! Your reference is ${booking.bookingReference}.`
      );
      this.selectedSlot.set(null);
      this.bookingNotes.set('');
    } catch (error: unknown) {
      this.bookingError.set(extractApiErrorMessage(error));
    } finally {
      this.bookingBusy.set(false);
      this.slotsRefreshTick.update((tick) => tick + 1);
    }
  }

  protected onImageError(url: string): void {
    if (this.heroImage() === url && url !== 'images/turfs/cricket-turf-1.jpg') {
      this.selectedImage.set('images/turfs/cricket-turf-1.jpg');
    }
  }

  protected selectImage(url: string): void {
    this.selectedImage.set(url);
  }

  private todayString(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }

  protected statusLabel(slot: TurfSlotWithStatus): string {
    switch (slot.status) {
      case 'available':
        return 'Available';
      case 'past':
        return 'Already started';
      case 'booked':
        return 'Booked';
      default:
        return 'Unavailable';
    }
  }

  protected slotIsSelectable(slot: TurfSlotWithStatus): boolean {
    return slot.status === 'available';
  }
}
