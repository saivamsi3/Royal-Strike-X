/** Public slot availability handler: the per-date grid for one turf. */ 
import { RequestHandler } from "express";
import * as turfSlotService from "../services/turf-slot.service";
import { parseIdParam } from "../validators/turf.validators";
import { validateDateParam } from "../validators/slot.validators";

/** GET /api/turfs/:id/slots?date=YYYY-MM-DD — public slot availability. */
export const getAvailability: RequestHandler = async (req, res, next) => {
  try {
    const turfId = parseIdParam(req.params.id, "turf id");
    const date = validateDateParam(req.query.date, "date");
    const availability = await turfSlotService.getAvailability(turfId, date);
    res.status(200).json({ success: true, data: availability });
  } catch (error) {
    next(error);
  }
};
