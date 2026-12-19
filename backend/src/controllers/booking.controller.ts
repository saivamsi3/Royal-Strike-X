/** Booking handlers: create (race-safe), list own, get one, cancel (frees the slot). */ 
import { RequestHandler } from "express";
import * as bookingService from "../services/booking.service";
import {
  validateAdminBookingListQuery,
  validateBookingListQuery,
  validateCreateBookingPayload
} from "../validators/booking.validators";
import { parseIdParam } from "../validators/turf.validators";

/** POST /api/bookings — create a confirmed booking for one slot. */
export const createBooking: RequestHandler = async (req, res, next) => {
  try {
    const user = req.user!;
    const payload = validateCreateBookingPayload(req.body);
    const booking = await bookingService.createBooking({
      userId: user.id,
      slotId: payload.slotId,
      notes: payload.notes
    });
    res.status(201).json({
      success: true,
      data: { booking },
      message: `Booking confirmed. Your reference is ${booking.bookingReference}.`
    });
  } catch (error) {
    next(error);
  }
};

/** GET /api/bookings?scope=upcoming|history&page=&limit= — my bookings. */
export const listMyBookings: RequestHandler = async (req, res, next) => {
  try {
    const user = req.user!;
    const query = validateBookingListQuery(req.query as Record<string, unknown>);
    const page = Number(req.query.page) || 1;
    const limit = Math.min(Number(req.query.limit) || 10, 50);
    const result = await bookingService.listMyBookings(user.id, query.scope, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/bookings/:id — booking detail (owner or admin). */
export const getBooking: RequestHandler = async (req, res, next) => {
  try {
    const user = req.user!;
    const bookingId = parseIdParam(req.params.id, "booking id");
    const booking = await bookingService.getBookingForUser(bookingId, user.id, user.role === "admin");
    res.status(200).json({ success: true, data: { booking } });
  } catch (error) {
    next(error);
  }
};

/** POST /api/bookings/:id/cancel — cancel a booking (owner or admin). */
export const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    const user = req.user!;
    const bookingId = parseIdParam(req.params.id, "booking id");
    const booking = await bookingService.cancelBookingForUser(
      bookingId,
      user.id,
      user.role === "admin"
    );
    res.status(200).json({
      success: true,
      data: { booking },
      message: "Booking cancelled. The slot is available for others again."
    });
  } catch (error) {
    next(error);
  }
};

/** GET /api/admin/bookings — all bookings with filters (admin only). */
export const listAllBookings: RequestHandler = async (req, res, next) => {
  try {
    const query = validateAdminBookingListQuery(req.query as Record<string, unknown>);
    const result = await bookingService.listAllBookings(query);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};
