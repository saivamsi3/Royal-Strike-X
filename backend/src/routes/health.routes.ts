/**
 * Health check — mounted at /api/health (public).
 * GET / — verifies the API process and the database connection.
 */
import { Router } from "express";
import { getHealth } from "../controllers/health.controller";

const router = Router();
router.get("/", getHealth);

export default router;
