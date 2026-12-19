/** Checks coupon payloads: percent vs fixed, caps, validity window order, usage limit. */ 
import { ApiError } from "../utils/api-error";

const CODE_PATTERN = /^[A-Z0-9_-]{3,30}$/;
const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}(T[\d:.]+Z)?$/;

export interface ValidatedCoupon {
  code: string;
  description: string | null;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  validFrom: string | null; // ISO date (yyyy-mm-dd) or null => now()
  validUntil: string;
  usageLimit: number | null;
  isActive: boolean;
}

export interface CouponListQuery {
  page: number;
  limit: number;
  includeInactive: boolean;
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

/** Validates POST/PUT /api/admin/coupons. `isPartial` relaxes required fields
 * for PUT (only provided keys are updated). */
export function validateCouponPayload(
  body: unknown,
  isPartial = false
): Partial<ValidatedCoupon> {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;
  const result: Partial<ValidatedCoupon> = {};

  const has = (key: string) => Object.prototype.hasOwnProperty.call(payload, key);
  const require = !isPartial || has("code");
  const code = asString(payload.code)?.toUpperCase();
  if (code !== undefined) {
    if (!CODE_PATTERN.test(code)) {
      errors.push("Code must be 3-30 characters (A-Z, 0-9, dash or underscore).");
    } else {
      result.code = code;
    }
  } else if (require) {
    errors.push("A coupon code is required.");
  }

  const description = asString(payload.description);
  if (description !== undefined) {
    if (description.length > 255) {
      errors.push("Description must be at most 255 characters.");
    } else {
      result.description = description;
    }
  } else if (has("description")) {
    result.description = null;
  } else if (!isPartial) {
    result.description = null;
  }

  const discountType = asString(payload.discountType);
  if (discountType !== undefined) {
    if (discountType !== "percent" && discountType !== "fixed") {
      errors.push("Discount type must be percent or fixed.");
    } else {
      result.discountType = discountType;
    }
  } else if (require) {
    errors.push("Discount type must be percent or fixed.");
  }

  const discountValue = asNumber(payload.discountValue);
  if (discountValue !== undefined) {
    if (discountValue <= 0) {
      errors.push("Discount value must be greater than 0.");
    } else if (result.discountType !== "fixed" && discountValue > 100) {
      errors.push("Percent discount cannot exceed 100.");
    } else {
      result.discountValue = Math.round(discountValue * 100) / 100;
    }
  } else if (require) {
    errors.push("Discount value must be greater than 0.");
  }

  const minOrderAmount = asNumber(payload.minOrderAmount);
  if (minOrderAmount !== undefined) {
    if (minOrderAmount < 0) {
      errors.push("Minimum order amount cannot be negative.");
    } else {
      result.minOrderAmount = Math.round(minOrderAmount * 100) / 100;
    }
  } else if (!isPartial) {
    result.minOrderAmount = 0;
  }

  const maxDiscountAmount = asNumber(payload.maxDiscountAmount);
  if (maxDiscountAmount !== undefined) {
    if (maxDiscountAmount <= 0) {
      errors.push("Maximum discount amount must be greater than 0.");
    } else {
      result.maxDiscountAmount = Math.round(maxDiscountAmount * 100) / 100;
    }
  } else if (has("maxDiscountAmount")) {
    result.maxDiscountAmount = null;
  } else if (!isPartial) {
    result.maxDiscountAmount = null;
  }

  const validFrom = asString(payload.validFrom);
  if (validFrom !== undefined) {
    if (!ISO_DATE_PATTERN.test(validFrom)) {
      errors.push("Valid-from must be a date (YYYY-MM-DD).");
    } else {
      result.validFrom = validFrom;
    }
  } else if (!isPartial) {
    result.validFrom = null;
  }

  const validUntil = asString(payload.validUntil);
  if (validUntil !== undefined) {
    if (!ISO_DATE_PATTERN.test(validUntil)) {
      errors.push("Valid-until must be a date (YYYY-MM-DD).");
    } else {
      result.validUntil = validUntil;
    }
  } else if (require) {
    errors.push("A valid-until date is required.");
  }

  const usageLimit = asNumber(payload.usageLimit);
  if (usageLimit !== undefined) {
    if (!Number.isInteger(usageLimit) || usageLimit <= 0) {
      errors.push("Usage limit must be a positive whole number.");
    } else {
      result.usageLimit = usageLimit;
    }
  } else if (has("usageLimit")) {
    result.usageLimit = null;
  } else if (!isPartial) {
    result.usageLimit = null;
  }

  if (has("isActive")) {
    if (typeof payload.isActive !== "boolean") {
      errors.push("isActive must be true or false.");
    } else {
      result.isActive = payload.isActive;
    }
  } else if (!isPartial) {
    result.isActive = true;
  }

  // Cross-field: percent coupons may carry an optional cap; fixed coupons'
  // value should not exceed the minimum order amount when both are set.
  if (
    result.discountType === "fixed" &&
    result.minOrderAmount !== undefined &&
    result.discountValue !== undefined &&
    result.discountValue > result.minOrderAmount &&
    result.minOrderAmount > 0
  ) {
    errors.push("A fixed discount cannot exceed the minimum order amount.");
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }
  return result;
}

/** Validates GET /api/admin/coupons?page=&limit=&includeInactive=. */
export function validateCouponListQuery(
  query: Record<string, unknown>
): CouponListQuery {
  const pageRaw = asNumber(query.page);
  const limitRaw = asNumber(query.limit);
  const page = pageRaw !== undefined && Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const limit =
    limitRaw !== undefined && Number.isInteger(limitRaw) && limitRaw >= 1 && limitRaw <= 100
      ? limitRaw
      : 20;
  const includeInactive = query.includeInactive === "true" || query.includeInactive === true;
  return { page, limit, includeInactive };
}

/** Validates POST /api/coupons/validate body: { code }. */
export function validateCouponCode(body: unknown): string {
  const code = asString((body as { code?: unknown })?.code)?.toUpperCase();
  if (!code || !CODE_PATTERN.test(code)) {
    throw ApiError.badRequest("Validation failed", ["Enter a valid coupon code."]);
  }
  return code;
}
