/**
 * Turf bookings — mounted at /api/bookings (customer).
 * Book a slot (race-safe), list/get own bookings, cancel (frees the slot).
 * Bookings are pay-at-turf; no online payment is involved.
 */
import { Router } from "express";
import * as bookingController from "../controllers/booking.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

// Booking endpoints require a signed-in user (customer or admin).
router.use(requireAuth);

router.post("/", bookingController.createBooking);
router.get("/", bookingController.listMyBookings);
router.get("/:id", bookingController.getBooking);
router.post("/:id/cancel", bookingController.cancelBooking);

export default router;
