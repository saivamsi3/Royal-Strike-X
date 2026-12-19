/** Slot SQL: per-date listing, generation (unique index prevents duplicates), updates and guarded deletes. */ 
import { pool } from "../config/database";
import { ApiError } from "../utils/api-error";
import type { GenerateSlotsPayload } from "../validators/slot.validators";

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

interface TurfSlotRow {
  id: string | number;
  turf_id: string | number;
  slot_date: string | Date;
  start_time: string;
  end_time: string;
  price: string;
  is_available: boolean;
}

/** Formats a DATE column value as YYYY-MM-DD. node-pg returns DATE as a JS
 * Date at *local* midnight, so `toISOString()` would shift the date a day
 * back in positive-UTC-offset zones (e.g. IST). Local components are safe. */
function slotDateString(value: string | Date): string {
  if (typeof value === "string") {
    return value.slice(0, 10);
  }
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, "0");
  const day = String(value.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function toSlot(row: TurfSlotRow, isBooked: boolean): TurfSlot {
  return {
    id: Number(row.id),
    turfId: Number(row.turf_id),
    slotDate: slotDateString(row.slot_date),
    startTime: row.start_time.slice(0, 5),
    endTime: row.end_time.slice(0, 5),
    price: Number(row.price),
    isAvailable: row.is_available,
    isBooked
  };
}

export async function listSlotsByDate(turfId: number, date: string): Promise<TurfSlot[]> {
  const result = await pool.query<TurfSlotRow & { is_booked: boolean }>(
    `SELECT s.id, s.turf_id, s.slot_date, s.start_time, s.end_time, s.price, s.is_available,
            (b.id IS NOT NULL) AS is_booked
     FROM turf_slots s
     LEFT JOIN bookings b ON b.slot_id = s.id AND b.status = 'confirmed'
     WHERE s.turf_id = $1 AND s.slot_date = $2
     ORDER BY s.start_time ASC`,
    [turfId, date]
  );
  return result.rows.map((row) => toSlot(row, row.is_booked));
}

export interface TurfSlotConfig {
  id: number;
  isActive: boolean;
  pricePerHour: number;
  openTime: string;
  closeTime: string;
  slotDurationMinutes: number;
}

/** Reads the turf's slot configuration (used for generation defaults). */
export async function getTurfSlotConfig(turfId: number): Promise<TurfSlotConfig> {
  const result = await pool.query<{
    id: string | number;
    is_active: boolean;
    price_per_hour: string;
    open_time: string;
    close_time: string;
    slot_duration_minutes: number;
  }>(
    `SELECT id, is_active, price_per_hour, open_time, close_time, slot_duration_minutes
     FROM turfs
     WHERE id = $1
     LIMIT 1`,
    [turfId]
  );
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Turf not found.");
  }
  return {
    id: Number(row.id),
    isActive: row.is_active,
    pricePerHour: Number(row.price_per_hour),
    openTime: row.open_time.slice(0, 5),
    closeTime: row.close_time.slice(0, 5),
    slotDurationMinutes: row.slot_duration_minutes
  };
}

export interface GenerateResult {
  created: number;
  skipped: number;
}

/**
 * Generates non-overlapping slots for the given dates in one transaction.
 *
 * Concurrency safety:
 * 1. `SELECT ... FOR UPDATE` locks the turf row, so two admins generating at
 *    the same time are serialized (the second waits, then re-reads slots).
 * 2. The unique constraint on (turf_id, slot_date, start_time) plus
 *    `ON CONFLICT DO NOTHING` makes duplicate inserts impossible even in a
 *    race window between the overlap check and the insert.
 */
export async function generateSlots(
  turfId: number,
  payload: GenerateSlotsPayload
): Promise<GenerateResult> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const turfResult = await client.query<{ id: string | number; price_per_hour: string }>(
      "SELECT id, price_per_hour FROM turfs WHERE id = $1 FOR UPDATE",
      [turfId]
    );
    const turfRow = turfResult.rows[0];
    if (!turfRow) {
      throw ApiError.notFound("Turf not found.");
    }
    // Slots without an explicit price inherit the turf's hourly price.
    const fallbackPrice = payload.pricePerSlot ?? Number(turfRow.price_per_hour);

    const existingResult = await client.query<{
      slot_date: string | Date;
      start_time: string;
      end_time: string;
    }>(
      `SELECT slot_date, start_time, end_time
       FROM turf_slots
       WHERE turf_id = $1 AND slot_date = ANY($2::date[])`,
      [turfId, payload.dates]
    );
    const existing = existingResult.rows.map((row) => ({
      date: slotDateString(row.slot_date),
      start: row.start_time.slice(0, 5),
      end: row.end_time.slice(0, 5)
    }));

    const startMinutes = toMinutes(payload.startTime);
    const endMinutes = toMinutes(payload.endTime);
    const duration = payload.slotDurationMinutes;
    if ((endMinutes - startMinutes) % duration !== 0) {
      throw ApiError.badRequest(
        `The operating window of ${endMinutes - startMinutes} minutes must divide evenly ` +
        `into ${duration}-minute slots.`
      );
    }

    let created = 0;
    let skipped = 0;

    for (const date of payload.dates) {
      for (let start = startMinutes; start < endMinutes; start += duration) {
        const slotStart = toTimeString(start);
        const slotEnd = toTimeString(start + duration);
        const overlaps = existing.some(
          (slot) => slot.date === date && slot.start < slotEnd && slotEnd > slot.start
        );
        if (overlaps) {
          skipped++;
          continue;
        }
        const inserted = await client.query(
          `INSERT INTO turf_slots (turf_id, slot_date, start_time, end_time, price, is_available)
           VALUES ($1, $2, $3, $4, $5, TRUE)
           ON CONFLICT (turf_id, slot_date, start_time) DO NOTHING
           RETURNING id`,
          [turfId, date, slotStart, slotEnd, fallbackPrice]
        );
        created += inserted.rowCount ?? 0;
      }
    }

    await client.query("COMMIT");
    return { created, skipped };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function updateSlot(
  turfId: number,
  slotId: number,
  payload: { price: number | null; isAvailable: boolean | null }
): Promise<TurfSlot> {
  const result = await pool.query<TurfSlotRow>(
    `UPDATE turf_slots
     SET price = COALESCE($3, price),
         is_available = COALESCE($4, is_available)
     WHERE id = $1 AND turf_id = $2
     RETURNING id, turf_id, slot_date, start_time, end_time, price, is_available`,
    [slotId, turfId, payload.price, payload.isAvailable]
  );
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Slot not found.");
  }
  return toSlot(row, false);
}

export async function deleteSlot(turfId: number, slotId: number): Promise<TurfSlot> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // A confirmed booking owns the slot; deleting it would break the history.
    const booked = await client.query(
      `SELECT 1 FROM bookings WHERE slot_id = $1 AND status = 'confirmed' LIMIT 1`,
      [slotId]
    );
    if (booked.rowCount !== 0) {
      throw ApiError.conflict(
        "This slot has a confirmed booking and cannot be deleted. Cancel the booking first."
      );
    }
    const result = await client.query<TurfSlotRow>(
      `DELETE FROM turf_slots
       WHERE id = $1 AND turf_id = $2
       RETURNING id, turf_id, slot_date, start_time, end_time, price, is_available`,
      [slotId, turfId]
    );
    const row = result.rows[0];
    if (!row) {
      throw ApiError.notFound("Slot not found.");
    }
    await client.query("COMMIT");
    return toSlot(row, false);
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function toTimeString(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:00`;
}
