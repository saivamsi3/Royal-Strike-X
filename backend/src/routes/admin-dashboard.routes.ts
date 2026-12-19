/**
 * Admin dashboard — mounted at /api/admin/dashboard (admin only).
 * GET / — aggregated metrics, 7-day revenue trend, top turfs, low stock.
 */
import { Router } from "express";
import * as dashboardController from "../controllers/dashboard.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/", dashboardController.getDashboard);

export default router;
