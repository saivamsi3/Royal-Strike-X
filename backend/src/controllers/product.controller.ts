/** Public store handlers: categories, product listing with filters, product detail by slug. */ 
import { RequestHandler } from "express";
import * as productService from "../services/product.service";
import {
  parseSlugParam,
  validateProductListQuery
} from "../validators/product.validators";
import { parseIdParam } from "../validators/turf.validators";

/** GET /api/products — public product listing with filters and pagination. */
export const listProducts: RequestHandler = async (req, res, next) => {
  try {
    const query = validateProductListQuery(req.query as Record<string, unknown>);
    const result = await productService.listProducts(query);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/products/categories — public category list with product counts. */
export const listCategories: RequestHandler = async (_req, res, next) => {
  try {
    const categories = await productService.listCategories();
    res.status(200).json({ success: true, data: { categories } });
  } catch (error) {
    next(error);
  }
};

/** GET /api/products/:slug — public product detail with all images by slug or numeric ID. */
export const getProduct: RequestHandler = async (req, res, next) => {
  try {
    const raw = req.params.slug;
    const rawStr = Array.isArray(raw) ? raw[0] : raw;

    if (typeof rawStr === 'string' && /^\d+$/.test(rawStr)) {
      try {
        const product = await productService.getProductById(Number(rawStr));
        res.status(200).json({ success: true, data: { product } });
        return;
      } catch {
        // Fall back to slug lookup if numeric match is not found
      }
    }

    // Express 5 may type path params as string | string[].
    const slug = parseSlugParam(rawStr, "product slug");
    const product = await productService.getProductBySlug(slug);
    res.status(200).json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
};
