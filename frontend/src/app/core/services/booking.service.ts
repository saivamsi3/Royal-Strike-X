/** API calls for bookings (book a slot, my bookings, cancel). */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import {
  Booking,
  BookingListResult,
  CreateBookingPayload
} from '../../shared/models/booking.model';

/** Booking API access (Phase 7). All booking state lives on the server. */
@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly api = inject(ApiService);

  createBooking(payload: CreateBookingPayload): Observable<Booking> {
    return this.api
      .post<{ booking: Booking }>('/bookings', payload)
      .pipe(map((response) => response.data.booking));
  }

  /** scope "upcoming" = confirmed future slots; "history" = cancelled/past. */
  listMyBookings(scope: 'upcoming' | 'history', page = 1, limit = 10): Observable<BookingListResult> {
    return this.api
      .get<BookingListResult>('/bookings', { scope, page, limit })
      .pipe(map((response) => response.data));
  }

  getById(bookingId: number): Observable<Booking> {
    return this.api
      .get<{ booking: Booking }>(`/bookings/${bookingId}`)
      .pipe(map((response) => response.data.booking));
  }

  cancel(bookingId: number): Observable<Booking> {
    return this.api
      .post<{ booking: Booking }>(`/bookings/${bookingId}/cancel`, {})
      .pipe(map((response) => response.data.booking));
  }
}

/** Admin booking access (`/api/admin/bookings`, Phase 10 frontend). */
@Injectable({ providedIn: 'root' })
export class AdminBookingService {
  private readonly api = inject(ApiService);

  list(params: {
    status?: string;
    turfId?: number;
    page?: number;
    limit?: number;
  }): Observable<BookingListResult> {
    return this.api
      .get<BookingListResult>('/admin/bookings', params)
      .pipe(map((response) => response.data));
  }
}
