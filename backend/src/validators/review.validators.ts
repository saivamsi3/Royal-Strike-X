/** Checks review payloads: exactly one target (turf OR product), rating 1-5, comment length. */ 
import { ApiError } from "../utils/api-error";

export interface ReviewPayload {
  turfId: number | null;
  productId: number | null;
  rating: number;
  comment: string | null;
}

export interface ReviewListQuery {
  turfId?: number;
  productId?: number;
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

/** POST /api/reviews — exactly one target (turf XOR product), rating 1-5. */
export function validateReviewPayload(body: unknown): ReviewPayload {
  const payload = (body ?? {}) as Record<string, unknown>;
  const errors: string[] = [];

  const turfId = asNumber(payload.turfId);
  const productId = asNumber(payload.productId);
  if ((turfId === undefined) === (productId === undefined)) {
    errors.push("Provide exactly one of turfId or productId.");
  }
  if (turfId !== undefined && (!Number.isInteger(turfId) || turfId <= 0)) {
    errors.push("A valid turfId is required.");
  }
  if (productId !== undefined && (!Number.isInteger(productId) || productId <= 0)) {
    errors.push("A valid productId is required.");
  }

  const rating = asNumber(payload.rating);
  if (rating === undefined || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push("Rating must be a whole number between 1 and 5.");
  }

  let comment: string | null = null;
  if (typeof payload.comment === "string" && payload.comment.trim().length > 0) {
    const trimmed = payload.comment.trim();
    if (trimmed.length > 1000) {
      errors.push("Comment must be at most 1000 characters.");
    } else {
      comment = trimmed;
    }
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }
  return {
    turfId: turfId ?? null,
    productId: productId ?? null,
    rating: rating as number,
    comment
  };
}

/** GET /api/reviews?turfId=|productId=&page=&limit= — public. */
export function validateReviewListQuery(query: Record<string, unknown>): ReviewListQuery {
  const turfId = asNumber(query.turfId);
  const productId = asNumber(query.productId);
  if ((turfId !== undefined) === (productId !== undefined)) {
    throw ApiError.badRequest("Validation failed", [
      "Provide exactly one of turfId or productId."
    ]);
  }
  const pageRaw = asNumber(query.page);
  const limitRaw = asNumber(query.limit);
  const page = pageRaw !== undefined && Number.isInteger(pageRaw) && pageRaw > 0 ? pageRaw : 1;
  const limit =
    limitRaw !== undefined && Number.isInteger(limitRaw) && limitRaw >= 1 && limitRaw <= 50
      ? limitRaw
      : 10;
  return {
    turfId: turfId !== undefined && Number.isInteger(turfId) ? turfId : undefined,
    productId: productId !== undefined && Number.isInteger(productId) ? productId : undefined,
    page,
    limit
  };
}
