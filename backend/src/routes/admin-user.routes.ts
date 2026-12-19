/**
 * Admin user management — mounted at /api/admin/users (admin only).
 * GET / — users with per-user stats; GET /:id; PATCH /:id/status —
 * soft-deactivate/reactivate (deactivated users cannot log in).
 */
import { Router } from "express";
import * as adminUserController from "../controllers/admin-user.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";

const router = Router();

router.use(requireAuth, requireRole("admin"));

// Specific routes first.
router.get("/", adminUserController.listUsers);
router.get("/:id", adminUserController.getUser);
router.patch("/:id/status", adminUserController.updateUserStatus);

export default router;
