/**
 * Admin order management — mounted at /api/admin/orders (admin only).
 * GET / — all orders (filterable); PATCH /:id/status — lifecycle transitions
 * (pending -> confirmed -> shipped -> delivered; cancelled restocks).
 */
import { Router } from "express";
import * as orderController from "../controllers/order.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", orderController.listAllOrders);
router.patch("/:id/status", orderController.updateOrderStatus);

export default router;
