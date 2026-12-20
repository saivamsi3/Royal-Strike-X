/** Booking domain models mirroring the Phase 7 backend API responses. */

export type BookingStatus = 'confirmed' | 'cancelled' | 'completed';

export interface BookingSlotInfo {
  id: number;
  slotDate: string;
  startTime: string;
  endTime: string;
  price: number;
}

export interface BookingTurfInfo {
  id: number;
  name: string;
  location: string;
  city: string;
}

export interface Booking {
  id: number;
  bookingReference: string;
  userId: number;
  status: BookingStatus;
  totalPrice: number;
  notes: string | null;
  createdAt: string;
  cancelledAt: string | null;
  /** Customer name (admin list only). */
  userName?: string | null;
  slot: BookingSlotInfo;
  turf: BookingTurfInfo;
}

/** Body for POST /api/bookings — only the slot id and optional notes are
 * sent; the price is computed by the server. */
export interface CreateBookingPayload {
  slotId: number;
  notes?: string;
}

export interface BookingListResult {
  items: Booking[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
