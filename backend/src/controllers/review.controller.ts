/** Review handlers: public listing with rating stats, create (verified-purchase gate), edit own, admin delete. */ 
import { RequestHandler } from "express";
import * as reviewService from "../services/review.service";
import {
  validateReviewListQuery,
  validateReviewPayload
} from "../validators/review.validators";
import { parseIdParam } from "../validators/turf.validators";

/** POST /api/reviews — customer writes a review (turf XOR product). */
export const create: RequestHandler = async (req, res, next) => {
  try {
    const payload = validateReviewPayload(req.body);
    const review = await reviewService.createReviewForUser(req.user!.id, payload);
    res.status(201).json({
      success: true,
      data: { review },
      message: "Review posted. Thank you!"
    });
  } catch (error) {
    next(error);
  }
};

/** GET /api/reviews?turfId=|productId=&page=&limit= — public list. */
export const list: RequestHandler = async (req, res, next) => {
  try {
    const query = validateReviewListQuery(req.query as Record<string, unknown>);
    const result = await reviewService.listReviewsForTarget(query);
    const stats = await reviewService.getStatsForTarget(
      query.turfId ?? null,
      query.productId ?? null
    );
    res.status(200).json({ success: true, data: { ...result, stats } });
  } catch (error) {
    next(error);
  }
};

/** GET /api/reviews/mine?turfId=|productId= — the caller's own review. */
export const mine: RequestHandler = async (req, res, next) => {
  try {
    const query = validateReviewListQuery(req.query as Record<string, unknown>);
    const review = await reviewService.getMyReview(
      req.user!.id,
      query.turfId ?? null,
      query.productId ?? null
    );
    res.status(200).json({ success: true, data: { review } });
  } catch (error) {
    next(error);
  }
};

/** PUT /api/reviews/:id — owner edit. */
export const update: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "review id");
    const payload = validateReviewPayload(req.body);
    const review = await reviewService.updateReviewForUser(id, req.user!.id, payload);
    res.status(200).json({
      success: true,
      data: { review },
      message: "Review updated."
    });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/reviews/:id — owner or admin. */
export const remove: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "review id");
    await reviewService.removeReview(id, req.user!.id, req.user!.role === "admin");
    res.status(200).json({ success: true, message: "Review deleted." });
  } catch (error) {
    next(error);
  }
};
