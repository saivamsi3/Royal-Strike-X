/** Coupon SQL: CRUD plus findCouponForUpdate/consumeCouponUse, used inside the checkout transaction. */ 
import { pool } from "../config/database";
import { ApiError } from "../utils/api-error";
import type { CouponListQuery, ValidatedCoupon } from "../validators/coupon.validators";

/** Shape of a coupon as returned by the API. */
export interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  validFrom: string;
  validUntil: string;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CouponRow {
  id: string | number;
  code: string;
  description: string | null;
  discount_type: string;
  discount_value: string;
  min_order_amount: string;
  max_discount_amount: string | null;
  valid_from: Date;
  valid_until: Date;
  usage_limit: string | number | null;
  used_count: string | number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

function toCoupon(row: CouponRow): Coupon {
  return {
    id: Number(row.id),
    code: row.code,
    description: row.description,
    discountType: row.discount_type as Coupon["discountType"],
    discountValue: Number(row.discount_value),
    minOrderAmount: Number(row.min_order_amount),
    maxDiscountAmount: row.max_discount_amount === null ? null : Number(row.max_discount_amount),
    validFrom: row.valid_from.toISOString(),
    validUntil: row.valid_until.toISOString(),
    usageLimit: row.usage_limit === null ? null : Number(row.usage_limit),
    usedCount: Number(row.used_count),
    isActive: row.is_active,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString()
  };
}

const COUPON_SELECT = `
  SELECT id, code, description, discount_type, discount_value, min_order_amount,
         max_discount_amount, valid_from, valid_until, usage_limit, used_count,
         is_active, created_at, updated_at
  FROM coupons`;

/** ISO date (YYYY-MM-DD) -> timestamptz at end/start of that local day. The
 * DB stores timestamptz; admin dates are day-based. */
function dayToTimestamp(date: string, endOfDay: boolean): Date {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  return endOfDay
    ? new Date(year, month - 1, day, 23, 59, 59, 999)
    : new Date(year, month - 1, day, 0, 0, 0, 0);
}

export async function createCoupon(payload: ValidatedCoupon): Promise<Coupon> {
  const validFrom = payload.validFrom
    ? dayToTimestamp(payload.validFrom, false)
    : new Date();
  const validUntil = dayToTimestamp(payload.validUntil, true);
  if (validUntil <= validFrom) {
    throw ApiError.badRequest("Validation failed", ["Valid-until must be after valid-from."]);
  }
  const result = await pool.query<CouponRow>(
    `INSERT INTO coupons
       (code, description, discount_type, discount_value, min_order_amount,
        max_discount_amount, valid_from, valid_until, usage_limit, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      payload.code,
      payload.description,
      payload.discountType,
      payload.discountValue,
      payload.minOrderAmount,
      payload.maxDiscountAmount,
      validFrom,
      validUntil,
      payload.usageLimit,
      payload.isActive
    ]
  ).catch(uniqueCodeViolation);
  return toCoupon(result.rows[0]);
}

/** 23505 on coupons_code_unique -> a 409 with a friendly message. */
function uniqueCodeViolation(error: unknown): never {
  if (
    error instanceof Error &&
    "code" in error &&
    (error as { code?: string }).code === "23505" &&
    (error as { constraint?: string }).constraint === "coupons_code_unique"
  ) {
    throw ApiError.conflict("A coupon with this code already exists.");
  }
  throw error;
}

export async function updateCoupon(
  id: number,
  payload: Partial<ValidatedCoupon>
): Promise<Coupon | null> {
  // Merge with the existing row so partial updates keep untouched fields, and
  // so cross-field rules (validUntil after validFrom) are checked on the
  // final state.
  const current = await pool.query<CouponRow>(`${COUPON_SELECT} WHERE id = $1`, [id]);
  if (current.rows.length === 0) {
    return null;
  }
  const existing = toCoupon(current.rows[0]);

  const merged: ValidatedCoupon = {
    code: payload.code ?? existing.code,
    description: payload.description !== undefined ? payload.description : existing.description,
    discountType: payload.discountType ?? existing.discountType,
    discountValue: payload.discountValue ?? existing.discountValue,
    minOrderAmount: payload.minOrderAmount ?? existing.minOrderAmount,
    maxDiscountAmount:
      payload.maxDiscountAmount !== undefined ? payload.maxDiscountAmount : existing.maxDiscountAmount,
    validFrom: payload.validFrom !== undefined ? payload.validFrom : existing.validFrom.slice(0, 10),
    validUntil: payload.validUntil ?? existing.validUntil.slice(0, 10),
    usageLimit: payload.usageLimit !== undefined ? payload.usageLimit : existing.usageLimit,
    isActive: payload.isActive ?? existing.isActive
  };

  const validFrom = merged.validFrom
    ? dayToTimestamp(merged.validFrom, false)
    : new Date();
  const validUntil = dayToTimestamp(merged.validUntil, true);
  if (validUntil <= validFrom) {
    throw ApiError.badRequest("Validation failed", ["Valid-until must be after valid-from."]);
  }

  const result = await pool.query<CouponRow>(
    `UPDATE coupons SET
       code = $1, description = $2, discount_type = $3, discount_value = $4,
       min_order_amount = $5, max_discount_amount = $6, valid_from = $7,
       valid_until = $8, usage_limit = $9, is_active = $10, updated_at = now()
     WHERE id = $11
     RETURNING *`,
    [
      merged.code,
      merged.description,
      merged.discountType,
      merged.discountValue,
      merged.minOrderAmount,
      merged.maxDiscountAmount,
      validFrom,
      validUntil,
      merged.usageLimit,
      merged.isActive,
      id
    ]
  ).catch(uniqueCodeViolation);
  return toCoupon(result.rows[0]);
}

/** Hard delete. Order rows keep the discount snapshot via ON DELETE SET NULL. */
export async function deleteCoupon(id: number): Promise<boolean> {
  const result = await pool.query("DELETE FROM coupons WHERE id = $1", [id]);
  return (result.rowCount ?? 0) > 0;
}

export async function findCouponById(id: number): Promise<Coupon | null> {
  const result = await pool.query<CouponRow>(`${COUPON_SELECT} WHERE id = $1`, [id]);
  return result.rows.length > 0 ? toCoupon(result.rows[0]) : null;
}

export async function findCouponByCode(code: string): Promise<Coupon | null> {
  const result = await pool.query<CouponRow>(`${COUPON_SELECT} WHERE code = $1`, [code]);
  return result.rows.length > 0 ? toCoupon(result.rows[0]) : null;
}

/** Fetches a coupon with FOR UPDATE for use inside an open transaction. */
export async function findCouponForUpdate(
  client: import("pg").PoolClient,
  code: string
): Promise<Coupon | null> {
  const result = await client.query<CouponRow>(
    `${COUPON_SELECT} WHERE code = $1 FOR UPDATE`,
    [code]
  );
  return result.rows.length > 0 ? toCoupon(result.rows[0]) : null;
}

export async function listCoupons(query: CouponListQuery): Promise<{
  items: Coupon[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const whereClause = query.includeInactive ? "" : "WHERE is_active = TRUE";
  const countResult = await pool.query<{ count: string }>(
    `SELECT count(*) FROM coupons ${whereClause}`
  );
  const total = Number(countResult.rows[0].count);
  const offset = (query.page - 1) * query.limit;
  const result = await pool.query<CouponRow>(
    `${COUPON_SELECT} ${whereClause} ORDER BY created_at DESC LIMIT $1 OFFSET $2`,
    [query.limit, offset]
  );
  return {
    items: result.rows.map(toCoupon),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit))
  };
}

/**
 * Active-for-purchase check shared by validate and checkout. Returns a
 * machine-readable reason so callers can show precise messages.
 */
export function checkCouponUsable(
  coupon: Coupon,
  subtotal: number,
  now = new Date()
): { ok: true } | { ok: false; reason: string } {
  if (!coupon.isActive) {
    return { ok: false, reason: "This coupon is no longer active." };
  }
  if (now < new Date(coupon.validFrom)) {
    return { ok: false, reason: "This coupon is not active yet." };
  }
  if (now > new Date(coupon.validUntil)) {
    return { ok: false, reason: "This coupon has expired." };
  }
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return { ok: false, reason: "This coupon has reached its usage limit." };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      ok: false,
      reason: `This coupon needs a minimum order of Rs ${coupon.minOrderAmount}.`
    };
  }
  return { ok: true };
}

/** Discount for a subtotal, assuming the coupon already passed checkCouponUsable. */
export function computeCouponDiscount(coupon: Coupon, subtotal: number): number {
  let discount =
    coupon.discountType === "percent"
      ? (subtotal * coupon.discountValue) / 100
      : coupon.discountValue;
  if (coupon.maxDiscountAmount !== null) {
    discount = Math.min(discount, coupon.maxDiscountAmount);
  }
  // Never discount below zero and round to 2 decimals like money everywhere.
  discount = Math.min(discount, subtotal);
  return Math.round(discount * 100) / 100;
}

/** Atomically consume one use of a coupon. Caller must run inside a
 * transaction and pass its client; returns false when the coupon was used up
 * concurrently. */
export async function consumeCouponUse(
  client: import("pg").PoolClient,
  couponId: number,
  usageLimit: number | null
): Promise<boolean> {
  const result = await client.query<{ used_count: string | number }>(
    `UPDATE coupons SET used_count = used_count + 1, updated_at = now()
     WHERE id = $1
       AND is_active = TRUE
       AND now() BETWEEN valid_from AND valid_until
       AND ($2::int IS NULL OR used_count < $2)
     RETURNING used_count`,
    [couponId, usageLimit]
  );
  return result.rows.length > 0;
}
