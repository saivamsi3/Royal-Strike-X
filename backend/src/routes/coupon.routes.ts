/**
 * Coupon validation (customer side) — mounted at /api/coupons.
 * POST /validate — preview the discount for a code + subtotal; the actual
 * consumption happens inside the checkout transaction. Admin CRUD lives at
 * /api/admin/coupons.
 */
import { Router } from "express";
import * as couponController from "../controllers/coupon.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

router.post("/validate", couponController.validateForCart);

export default router;
