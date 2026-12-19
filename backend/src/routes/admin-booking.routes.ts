/**
 * Admin booking management — mounted at /api/admin/bookings (admin only).
 * GET / — all bookings, filterable by status and turf.
 */
import { Router } from "express";
import * as bookingController from "../controllers/booking.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

// Admin booking endpoints require a verified admin JWT.
router.use(requireAuth, requireRole("admin"));

router.get("/", bookingController.listAllBookings);

export default router;
