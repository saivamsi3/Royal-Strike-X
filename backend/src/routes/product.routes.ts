/**
 * Public store catalog — mounted at /api/products (no auth).
 * Categories list, filterable/sortable product listing and product detail
 * by slug. Admin CRUD lives at /api/admin/products.
 */
import { Router } from "express";
import * as productController from "../controllers/product.controller";

const router = Router();

// Specific routes must be registered before /:slug so "categories" is not
// captured as a slug.
router.get("/categories", productController.listCategories);
router.get("/", productController.listProducts);
router.get("/:slug", productController.getProduct);

export default router;
