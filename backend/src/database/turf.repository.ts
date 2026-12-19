/** Turf SQL: filtered/sorted/paged listing, detail with images, admin CRUD. */ 
import { pool } from "../config/database";
import { ApiError } from "../utils/api-error";

export interface Turf {
  id: number;
  name: string;
  description: string | null;
  location: string;
  city: string;
  pricePerHour: number;
  facilities: string[];
  isActive: boolean;
  primaryImageUrl: string | null;
  openTime: string;
  closeTime: string;
  slotDurationMinutes: number;
  latitude: number | null;
  longitude: number | null;
  averageRating: number | null;
  reviewCount: number;
  createdAt: Date;
}

export interface TurfImage {
  id: number;
  turfId: number;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface TurfDetail extends Turf {
  images: TurfImage[];
}

interface TurfRow {
  id: string | number;
  name: string;
  description: string | null;
  location: string;
  city: string;
  price_per_hour: string;
  facilities: string[];
  is_active: boolean;
  created_at: Date;
  primary_image_url: string | null;
  open_time: string;
  close_time: string;
  slot_duration_minutes: number;
  latitude?: string | null;
  longitude?: string | null;
  avg_rating?: string | null;
  review_count?: string;
}

interface TurfImageRow {
  id: string | number;
  turf_id: string | number;
  url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
}

export function toTurf(row: TurfRow): Turf {
  return {
    id: Number(row.id),
    name: row.name,
    description: row.description,
    location: row.location,
    city: row.city,
    // pg returns NUMERIC as a string; convert for the JSON API.
    pricePerHour: Number(row.price_per_hour),
    facilities: row.facilities ?? [],
    isActive: row.is_active,
    primaryImageUrl: row.primary_image_url,
    // pg returns TIME as "HH:MM:SS"; trim to HH:MM for the API.
    openTime: row.open_time.slice(0, 5),
    closeTime: row.close_time.slice(0, 5),
    slotDurationMinutes: row.slot_duration_minutes,
    latitude: row.latitude === undefined ? null : row.latitude === null ? null : Number(row.latitude),
    longitude:
      row.longitude === undefined ? null : row.longitude === null ? null : Number(row.longitude),
    averageRating: row.avg_rating ? Number(row.avg_rating) : null,
    reviewCount: Number(row.review_count ?? 0),
    createdAt: row.created_at
  };
}

function toTurfImage(row: TurfImageRow): TurfImage {
  return {
    id: Number(row.id),
    turfId: Number(row.turf_id),
    url: row.url,
    altText: row.alt_text,
    isPrimary: row.is_primary,
    sortOrder: row.sort_order
  };
}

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

export interface TurfListResult {
  items: Turf[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Builds the shared WHERE clause for list queries with parameterized values. */
function buildConditions(query: TurfListQuery): { conditions: string[]; params: unknown[] } {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.search) {
    params.push(`%${query.search}%`);
    const index = params.length;
    conditions.push(`(t.name ILIKE $${index} OR t.city ILIKE $${index} OR t.location ILIKE $${index})`);
  }
  if (query.city) {
    params.push(query.city);
    conditions.push(`t.city = $${params.length}`);
  }
  if (query.minPrice !== undefined) {
    params.push(query.minPrice);
    conditions.push(`t.price_per_hour >= $${params.length}`);
  }
  if (query.maxPrice !== undefined) {
    params.push(query.maxPrice);
    conditions.push(`t.price_per_hour <= $${params.length}`);
  }
  if (!query.includeInactive) {
    conditions.push("t.is_active = TRUE");
  }

  return { conditions, params };
}

const SORT_CLAUSES: Record<TurfListQuery["sort"], string> = {
  newest: "t.created_at DESC, t.id DESC",
  price_asc: "t.price_per_hour ASC, t.id ASC",
  price_desc: "t.price_per_hour DESC, t.id ASC"
};

export async function listTurfs(query: TurfListQuery): Promise<TurfListResult> {
  const { conditions, params } = buildConditions(query);
  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const offset = (query.page - 1) * query.limit;

  const rows = await pool.query<TurfRow>(
    `SELECT t.id, t.name, t.description, t.location, t.city, t.price_per_hour,
            t.facilities, t.is_active, t.created_at,
            t.open_time, t.close_time, t.slot_duration_minutes,
            t.latitude, t.longitude,
            primary_image.url AS primary_image_url,
            review_stats.avg_rating, review_stats.review_count
     FROM turfs t
     LEFT JOIN LATERAL (
       SELECT i.url
       FROM turf_images i
       WHERE i.turf_id = t.id
       ORDER BY i.is_primary DESC, i.sort_order ASC, i.id ASC
       LIMIT 1
     ) primary_image ON TRUE
     LEFT JOIN LATERAL (
       SELECT round(avg(r.rating)::numeric, 1) AS avg_rating, count(*) AS review_count
       FROM reviews r WHERE r.turf_id = t.id
     ) review_stats ON TRUE
     ${where}
     ORDER BY ${SORT_CLAUSES[query.sort]}
     LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
    [...params, query.limit, offset]
  );

  const countResult = await pool.query<{ count: string }>(
    `SELECT count(*) FROM turfs t ${where}`,
    params
  );
  const total = Number(countResult.rows[0].count);

  return {
    items: rows.rows.map(toTurf),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit))
  };
}

export async function getTurfById(id: number, includeInactive = false): Promise<TurfDetail> {
  const turfResult = await pool.query<TurfRow & { primary_image_url?: string }>(
    `SELECT t.id, t.name, t.description, t.location, t.city, t.price_per_hour,
            t.facilities, t.is_active, t.created_at, t.open_time, t.close_time,
            t.slot_duration_minutes, t.latitude, t.longitude,
            review_stats.avg_rating, review_stats.review_count
     FROM turfs t
     LEFT JOIN LATERAL (
       SELECT round(avg(r.rating)::numeric, 1) AS avg_rating, count(*) AS review_count
       FROM reviews r WHERE r.turf_id = t.id
     ) review_stats ON TRUE
     WHERE t.id = $1
     LIMIT 1`,
    [id]
  );
  const row = turfResult.rows[0];
  if (!row || (includeInactive === false && !row.is_active)) {
    throw ApiError.notFound("Turf not found.");
  }

  const imagesResult = await pool.query<TurfImageRow>(
    `SELECT id, turf_id, url, alt_text, is_primary, sort_order
     FROM turf_images
     WHERE turf_id = $1
     ORDER BY is_primary DESC, sort_order ASC, id ASC`,
    [id]
  );

  const { primary_image_url: _ignored, ...turfFields } = row;
  void _ignored;
  const primaryImage = await pool.query<{ url: string }>(
    `SELECT url FROM turf_images WHERE turf_id = $1
     ORDER BY is_primary DESC, sort_order ASC, id ASC LIMIT 1`,
    [id]
  );
  return {
    ...toTurf({
      ...turfFields,
      primary_image_url: primaryImage.rows[0]?.url ?? null
    } as TurfRow),
    images: imagesResult.rows.map(toTurfImage)
  };
}

export interface TurfInput {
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

export async function insertTurf(input: TurfInput, adminUserId: number): Promise<Turf> {
  const result = await pool.query<TurfRow>(
    `INSERT INTO turfs (name, description, location, city, price_per_hour, facilities,
                        is_active, created_by, open_time, close_time, slot_duration_minutes,
                        latitude, longitude)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING id, name, description, location, city, price_per_hour, facilities,
               is_active, created_at, open_time, close_time, slot_duration_minutes,
               latitude, longitude`,
    [input.name, input.description, input.location, input.city, input.pricePerHour,
      input.facilities, input.isActive, adminUserId, input.openTime, input.closeTime,
      input.slotDurationMinutes, input.latitude, input.longitude]
  );
  const row = result.rows[0];
  return { ...toTurf(row), primaryImageUrl: null };
}

export async function updateTurf(id: number, input: TurfInput): Promise<Turf> {
  const result = await pool.query<TurfRow>(
    `UPDATE turfs
     SET name = $1, description = $2, location = $3, city = $4,
         price_per_hour = $5, facilities = $6, is_active = $7,
         open_time = $8, close_time = $9, slot_duration_minutes = $10,
         latitude = $11, longitude = $12, updated_at = now()
     WHERE id = $13
     RETURNING id, name, description, location, city, price_per_hour, facilities,
               is_active, created_at, open_time, close_time, slot_duration_minutes,
               latitude, longitude`,
    [input.name, input.description, input.location, input.city, input.pricePerHour,
      input.facilities, input.isActive, input.openTime, input.closeTime,
      input.slotDurationMinutes, input.latitude, input.longitude, id]
  );
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Turf not found.");
  }
  return { ...toTurf(row), primaryImageUrl: null };
}

/** Admin "delete" deactivates the turf; bookings history is preserved. */
export async function setTurfActive(id: number, isActive: boolean): Promise<Turf> {
  const result = await pool.query<TurfRow>(
    `UPDATE turfs
     SET is_active = $1, updated_at = now()
     WHERE id = $2
     RETURNING id, name, description, location, city, price_per_hour, facilities,
               is_active, created_at, open_time, close_time, slot_duration_minutes`,
    [isActive, id]
  );
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Turf not found.");
  }
  return { ...toTurf(row), primaryImageUrl: null };
}

export async function insertTurfImage(input: {
  turfId: number;
  url: string;
  altText: string | null;
}): Promise<TurfImage> {
  const result = await pool.query<TurfImageRow>(
    `INSERT INTO turf_images (turf_id, url, alt_text, is_primary, sort_order)
     VALUES ($1, $2, $3,
             NOT EXISTS (SELECT 1 FROM turf_images WHERE turf_id = $1),
             COALESCE((SELECT max(sort_order) + 1 FROM turf_images WHERE turf_id = $1), 0))
     RETURNING id, turf_id, url, alt_text, is_primary, sort_order`,
    [input.turfId, input.url, input.altText]
  );
  return toTurfImage(result.rows[0]);
}

export async function getTurfImageById(imageId: number, turfId: number): Promise<TurfImage> {
  const result = await pool.query<TurfImageRow>(
    `SELECT id, turf_id, url, alt_text, is_primary, sort_order
     FROM turf_images
     WHERE id = $1 AND turf_id = $2
     LIMIT 1`,
    [imageId, turfId]
  );
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Image not found.");
  }
  return toTurfImage(row);
}

export async function deleteTurfImage(imageId: number, turfId: number): Promise<TurfImage> {
  const image = await getTurfImageById(imageId, turfId);
  await pool.query("DELETE FROM turf_images WHERE id = $1 AND turf_id = $2", [imageId, turfId]);
  return image;
}

export interface PopularLocation {
  city: string;
  turfCount: number;
}

export async function listPopularLocations(limit = 8): Promise<PopularLocation[]> {
  const result = await pool.query<{ city: string; turf_count: string }>(
    `SELECT city, count(*) AS turf_count
     FROM turfs
     WHERE is_active = TRUE
     GROUP BY city
     ORDER BY turf_count DESC, city ASC
     LIMIT $1`,
    [limit]
  );
  return result.rows.map((row) => ({ city: row.city, turfCount: Number(row.turf_count) }));
}
