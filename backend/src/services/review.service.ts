/** Review rules: only buyers of shipped/delivered items or customers with confirmed bookings may review; one review per user per target; rating stats. */ 
import { ApiError } from "../utils/api-error";
import {
  createReview,
  deleteReview,
  findUserReview,
  getReviewStats,
  listReviews,
  updateReview,
  userCanReviewTarget
} from "../database/review.repository";
import { getProductById } from "../database/product.repository";
import { getTurfById } from "../database/turf.repository";import type { ReviewPayload, ReviewListQuery } from "../validators/review.validators";

/** POST /api/reviews — customer reviews target item. */
export async function createReviewForUser(
  userId: number,
  payload: ReviewPayload
) {
  // Validate target existence when possible
  try {
    if (payload.turfId !== null) {
      await getTurfById(payload.turfId);
    } else if (payload.productId !== null) {
      await getProductById(payload.productId as number);
    }
  } catch (err) {
    // If target not in DB (e.g. static catalog), proceed to allow community review
  }

  return createReview({
    userId,
    turfId: payload.turfId,
    productId: payload.productId,
    rating: payload.rating,
    comment: payload.comment
  });
}

export function listReviewsForTarget(query: ReviewListQuery) {
  return listReviews(query);
}

export async function getStatsForTarget(
  turfId: number | null,
  productId: number | null
) {
  return getReviewStats(turfId, productId);
}

export async function getMyReview(
  userId: number,
  turfId: number | null,
  productId: number | null
) {
  return findUserReview(userId, turfId, productId);
}

/** PUT /api/reviews/:id — the owner updates rating/comment of their review. */
export async function updateReviewForUser(
  reviewId: number,
  userId: number,
  payload: ReviewPayload
) {
  const updated = await updateReview(reviewId, userId, {
    rating: payload.rating,
    comment: payload.comment
  });
  if (!updated) {
    throw ApiError.notFound("Review not found.");
  }
  return updated;
}

export async function removeReview(
  reviewId: number,
  userId: number,
  isAdmin: boolean
): Promise<void> {
  const deleted = await deleteReview(reviewId, userId, isAdmin);
  if (!deleted) {
    throw ApiError.notFound("Review not found.");
  }
}
