/** Checks slot payloads: dates in YYYY-MM-DD, no past dates, generation range <= 14 days, price >= 0. */ 
import { ApiError } from "../utils/api-error";

const ALLOWED_SLOT_DURATIONS = [15, 30, 60, 90, 120];
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const MAX_RANGE_DAYS = 14;

export interface GenerateSlotsPayload {
  dates: string[];
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  pricePerSlot: number | null;
}

export interface SlotUpdatePayload {
  price: number | null;
  isAvailable: boolean | null;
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

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

/** Today in server-local time as YYYY-MM-DD. */
export function todayString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** Validates a YYYY-MM-DD date string, rejecting impossible calendar dates.
 * Uses pure component checks (no Date/UTC round-trip) so the validation is
 * correct in every timezone. */
export function validateDateParam(
  value: unknown,
  label = "date",
  { allowPast = false } = {}
): string {
  const raw = typeof value === "string" ? value : Array.isArray(value) ? (typeof value[0] === "string" ? (value[0] as string) : undefined) : undefined;
  if (!raw || !isCalendarDate(raw)) {
    throw ApiError.badRequest(`Invalid ${label}. Use the YYYY-MM-DD format.`);
  }
  if (!allowPast && raw < todayString()) {
    throw ApiError.badRequest(`${label.charAt(0).toUpperCase()}${label.slice(1)} cannot be in the past.`);
  }
  return raw;
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function isCalendarDate(raw: string): boolean {  const match = DATE_PATTERN.exec(raw);
  if (!match) {
    return false;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1) {
    return false;
  }
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return day <= daysInMonth;
}

/** Validates the admin "generate slots" payload. Times and duration fall back
 * to the turf's configured operating hours when omitted. */
export function validateGenerateSlotsPayload(
  body: unknown,
  defaults?: { startTime?: string; endTime?: string; slotDurationMinutes?: number }
): GenerateSlotsPayload {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  // A single slotDate, or an inclusive dateFrom/dateTo range (max 14 days).
  let dates: string[] = [];
  const single = asString(payload.slotDate);
  const from = asString(payload.dateFrom);
  const to = asString(payload.dateTo);
  const today = todayString();

  if (single) {
    dates = [single];
  } else if (from || to) {
    if (!from || !to) {
      errors.push("Provide both dateFrom and dateTo.");
    } else if (from > to) {
      errors.push("dateFrom must be on or before dateTo.");
    }
  } else {
    errors.push("Provide slotDate, or dateFrom and dateTo.");
  }

  if (dates.length === 0 && from && to && from <= to) {
    const [fromYear, fromMonth, fromDay] = from.split("-").map(Number);
    const [toYear, toMonth, toDay] = to.split("-").map(Number);
    // Pure calendar diff in UTC — never construct local-midnight Dates here,
    // they shift a day back when converted with toISOString in +offset zones.
    const startUtc = Date.UTC(fromYear, fromMonth - 1, fromDay);
    const endUtc = Date.UTC(toYear, toMonth - 1, toDay);
    const days = Math.round((endUtc - startUtc) / 86_400_000) + 1;
    if (days > MAX_RANGE_DAYS) {
      errors.push(`Generate at most ${MAX_RANGE_DAYS} days at a time.`);
    } else {
      for (let index = 0; index < days; index++) {
        dates.push(new Date(startUtc + index * 86_400_000).toISOString().slice(0, 10));
      }
    }
  }

  if (dates.some((date) => !isCalendarDate(date))) {
    errors.push("Dates must be valid YYYY-MM-DD calendar dates.");
  } else if (dates.some((date) => date < today)) {
    errors.push("Slots cannot be generated for past dates.");
  }

  const startTime = asString(payload.startTime) ?? defaults?.startTime;
  if (!startTime || !TIME_PATTERN.test(startTime)) {
    errors.push("Start time must be in 24-hour HH:MM format (e.g. 06:00).");
  }
  const endTime = asString(payload.endTime) ?? defaults?.endTime;
  if (!endTime || !TIME_PATTERN.test(endTime)) {
    errors.push("End time must be in 24-hour HH:MM format (e.g. 22:00).");
  }
  if (startTime && endTime && TIME_PATTERN.test(startTime) && TIME_PATTERN.test(endTime) && startTime >= endTime) {
    errors.push("Start time must be earlier than end time.");
  }

  const slotDurationMinutes = asNumber(payload.slotDurationMinutes) ?? defaults?.slotDurationMinutes ?? 60;
  if (!ALLOWED_SLOT_DURATIONS.includes(slotDurationMinutes)) {
    errors.push("Slot duration must be one of 15, 30, 60, 90 or 120 minutes.");
  }

  const rawPrice = payload.pricePerSlot;
  let pricePerSlot: number | null = null;
  if (rawPrice !== undefined && rawPrice !== null && rawPrice !== "") {
    pricePerSlot = asNumber(rawPrice) ?? Number.NaN;
    if (pricePerSlot === undefined || Number.isNaN(pricePerSlot) || pricePerSlot < 0 || pricePerSlot > 100000) {
      errors.push("Price per slot must be between 0 and 100000.");
      pricePerSlot = null;
    }
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return {
    dates,
    startTime: startTime as string,
    endTime: endTime as string,
    slotDurationMinutes,
    pricePerSlot
  };
}

/** Validates the admin slot update payload (price and/or availability). */
export function validateSlotUpdatePayload(body: unknown): SlotUpdatePayload {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  let price: number | null = null;
  let isAvailable: boolean | null = null;

  if (payload.price !== undefined) {
    price = asNumber(payload.price) ?? Number.NaN;
    if (Number.isNaN(price) || price < 0 || price > 100000) {
      errors.push("Price must be between 0 and 100000.");
      price = null;
    }
  }
  if (payload.isAvailable !== undefined) {
    isAvailable = payload.isAvailable === true;
  }

  if (price === null && isAvailable === null) {
    errors.push("Nothing to update. Send price, isAvailable or both.");
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return { price, isAvailable };
}
