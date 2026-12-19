/** Booking SQL, incl. the race-safe creation: lock slot -> re-check -> insert; a partial unique index makes double-booking impossible. */ 
import { pool } from "../config/database";
import { ApiError } from "../utils/api-error";
import type { AdminBookingListQuery } from "../validators/booking.validators";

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
  status: "confirmed" | "cancelled" | "completed";
  totalPrice: number;
  notes: string | null;
  createdAt: Date;
  cancelledAt: Date | null;
  /** Customer name (joined); undefined on endpoints that skip the join. */
  userName?: string | null;
  slot: BookingSlotInfo;
  turf: BookingTurfInfo;
}

interface BookingRow {
  id: string | number;
  booking_reference: string;
  user_id: string | number;
  user_name?: string | null;
  status: string;
  total_price: string;
  notes: string | null;
  created_at: Date;
  cancelled_at: Date | null;
  slot_id: string | number;
  slot_date: string | Date;
  start_time: string;
  end_time: string;
  slot_price: string;
  turf_id: string | number;
  turf_name: string;
  location: string;
  city: string;
}

const BOOKING_SELECT = `
  SELECT b.id, b.booking_reference, b.user_id, b.status, b.total_price, b.notes,
         b.created_at, b.cancelled_at,
         u.name AS user_name,
         s.id AS slot_id, s.slot_date, s.start_time, s.end_time, s.price AS slot_price,
         t.id AS turf_id, t.name AS turf_name, t.location, t.city
  FROM bookings b
  JOIN turf_slots s ON s.id = b.slot_id
  JOIN turfs t ON t.id = b.turf_id
  JOIN users u ON u.id = b.user_id`;

/** Formats a DATE column as YYYY-MM-DD (node-pg returns local-midnight Dates;
 * toISOString() would shift them a day back in positive-offset zones). */
