/** Checks the booking payload: slotId must be a positive integer, notes length limited. */ 
import { ApiError } from "../utils/api-error";

const MAX_NOTES_LENGTH = 500;

export interface CreateBookingPayload {
  slotId: number;
  notes: string | null;
}

export interface BookingListQuery {
  scope: "upcoming" | "history";
}

export interface AdminBookingListQuery {
  status?: "confirmed" | "cancelled" | "completed";
  turfId?: number;
  page: number;
  limit: number;
}

function asNumber(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value !== "string" || value.trim() === "") {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

/** Validates POST /api/bookings — only the slot id and optional notes arrive
 * from the client; the price is always recomputed on the server. */
export function validateCreateBookingPayload(body: unknown): CreateBookingPayload {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  const slotId = asNumber(payload.slotId);
  if (slotId === undefined || !Number.isInteger(slotId) || slotId <= 0) {
    errors.push("A valid slotId is required.");
  }

  let notes: string | null = null;
  if (typeof payload.notes === "string" && payload.notes.trim().length > 0) {
    notes = payload.notes.trim();
    if (notes.length > MAX_NOTES_LENGTH) {
      errors.push(`Notes must be at most ${MAX_NOTES_LENGTH} characters.`);
    }
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return { slotId: slotId as number, notes };
}

/** Validates GET /api/bookings — "upcoming" or "history". */
export function validateBookingListQuery(query: Record<string, unknown>): BookingListQuery {
  const raw = query.scope ?? query.type;
  return raw === "history" ? { scope: "history" } : { scope: "upcoming" };
}

/** Validates GET /api/admin/bookings filters. */
export function validateAdminBookingListQuery(
  query: Record<string, unknown>
): AdminBookingListQuery {
  const errors: string[] = [];

  const rawStatus = query.status;
  let status: AdminBookingListQuery["status"];
  if (typeof rawStatus === "string" && rawStatus.length > 0) {
    if (["confirmed", "cancelled", "completed"].includes(rawStatus)) {
      status = rawStatus as NonNullable<AdminBookingListQuery["status"]>;
    } else {
      errors.push("Status must be confirmed, cancelled or completed.");
    }
  }

  let turfId: number | undefined;
  const rawTurfId = asNumber(query.turfId);
  if (rawTurfId !== undefined) {
    if (!Number.isInteger(rawTurfId) || rawTurfId <= 0) {
      errors.push("turfId must be a positive integer.");
    } else {
      turfId = rawTurfId;
    }
  }

  let page = asNumber(query.page) ?? 1;
  if (!Number.isInteger(page) || page < 1) {
    errors.push("Page must be a positive integer.");
    page = 1;
  }

  let limit = asNumber(query.limit) ?? 10;
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    errors.push("Limit must be between 1 and 50.");
    limit = 10;
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return { status, turfId, page, limit };
}
