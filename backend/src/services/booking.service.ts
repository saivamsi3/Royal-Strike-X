/** Booking rules: creates bookings through the race-safe repository path, owner/admin access checks, cancel frees the slot. */ 
import { ApiError } from "../utils/api-error";
import * as bookingRepository from "../database/booking.repository";
import type {
  Booking,
  BookingListResult,
  CreateBookingInput
} from "../database/booking.repository";
import type { AdminBookingListQuery } from "../validators/booking.validators";
import { findUserById } from "../database/user.repository";
import { sendBookingConfirmation } from "./email.service";

export async function createBooking(input: CreateBookingInput): Promise<Booking> {
  const booking = await bookingRepository.createBooking(input);
  // Fire-and-forget confirmation email (dev mode prints it to the console).
  const user = await findUserById(input.userId);
  if (user) {
    void sendBookingConfirmation(user.email, {
      bookingReference: booking.bookingReference,
      turfName: booking.turf.name,
      slotDate: booking.slot.slotDate,
      startTime: booking.slot.startTime,
      endTime: booking.slot.endTime,
      totalPrice: booking.totalPrice
    });
  }
  return booking;
}

export function listMyBookings(
  userId: number,
  scope: "upcoming" | "history",
  page: number,
  limit: number
): Promise<BookingListResult> {
  return bookingRepository.listUserBookings(userId, scope, page, limit);
}

/** Returns one booking if the requester is the owner or an admin. */
export async function getBookingForUser(
  bookingId: number,
  userId: number,
  isAdmin: boolean
): Promise<Booking> {
  const booking = await bookingRepository.getBookingById(bookingId);
  if (!isAdmin && booking.userId !== userId) {
    throw ApiError.forbidden("You can only view your own bookings.");
  }
  return booking;
}

/** Cancels a booking if the requester is the owner or an admin. */
export function cancelBookingForUser(
  bookingId: number,
  userId: number,
  isAdmin: boolean
): Promise<Booking> {
  return bookingRepository.cancelBooking(bookingId, userId, isAdmin);
}

export function listAllBookings(query: AdminBookingListQuery): Promise<BookingListResult> {
  return bookingRepository.listAllBookings(query);
}
