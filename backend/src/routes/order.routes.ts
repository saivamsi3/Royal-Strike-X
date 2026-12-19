/**
 * Store orders — mounted at /api/orders (customer).
 * POST /checkout — one transaction: recompute totals, consume the coupon,
 * lock + decrement stock, snapshot prices, clear cart -> creates a PENDING
 * order (RSXO-YYMMDD-XXXX). Payment verify later confirms it.
 * Also: list/get own orders, PDF invoice, customer cancel (restocks).
 */
import { Router } from "express";
import * as orderController from "../controllers/order.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth);

// Specific route first; checkout must not be captured by /:id.
router.post("/checkout", orderController.checkout);
router.get("/", orderController.listMyOrders);
router.get("/:id", orderController.getOrder);
router.get("/:id/invoice", orderController.downloadInvoice);
router.post("/:id/cancel", orderController.cancelOrder);

export default router;
