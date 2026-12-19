/** Review SQL: create/update/delete, per-target listing with average rating stats. */ 
import { pool } from "../config/database";
import { ApiError } from "../utils/api-error";
import type { ReviewListQuery } from "../validators/review.validators";

/** Shape of a review as returned by the API. */
export interface Review {
  id: number;
  userId: number;
  userName: string;
  turfId: number | null;
  productId: number | null;
  rating: number;
  comment: string | null;
  createdAt: string;
}

export interface ReviewStats {
  averageRating: number | null;
  reviewCount: number;
}

interface ReviewRow {
  id: string | number;
  user_id: string | number;
  user_name: string;
  turf_id: string | number | null;
  product_id: string | number | null;
  rating: number;
  comment: string | null;
  created_at: Date;
}

const REVIEW_SELECT = `
  SELECT r.id, r.user_id, u.name AS user_name, r.turf_id, r.product_id,
         r.rating, r.comment, r.created_at
  FROM reviews r
  JOIN users u ON u.id = r.user_id`;

function toReview(row: ReviewRow): Review {
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    userName: row.user_name,
    turfId: row.turf_id === null ? null : Number(row.turf_id),
    productId: row.product_id === null ? null : Number(row.product_id),
    rating: row.rating,
    comment: row.comment,
    createdAt: row.created_at.toISOString()
  };
}

/**
 * Verified-purchase gate: a review may only be written by a customer who has
 * a confirmed/completed booking for the turf, or an order containing the
 * product that is not cancelled. Un-fulfillable (cancelled) purchases cannot
 * be reviewed.
 */
export async function userCanReviewTarget(
  userId: number,
  turfId: number | null,
  productId: number | null
): Promise<boolean> {
  if (turfId !== null) {
    const result = await pool.query(
      `SELECT 1 FROM bookings b
       JOIN turf_slots s ON s.id = b.slot_id
       WHERE b.user_id = $1 AND s.turf_id = $2 AND b.status IN ('confirmed', 'completed')
       LIMIT 1`,
      [userId, turfId]
    );
    return (result.rowCount ?? 0) > 0;
  }
  const result = await pool.query(
    `SELECT 1 FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.user_id = $1 AND oi.product_id = $2 AND o.status IN ('confirmed', 'shipped', 'delivered')
     LIMIT 1`,
    [userId, productId]
  );
  return (result.rowCount ?? 0) > 0;
}

export async function createReview(input: {
  userId: number;
  turfId: number | null;
  productId: number | null;
  rating: number;
  comment: string | null;
}): Promise<Review> {
  const result = await pool.query<ReviewRow>(
    `INSERT INTO reviews (user_id, turf_id, product_id, rating, comment)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, user_id, turf_id, product_id, rating, comment, created_at`,
    [input.userId, input.turfId, input.productId, input.rating, input.comment]
  ).catch((error: unknown) => {
    // 23505: the partial unique indexes (one review per user per target).
    if (error instanceof Error && "code" in error && (error as { code?: string }).code === "23505") {
      throw ApiError.conflict("You have already reviewed this item.");
    }
    throw error;
  });
  // The row needs the user name for the response; re-select with the join.
  const saved = await pool.query<ReviewRow>(`${REVIEW_SELECT} WHERE r.id = $1`, [
    result.rows[0].id
  ]);
  return toReview(saved.rows[0]);
}

/** Owner may update their own review (rating and/or comment). */
export async function updateReview(
  reviewId: number,
  userId: number,
  changes: { rating: number; comment: string | null }
): Promise<Review | null> {
  const existing = await pool.query<{ user_id: string | number }>(
    "SELECT user_id FROM reviews WHERE id = $1",
    [reviewId]
  );
  const row = existing.rows[0];
  if (!row) {
    return null;
  }
  if (Number(row.user_id) !== userId) {
    throw ApiError.forbidden("You can only edit your own reviews.");
  }
  const result = await pool.query<ReviewRow>(
    `UPDATE reviews SET rating = $1, comment = $2
     WHERE id = $3
     RETURNING id, user_id, turf_id, product_id, rating, comment, created_at`,
    [changes.rating, changes.comment, reviewId]
  );
  const saved = await pool.query<ReviewRow>(`${REVIEW_SELECT} WHERE r.id = $1`, [
    result.rows[0].id
  ]);
  return toReview(saved.rows[0]);
}

export async function listReviews(query: ReviewListQuery): Promise<{
  items: Review[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const params: unknown[] = [];
  let whereClause: string;
  if (query.turfId !== undefined) {
    params.push(query.turfId);
    whereClause = `WHERE r.turf_id = $${params.length}`;
  } else {
    params.push(query.productId);
    whereClause = `WHERE r.product_id = $${params.length}`;
  }
  const countResult = await pool.query<{ count: string }>(
    `SELECT count(*) FROM reviews r ${whereClause}`,
    params
  );
  const total = Number(countResult.rows[0].count);
  params.push(query.limit, (query.page - 1) * query.limit);
  const result = await pool.query<ReviewRow>(
    `${REVIEW_SELECT} ${whereClause}
     ORDER BY r.created_at DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  return {
    items: result.rows.map(toReview),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit))
  };
}

/** Average rating + review count for one turf or product. */
export async function getReviewStats(
  turfId: number | null,
  productId: number | null
): Promise<ReviewStats> {
  const params: unknown[] = turfId !== null ? [turfId] : [productId];
  const column = turfId !== null ? "turf_id" : "product_id";
  const result = await pool.query<{ avg: string | null; count: string }>(
    `SELECT round(avg(rating)::numeric, 1) AS avg, count(*) AS count
     FROM reviews WHERE ${column} = $1`,
    params
  );
  const row = result.rows[0];
  return {
    averageRating: row.avg === null ? null : Number(row.avg),
    reviewCount: Number(row.count)
  };
}

/** The caller's own review for a target (used by the UI to know whether the
 * review form should say "edit" instead of "write"). */
export async function findUserReview(
  userId: number,
  turfId: number | null,
  productId: number | null
): Promise<Review | null> {
  const params: unknown[] = [userId, turfId !== null ? turfId : productId];
  const column = turfId !== null ? "turf_id" : "product_id";
  const result = await pool.query<ReviewRow>(
    `${REVIEW_SELECT} WHERE r.user_id = $1 AND r.${column} = $2`,
    params
  );
  return result.rows.length > 0 ? toReview(result.rows[0]) : null;
}

/** Owner or admin may delete a review. */
export async function deleteReview(
  reviewId: number,
  userId: number,
  isAdmin: boolean
): Promise<boolean> {
  const existing = await pool.query<{ user_id: string | number }>(
    "SELECT user_id FROM reviews WHERE id = $1",
    [reviewId]
  );
  const row = existing.rows[0];
  if (!row) {
    return false;
  }
  if (!isAdmin && Number(row.user_id) !== userId) {
    throw ApiError.forbidden("You can only delete your own reviews.");
  }
  const result = await pool.query("DELETE FROM reviews WHERE id = $1", [reviewId]);
  return (result.rowCount ?? 0) > 0;
}