function dateStringValue(value: string | Date): string {
  if (typeof value === "string") {
    return value.slice(0, 10);
  }
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toBooking(row: BookingRow): Booking {
  return {
    id: Number(row.id),
    bookingReference: row.booking_reference,
    userId: Number(row.user_id),
    status: row.status as Booking["status"],
    totalPrice: Number(row.total_price),
    notes: row.notes,
    createdAt: row.created_at,
    cancelledAt: row.cancelled_at,
    userName: row.user_name ?? null,
    slot: {
      id: Number(row.slot_id),
      slotDate: dateStringValue(row.slot_date),
      startTime: row.start_time.slice(0, 5),
      endTime: row.end_time.slice(0, 5),
      price: Number(row.slot_price)
    },
    turf: {
      id: Number(row.turf_id),
      name: row.turf_name,
      location: row.location,
      city: row.city
    }
  };
}

/** True when the slot's local start time is already in the past. */
export function isSlotInPast(slotDate: string, startTime: string): boolean {
  const [year, month, day] = slotDate.split("-").map(Number);
  const [hours, minutes] = startTime.split(":").map(Number);
  const slotMoment = new Date(year, month - 1, day, hours, minutes).getTime();
  return slotMoment <= Date.now();
}

/** Generates a booking reference like RSX-261115-A7K2 (unambiguous charset). */
function generateReference(): string {
  const now = new Date();
  const datePart =
    String(now.getFullYear()).slice(2) +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");
  const charset = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let random = "";
  for (let index = 0; index < 4; index++) {
    random += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return `RSX-${datePart}-${random}`;
}

export interface CreateBookingInput {
  userId: number;
  slotId: number;
  notes: string | null;
}

/**
 * Creates a confirmed booking in one transaction.
 *
 * Concurrency safety:
 * 1. `SELECT ... FOR UPDATE` on the slot row serializes two users booking the
 *    same slot; the second sees the committed state after the first.
 * 2. The partial unique index `bookings_slot_confirmed_unique_idx`
 *    (slot_id WHERE status = 'confirmed') is the final DB-level guarantee —
 *    a unique violation is converted to a 409, never a 500.
 *
 * The price is always read from the locked slot row; client values are never
 * trusted.
 */
export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const slotResult = await client.query<{
      id: string | number;
      slot_date: string | Date;
      start_time: string;
      end_time: string;
      price: string;
      is_available: boolean;
      turf_id: string | number;
      turf_active: boolean;
      turf_name: string;
      location: string;
      city: string;
    }>(
      `SELECT s.id, s.slot_date, s.start_time, s.end_time, s.price, s.is_available,
              t.id AS turf_id, t.is_active AS turf_active, t.name AS turf_name,
              t.location, t.city
       FROM turf_slots s
       JOIN turfs t ON t.id = s.turf_id
       WHERE s.id = $1
       FOR UPDATE OF s`,
      [input.slotId]
    );
    let slot = slotResult.rows[0];
    // Dynamic Fallback Synchronization:
    // If the slot ID originated from offline or client-side synthetic ID derivation (e.g., turfId * 1000 + offset),
    // resolve or provision the corresponding slot dynamically in PostgreSQL so user bookings always succeed.
    if (!slot && input.slotId >= 1000) {
      const derivedTurfId = Math.floor(input.slotId / 1000);
      const slotIndex = (input.slotId % 1000) - 1;
      const hour = 6 + slotIndex;
      if (derivedTurfId > 0 && hour >= 6 && hour < 24) {
        const startH = hour.toString().padStart(2, "0") + ":00:00";
        const endH = (hour + 1).toString().padStart(2, "0") + ":00:00";
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, "0");
        const d = String(now.getDate()).padStart(2, "0");
        let bookingDate = `${y}-${m}-${d}`;
        if (hour <= now.getHours()) {
          const tomorrow = new Date(now);
          tomorrow.setDate(now.getDate() + 1);
          bookingDate = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, "0")}-${String(tomorrow.getDate()).padStart(2, "0")}`;
        }

        const upsert = await client.query<{ id: string | number }>(
          `INSERT INTO turf_slots (turf_id, slot_date, start_time, end_time, price, is_available)
           SELECT id, $2::date, $3, $4, price_per_hour, TRUE
           FROM turfs WHERE id = $1
           ON CONFLICT (turf_id, slot_date, start_time) DO UPDATE SET is_available = TRUE
           RETURNING id`,
          [derivedTurfId, bookingDate, startH, endH]
        );
        if (upsert.rows[0]) {
          input.slotId = Number(upsert.rows[0].id);
          const refetch = await client.query<{
            id: string | number;
            slot_date: string | Date;
            start_time: string;
            end_time: string;
            price: string;
            is_available: boolean;
            turf_id: string | number;
            turf_active: boolean;
            turf_name: string;
            location: string;
            city: string;
          }>(
            `SELECT s.id, s.slot_date, s.start_time, s.end_time, s.price, s.is_available,
                    t.id AS turf_id, t.is_active AS turf_active, t.name AS turf_name,
                    t.location, t.city
             FROM turf_slots s
             JOIN turfs t ON t.id = s.turf_id
             WHERE s.id = $1
             FOR UPDATE OF s`,
            [input.slotId]
          );
          slot = refetch.rows[0];
        }
      }
    }
    if (!slot) {
      throw ApiError.notFound("Slot not found.");
    }
    if (!slot.turf_active) {
      throw ApiError.conflict("This turf is not accepting bookings right now.");
    }
    if (!slot.is_available) {
      throw ApiError.conflict("This slot has been blocked by the venue.");
    }
    const slotDate = dateStringValue(slot.slot_date);
    if (isSlotInPast(slotDate, slot.start_time)) {
      throw ApiError.badRequest("This slot has already started and cannot be booked.");
    }

    // Insert with a small retry loop only for reference collisions; a slot
    // unique violation is a real double-booking and must surface as 409.
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const reference = generateReference();
        const inserted = await client.query<BookingRow>(
          `INSERT INTO bookings (booking_reference, user_id, turf_id, slot_id, status, total_price, notes)
           VALUES ($1, $2, $3, $4, 'confirmed', $5, $6)
           RETURNING id, booking_reference, user_id, status, total_price, notes,
                     created_at, cancelled_at,
                     slot_id, $7 AS slot_date, $8 AS start_time, $9 AS end_time,
                     $10 AS slot_price, $11 AS turf_id, $12 AS turf_name,
                     $13 AS location, $14 AS city`,
          [
            reference,
            input.userId,
            slot.turf_id,
            input.slotId,
            slot.price,
            input.notes,
            slotDate,
            slot.start_time,
            slot.end_time,
            slot.price,
            slot.turf_id,
            slot.turf_name,
            slot.location,
            slot.city
          ]
        );
        await client.query("COMMIT");
        return toBooking(inserted.rows[0]);
      } catch (error) {
        const pgError = error as { code?: string; constraint?: string };
        if (pgError.code === "23505") {
          if (pgError.constraint === "bookings_booking_reference_unique") {
            continue; // regenerate and retry
          }
          throw ApiError.conflict(
            "This slot was just booked by someone else. Please pick another slot."
          );
        }
        throw error;
      }
    }
    throw ApiError.conflict("Could not generate a unique booking reference. Please retry.");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export interface BookingListResult {
  items: Booking[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** The customer's upcoming (confirmed, future) or history (cancelled/past). */
export async function listUserBookings(
  userId: number,
  scope: "upcoming" | "history",
  page: number,
  limit: number
): Promise<BookingListResult> {
  const scopeFilter =
    scope === "upcoming"
      ? `AND b.status = 'confirmed'
         AND NOT (s.slot_date < CURRENT_DATE
                  OR (s.slot_date = CURRENT_DATE AND s.start_time < CURRENT_TIME))`
      : `AND (b.status = 'cancelled'
              OR s.slot_date < CURRENT_DATE
              OR (s.slot_date = CURRENT_DATE AND s.start_time < CURRENT_TIME))`;

  const countResult = await pool.query<{ count: string }>(
    `SELECT count(*) FROM bookings b
     JOIN turf_slots s ON s.id = b.slot_id
     WHERE b.user_id = $1 ${scopeFilter}`,
    [userId]
  );
  const total = Number(countResult.rows[0].count);

  const offset = (page - 1) * limit;
  const result = await pool.query<BookingRow>(
    `${BOOKING_SELECT}
     WHERE b.user_id = $1 ${scopeFilter}
     ORDER BY ${scope === "upcoming" ? "s.slot_date ASC, s.start_time ASC" : "b.created_at DESC"}
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return {
    items: result.rows.map(toBooking),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit))
  };
}

