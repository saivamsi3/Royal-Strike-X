/** Admin slot handlers: list, generate (up to 14 days), edit price/availability, delete (blocked when booked). */ 
import { RequestHandler } from "express";
import * as turfSlotService from "../services/turf-slot.service";
import { listSlotsByDate } from "../database/turf-slot.repository";
import { parseIdParam } from "../validators/turf.validators";
import {
  validateDateParam,
  validateGenerateSlotsPayload,
  validateSlotUpdatePayload
} from "../validators/slot.validators";

/** GET /api/admin/turfs/:id/slots?date=YYYY-MM-DD — slots for a date (any turf state). */
export const listSlots: RequestHandler = async (req, res, next) => {
  try {
    const turfId = parseIdParam(req.params.id, "turf id");
    const date = validateDateParam(req.query.date, "date", { allowPast: true });
    const config = await turfSlotService.getTurfSlotConfig(turfId);
    const slots = await listSlotsByDate(turfId, date);
    res.status(200).json({ success: true, data: { turf: config, date, slots } });
  } catch (error) {
    next(error);
  }
};

/** POST /api/admin/turfs/:id/slots/generate — create slots for a date or range.
 * Omitted times/duration default to the turf's configured operating hours. */
export const generateSlots: RequestHandler = async (req, res, next) => {
  try {
    const turfId = parseIdParam(req.params.id, "turf id");
    const config = await turfSlotService.getTurfSlotConfig(turfId);
    const payload = validateGenerateSlotsPayload(req.body, {
      startTime: config.openTime,
      endTime: config.closeTime,
      slotDurationMinutes: config.slotDurationMinutes
    });
    const result = await turfSlotService.generateSlots(turfId, payload);
    res.status(201).json({
      success: true,
      data: result,
      message: `Generated ${result.created} slot(s). ${result.skipped} existing/overlapping slot(s) were skipped.`
    });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/admin/turfs/:id/slots/:slotId — update price and/or availability. */
export const updateSlot: RequestHandler = async (req, res, next) => {
  try {
    const turfId = parseIdParam(req.params.id, "turf id");
    const slotId = parseIdParam(req.params.slotId, "slot id");
    const payload = validateSlotUpdatePayload(req.body);
    const slot = await turfSlotService.updateSlot(turfId, slotId, payload);
    res.status(200).json({
      success: true,
      data: { slot },
      message: "Slot updated successfully."
    });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/admin/turfs/:id/slots/:slotId — delete an unbooked slot. */
export const deleteSlot: RequestHandler = async (req, res, next) => {
  try {
    const turfId = parseIdParam(req.params.id, "turf id");
    const slotId = parseIdParam(req.params.slotId, "slot id");
    const slot = await turfSlotService.deleteSlot(turfId, slotId);
    res.status(200).json({
      success: true,
      data: { slot },
      message: "Slot deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};
