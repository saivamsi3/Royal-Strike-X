/**
 * Admin product management — mounted at /api/admin/products (admin only).
 * CRUD (soft delete), plus image upload/delete (multipart field: image).
 */
import { Router } from "express";
import * as adminProductController from "../controllers/admin-product.controller";
import { requireAuth, requireRole } from "../middleware/auth.middleware";
import { productImageUpload } from "../utils/upload";

const router = Router();

// Every admin product endpoint requires a verified admin JWT.
router.use(requireAuth, requireRole("admin"));

router.get("/", adminProductController.listProducts);
router.post("/", adminProductController.createProduct);
router.get("/:id", adminProductController.getProduct);
router.put("/:id", adminProductController.updateProduct);
router.delete("/:id", adminProductController.deleteProduct);

// Image management: multipart upload and per-image delete.
router.post("/:id/images", productImageUpload.single("image"), adminProductController.uploadImage);
router.delete("/:id/images/:imageId", adminProductController.deleteImage);

export default router;
