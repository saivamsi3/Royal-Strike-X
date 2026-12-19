/**
 * Authentication — mounted at /api/auth.
 * POST /register and /login (rate-limited) issue JWTs; /me endpoints manage
 * the profile and password; /admin-check is a role sanity check.
 */
import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as authController from "../controllers/auth.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

// Stricter limiter for credential endpoints than the global default.
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true });

const router = Router();

router.post("/register", authLimiter, authController.register);
router.post("/login", authLimiter, authController.login);
router.get("/me", requireAuth, authController.me);
router.put("/me", requireAuth, authController.updateMe);
router.put("/me/password", requireAuth, authController.updatePassword);

// Smoke check that role middleware is mounted correctly (admin-only echo).
router.get("/admin-check", requireAuth, requireRole("admin"), (_req, res) => {
  res.status(200).json({
    success: true,
    data: { isAdminArea: true },
    message: "Admin access confirmed."
  });
});

export default router;
