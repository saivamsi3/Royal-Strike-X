/** Checks turf create/update payloads (price, facilities, coordinates as a pair, image metadata). */ 
import { ApiError } from "../utils/api-error";

const MAX_FILE_DESCRIPTION_LENGTH = 2000;
const MAX_FACILITIES = 20;

export interface ValidatedTurf {
  name: string;
  description: string | null;
  location: string;
  city: string;
  pricePerHour: number;
  facilities: string[];
  isActive: boolean;
  openTime: string;
  closeTime: string;
  slotDurationMinutes: number;
  latitude: number | null;
  longitude: number | null;
}

/** Operating hours allowed values are validated against the HH:MM clock. */
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;
const ALLOWED_SLOT_DURATIONS = [15, 30, 60, 90, 120];

export interface TurfListQuery {
  search?: string;
  city?: string;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  limit: number;
  sort: "newest" | "price_asc" | "price_desc";
  includeInactive?: boolean;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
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

/** Validates the admin turf create/update payload. */
export function validateTurfPayload(body: unknown): ValidatedTurf {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  const name = asString(payload.name);
  if (!name) {
    errors.push("Name is required.");
  } else if (name.length < 2 || name.length > 150) {
    errors.push("Name must be between 2 and 150 characters.");
  }

  const description = asString(payload.description) ?? null;
  if (description && description.length > MAX_FILE_DESCRIPTION_LENGTH) {
    errors.push(`Description must be at most ${MAX_FILE_DESCRIPTION_LENGTH} characters.`);
  }

  const location = asString(payload.location);
  if (!location) {
    errors.push("Location is required.");
  } else if (location.length < 2 || location.length > 255) {
    errors.push("Location must be between 2 and 255 characters.");
  }

  const city = asString(payload.city);
  if (!city) {
    errors.push("City is required.");
  } else if (city.length < 2 || city.length > 100) {
    errors.push("City must be between 2 and 100 characters.");
  }

  const pricePerHour = asNumber(payload.pricePerHour);
  if (pricePerHour === undefined) {
    errors.push("Price per hour is required.");
  } else if (pricePerHour <= 0 || pricePerHour > 100000) {
    errors.push("Price per hour must be greater than 0 and at most 100000.");
  }

  let facilities: string[] = [];
  const rawFacilities = payload.facilities;
  if (rawFacilities !== undefined && rawFacilities !== null) {
    if (!Array.isArray(rawFacilities) || rawFacilities.some((item) => typeof item !== "string")) {
      errors.push("Facilities must be an array of strings.");
    } else {
      facilities = (rawFacilities as unknown[])
        .map((item) => (item as string).trim())
        .filter((item) => item.length > 0);
      if (facilities.length > MAX_FACILITIES) {
        errors.push(`At most ${MAX_FACILITIES} facilities are allowed.`);
      }
      if (facilities.some((item) => item.length > 100)) {
        errors.push("Each facility must be at most 100 characters.");
      }
    }
  }

  const isActive = payload.isActive === undefined ? true : payload.isActive === true;

  // Slot settings (Phase 6): optional on the payload; defaults keep existing
  // behaviour (06:00–22:00, 60-minute slots).
  const openTimeRaw = asString(payload.openTime) ?? "06:00";
  if (!TIME_PATTERN.test(openTimeRaw)) {
    errors.push("Open time must be in 24-hour HH:MM format (e.g. 06:00).");
  }
  const closeTimeRaw = asString(payload.closeTime) ?? "22:00";
  if (!TIME_PATTERN.test(closeTimeRaw)) {
    errors.push("Close time must be in 24-hour HH:MM format (e.g. 22:00).");
  }
  const slotDurationMinutes = asNumber(payload.slotDurationMinutes) ?? 60;
  if (!ALLOWED_SLOT_DURATIONS.includes(slotDurationMinutes)) {
    errors.push("Slot duration must be one of 15, 30, 60, 90 or 120 minutes.");
  }
  if (
    TIME_PATTERN.test(openTimeRaw) &&
    TIME_PATTERN.test(closeTimeRaw) &&
    openTimeRaw >= closeTimeRaw
  ) {
    errors.push("Open time must be earlier than close time.");
  }

  // Map coordinates (Phase 11): optional; both must be provided together.
  const latitude = asNumber(payload.latitude);
  const longitude = asNumber(payload.longitude);
  if ((latitude === undefined) !== (longitude === undefined)) {
    errors.push("Provide both latitude and longitude (or neither).");
  }
  if (latitude !== undefined && (latitude < -90 || latitude > 90)) {
    errors.push("Latitude must be between -90 and 90.");
  }
  if (longitude !== undefined && (longitude < -180 || longitude > 180)) {
    errors.push("Longitude must be between -180 and 180.");
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return {
    name: name as string,
    description,
    location: location as string,
    city: city as string,
    pricePerHour: pricePerHour as number,
    facilities,
    isActive,
    openTime: openTimeRaw,
    closeTime: closeTimeRaw,
    slotDurationMinutes,
    latitude: latitude ?? null,
    longitude: longitude ?? null
  };
}

/** Validates public turf list query parameters. */
export function validateTurfListQuery(query: Record<string, unknown>): TurfListQuery {
  const errors: string[] = [];

  const page = asNumber(query.page) ?? 1;
  if (page < 1) {
    errors.push("Page must be at least 1.");
  }

  const limit = asNumber(query.limit) ?? 12;
  if (limit < 1 || limit > 50) {
    errors.push("Limit must be between 1 and 50.");
  }

  const minPrice = asNumber(query.minPrice);
  if (minPrice !== undefined && minPrice < 0) {
    errors.push("Minimum price cannot be negative.");
  }

  const maxPrice = asNumber(query.maxPrice);
  if (maxPrice !== undefined && maxPrice < 0) {
    errors.push("Maximum price cannot be negative.");
  }

  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    errors.push("Minimum price cannot be greater than maximum price.");
  }

  const sortInput = asString(query.sort);
  const sort = (["newest", "price_asc", "price_desc"] as const).find((option) => option === sortInput);

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return {
    search: asString(query.q),
    city: asString(query.city),
    minPrice,
    maxPrice,
    page,
    limit,
    sort: sort ?? "newest"
  };
}

/** Validates that a path parameter is a positive integer id. */
export function parseIdParam(value: string | string[], label = "id"): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw ApiError.badRequest(`Invalid ${label}.`);
  }
  return parsed;
}
