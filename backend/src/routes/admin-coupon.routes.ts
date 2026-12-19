/**
 * Admin coupon management — mounted at /api/admin/coupons (admin only).
 * CRUD for discount codes; customers validate codes via /api/coupons/validate.
 */
import { Router } from "express";
import * as couponController from "../controllers/coupon.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth, requireRole("admin"));

// Specific routes first.
router.get("/", couponController.list);
router.post("/", couponController.create);
router.get("/:id", couponController.getById);
router.put("/:id", couponController.update);
router.delete("/:id", couponController.remove);

export default router;
