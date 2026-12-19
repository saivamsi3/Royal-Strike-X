/**
 * Shopping cart — mounted at /api/cart (customer).
 * One cart per user; every write re-validates stock and product state
 * server-side. Cleared automatically at checkout.
 */
import { Router } from "express";
import * as cartController from "../controllers/cart.controller";
import { requireAuth } from "../middleware/auth.middleware";

const router = Router();

// Every cart endpoint belongs to the signed-in user.
router.use(requireAuth);

router.get("/", cartController.getCart);
router.post("/", cartController.addItem);
router.patch("/:itemId", cartController.updateItem);
router.delete("/:itemId", cartController.removeItem);
router.delete("/", cartController.clearCart);

export default router;
