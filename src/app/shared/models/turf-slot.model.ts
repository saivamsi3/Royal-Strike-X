/** Slot domain models mirroring the Phase 6 backend API responses. */

export type SlotStatus = 'available' | 'unavailable' | 'past' | 'booked';

export interface TurfSlot {
  id: number;
  turfId: number;
  slotDate: string;
  startTime: string;
  endTime: string;
  price: number;
  isAvailable: boolean;
  /** True when a confirmed booking holds this slot. */
  isBooked: boolean;
}

export interface TurfSlotWithStatus extends TurfSlot {
  status: SlotStatus;
}

/** Shape of GET /api/turfs/:id/slots */
export interface SlotAvailability {
  turfId: number;
  date: string;
  slots: TurfSlotWithStatus[];
}

/** The turf's operating-hours configuration returned by the admin slots API. */
export interface TurfSlotConfig {
  id: number;
  isActive: boolean;
  pricePerHour: number;
  openTime: string;
  closeTime: string;
  slotDurationMinutes: number;
}

/** Shape of GET /api/admin/turfs/:id/slots */
export interface AdminSlotList {
  turf: TurfSlotConfig;
  date: string;
  slots: TurfSlot[];
}

/** Body for POST /api/admin/turfs/:id/slots/generate */
export interface GenerateSlotsPayload {
  slotDate?: string;
  dateFrom?: string;
  dateTo?: string;
  startTime?: string;
  endTime?: string;
  slotDurationMinutes?: number;
  pricePerSlot?: number;
}

/** Body for PATCH /api/admin/turfs/:id/slots/:slotId */
export interface SlotUpdatePayload {
  price?: number;
  isAvailable?: boolean;
}

export interface GenerateSlotsResult {
  created: number;
  skipped: number;
}
