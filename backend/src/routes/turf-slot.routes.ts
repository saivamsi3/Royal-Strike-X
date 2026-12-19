/**
 * Public slot availability — mounted at /api/turfs (no auth).
 * GET /:id/slots?date= — the availability grid for one date (available /
 * booked / already started / unavailable). Admin management lives at
 * /api/admin/turfs/:id/slots.
 */
import { Router } from "express";
import * as turfSlotController from "../controllers/turf-slot.controller";

const router = Router();

// GET /api/turfs/:id/slots — public availability for one date.
router.get("/:id/slots", turfSlotController.getAvailability);

export default router;
