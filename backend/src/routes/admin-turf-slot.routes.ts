/**
 * Admin turf slot management — mounted at /api/admin/turfs (admin only).
 * Per-turf slot listing, generation (up to 14 days), price/availability
 * editing and booking-guarded deletion.
 */
import { Router } from "express";
import * as adminTurfSlotController from "../controllers/admin-turf-slot.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

// Every admin slot endpoint requires a verified admin JWT.
router.use(requireAuth, requireRole("admin"));

router.get("/:id/slots", adminTurfSlotController.listSlots);
router.post("/:id/slots/generate", adminTurfSlotController.generateSlots);
router.patch("/:id/slots/:slotId", adminTurfSlotController.updateSlot);
router.delete("/:id/slots/:slotId", adminTurfSlotController.deleteSlot);

export default router;