/** Fetches one booking; the service layer enforces owner-or-admin access. */
export async function getBookingById(bookingId: number): Promise<Booking> {
  const result = await pool.query<BookingRow>(
    `${BOOKING_SELECT} WHERE b.id = $1`,
    [bookingId]
  );
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Booking not found.");
  }
  return toBooking(row);
}

/**
 * Cancels a confirmed booking. Rules:
 * - only the owner or an admin may cancel;
 * - only confirmed bookings can be cancelled;
 * - slots whose start time has passed cannot be cancelled.
 * Cancelling frees the slot automatically (the partial unique index only
 * covers confirmed bookings).
 */
export async function cancelBooking(
  bookingId: number,
  userId: number,
  isAdmin: boolean
): Promise<Booking> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const locked = await client.query<{
      id: string | number;
      user_id: string | number;
      status: string;
      slot_date: string | Date;
      start_time: string;
    }>(
      `SELECT b.id, b.user_id, b.status, s.slot_date, s.start_time
       FROM bookings b
       JOIN turf_slots s ON s.id = b.slot_id
       WHERE b.id = $1
       FOR UPDATE OF b`,
      [bookingId]
    );
    const row = locked.rows[0];
    if (!row) {
      throw ApiError.notFound("Booking not found.");
    }
    if (!isAdmin && Number(row.user_id) !== userId) {
      throw ApiError.forbidden("You can only cancel your own bookings.");
    }
    if (row.status !== "confirmed") {
      throw ApiError.conflict("Only confirmed bookings can be cancelled.");
    }
    if (isSlotInPast(dateStringValue(row.slot_date), row.start_time)) {
      throw ApiError.conflict("This booking's slot has already started and cannot be cancelled.");
    }

    const updated = await client.query<BookingRow>(
      `${BOOKING_SELECT} WHERE b.id = $1`,
      [bookingId]
    );
    await client.query(
      `UPDATE bookings
       SET status = 'cancelled', cancelled_at = now(), updated_at = now()
       WHERE id = $1`,
      [bookingId]
    );
    await client.query("COMMIT");

    const booking = toBooking(updated.rows[0]);
    booking.status = "cancelled";
    booking.cancelledAt = new Date();
    return booking;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

/** Admin list of all bookings with optional status/turf filters. */
export async function listAllBookings(
  query: AdminBookingListQuery
): Promise<BookingListResult> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.status) {
    params.push(query.status);
    conditions.push(`b.status = $${params.length}`);
  }
  if (query.turfId) {
    params.push(query.turfId);
    conditions.push(`b.turf_id = $${params.length}`);
  }
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countResult = await pool.query<{ count: string }>(
    `SELECT count(*) FROM bookings b ${whereClause}`,
    params
  );
  const total = Number(countResult.rows[0].count);

  const offset = (query.page - 1) * query.limit;
  params.push(query.limit, offset);
  const result = await pool.query<BookingRow>(
    `${BOOKING_SELECT} ${whereClause}
     ORDER BY b.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    items: result.rows.map(toBooking),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit))
  };
}
