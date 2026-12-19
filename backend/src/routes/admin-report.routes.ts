/**
 * Admin sales reports — mounted at /api/admin/reports (admin only).
 * GET / — revenue, paid orders, average order value, discounts, 6-month
 * revenue bars, top products and coupon performance (cancelled excluded).
 */
import { Router } from "express";
import * as reportController from "../controllers/report.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", reportController.reports);

export default router;
