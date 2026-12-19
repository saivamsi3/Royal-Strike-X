/**
 * Admin turf management — mounted at /api/admin/turfs (admin only).
 * CRUD incl. inactive turfs, coordinates, and image upload/delete.
 */
import { Router } from "express";
import * as adminTurfController from "../controllers/admin-turf.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";
import { turfImageUpload } from "../utils/upload";

const router = Router();

// Every admin turf endpoint requires a verified admin JWT.
router.use(requireAuth, requireRole("admin"));

router.get("/", adminTurfController.listTurfs);
router.post("/", adminTurfController.createTurf);
router.get("/:id", adminTurfController.getTurf);
router.put("/:id", adminTurfController.updateTurf);
router.delete("/:id", adminTurfController.deleteTurf);

// Image management: multipart upload and per-image delete.
router.post("/:id/images", turfImageUpload.single("image"), adminTurfController.uploadImage);
router.delete("/:id/images/:imageId", adminTurfController.deleteImage);

export default router;
