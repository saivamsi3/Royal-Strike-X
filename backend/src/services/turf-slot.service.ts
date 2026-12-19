/** Slot rules: availability grid with statuses (available/booked/past), slot generation and guarded updates. */ 
import { ApiError } from "../utils/api-error";
import * as turfSlotRepository from "../database/turf-slot.repository";
import {
  GenerateResult,
  TurfSlot,
  TurfSlotConfig
} from "../database/turf-slot.repository";
import type { GenerateSlotsPayload, SlotUpdatePayload } from "../validators/slot.validators";
import { todayString } from "../validators/slot.validators";

export type SlotStatus = "available" | "unavailable" | "past" | "booked";

export interface SlotWithStatus extends TurfSlot {
  status: SlotStatus;
}

export function getTurfSlotConfig(turfId: number): Promise<TurfSlotConfig> {
  return turfSlotRepository.getTurfSlotConfig(turfId);
}

/** Availability for one date: past slots on today's date are marked `past`. */
export async function getAvailability(
  turfId: number,
  date: string
): Promise<{ turfId: number; date: string; slots: SlotWithStatus[] }> {
  const config = await turfSlotRepository.getTurfSlotConfig(turfId);
  if (!config.isActive) {
    throw ApiError.notFound("Turf not found.");
  }
  let slots = await turfSlotRepository.listSlotsByDate(turfId, date);
  // Auto-generation on demand:
  // If no slots exist for the requested date, automatically generate daily slots based on
  // the turf's opening/closing hours and hourly pricing.
  if (slots.length === 0) {
    try {
      await turfSlotRepository.generateSlots(turfId, {
        dates: [date],
        startTime: config.openTime || "06:00",
        endTime: config.closeTime || "22:00",
        slotDurationMinutes: config.slotDurationMinutes || 60,
        pricePerSlot: config.pricePerHour
      });
      slots = await turfSlotRepository.listSlotsByDate(turfId, date);
    } catch {
      slots = await turfSlotRepository.listSlotsByDate(turfId, date);
    }
  }
  const today = todayString();
  const nowMinutes = currentMinutes();

  const withStatus = slots.map((slot) => {
    let status: SlotStatus;
    if (slot.isBooked) {
      status = "booked";
    } else if (!slot.isAvailable) {
      status = "unavailable";
    } else if (date === today && toMinutes(slot.startTime) <= nowMinutes) {
      status = "past";
    } else {
      status = "available";
    }
    return { ...slot, status };
  });

  return { turfId, date, slots: withStatus };
}

export function generateSlots(turfId: number, payload: GenerateSlotsPayload): Promise<GenerateResult> {
  return turfSlotRepository.generateSlots(turfId, payload);
}

export function updateSlot(
  turfId: number,
  slotId: number,
  payload: SlotUpdatePayload
): Promise<TurfSlot> {
  return turfSlotRepository.updateSlot(turfId, slotId, payload);
}

export function deleteSlot(turfId: number, slotId: number): Promise<TurfSlot> {
  return turfSlotRepository.deleteSlot(turfId, slotId);
}

function currentMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}
