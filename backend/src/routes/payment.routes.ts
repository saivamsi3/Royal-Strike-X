/**
 * Online payments (store orders only) — mounted at /api/payments (customer).
 * POST /create-order — a gateway payment session (local_* dev sessions while
 * keys are placeholders); POST /verify — HMAC signature check confirms the
 * order; GET /order/:orderId — payment status tracking.
 */
import { Router } from "express";
import * as paymentController from "../controllers/payment.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

router.post("/create-order", paymentController.createOrder);
router.post("/verify", paymentController.verify);
router.get("/order/:orderId", paymentController.getByOrder);

export default router;
