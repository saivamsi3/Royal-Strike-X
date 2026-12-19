/**
 * Reviews and ratings — mounted at /api/reviews.
 * Public: list by turf/product with average stats. Customer: create (must
 * have a confirmed booking or confirmed/delivered order — verified
 * purchase), edit own (PUT /:id). Admin: delete.
 */
import { Router } from "express";
import * as reviewController from "../controllers/review.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

// Public list first.
router.get("/", reviewController.list);

router.use(requireAuth);

router.post("/", reviewController.create);
router.get("/mine", reviewController.mine);
router.put("/:id", reviewController.update);
router.delete("/:id", requireRole("admin"), reviewController.remove);

export default router;
