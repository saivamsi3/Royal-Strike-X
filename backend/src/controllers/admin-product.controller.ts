/** Admin product handlers: CRUD (soft delete) and image upload/delete. */ 
import { RequestHandler } from "express";
import * as productService from "../services/product.service";
import {
  validateProductListQuery,
  validateProductPayload
} from "../validators/product.validators";
// parseIdParam handles Express 5 string|string[] path params and is shared
// with the turf module; alias it for readability here.
import { parseIdParam as parsePathId } from "../validators/turf.validators";
import { ApiError } from "../utils/api-error";

/** GET /api/admin/products — listing including inactive products. */
export const listProducts: RequestHandler = async (req, res, next) => {
  try {
    const query = validateProductListQuery(req.query as Record<string, unknown>, {
      includeInactive: true
    });
    const result = await productService.listProducts(query);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/admin/products/:id — detail with all images (any state). */
export const getProduct: RequestHandler = async (req, res, next) => {
  try {
    const id = parsePathId(req.params.id, "product id");
    const product = await productService.getProductById(id);
    res.status(200).json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
};

/** POST /api/admin/products — create with a server-generated slug. */
export const createProduct: RequestHandler = async (req, res, next) => {
  try {
    const payload = validateProductPayload(req.body);
    const product = await productService.createProduct(payload);
    res.status(201).json({
      success: true,
      data: { product },
      message: "Product created successfully."
    });
  } catch (error) {
    next(error);
  }
};

/** PUT /api/admin/products/:id — full update; the slug stays stable. */
export const updateProduct: RequestHandler = async (req, res, next) => {
  try {
    const id = parsePathId(req.params.id, "product id");
    const payload = validateProductPayload(req.body);
    const product = await productService.updateProduct(id, payload);
    res.status(200).json({
      success: true,
      data: { product },
      message: "Product updated successfully."
    });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/admin/products/:id — soft delete (deactivate). */
export const deleteProduct: RequestHandler = async (req, res, next) => {
  try {
    const id = parsePathId(req.params.id, "product id");
    const product = await productService.setProductActive(id, false);
    res.status(200).json({
      success: true,
      data: { product },
      message: "Product deactivated. Order history is preserved."
    });
  } catch (error) {
    next(error);
  }
};

/** POST /api/admin/products/:id/images — multipart upload (field `image`). */
export const uploadImage: RequestHandler = async (req, res, next) => {
  try {
    const id = parsePathId(req.params.id, "product id");
    if (!req.file) {
      throw ApiError.badRequest(
        "Upload a valid image file (JPEG, PNG or WebP, max 5 MB)."
      );
    }
    const image = await productService.addProductImage({
      productId: id,
      url: `/uploads/products/${req.file.filename}`,
      altText:
        typeof req.body.altText === "string" && req.body.altText.trim()
          ? req.body.altText.trim().slice(0, 255)
          : null
    });
    res.status(201).json({
      success: true,
      data: { image },
      message: "Image uploaded successfully."
    });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/admin/products/:id/images/:imageId — removes row + file. */
export const deleteImage: RequestHandler = async (req, res, next) => {
  try {
    const productId = parsePathId(req.params.id, "product id");
    const imageId = parsePathId(req.params.imageId, "image id");
    const image = await productService.removeProductImage(productId, imageId);
    res.status(200).json({
      success: true,
      data: { image },
      message: "Image deleted successfully."
    });
  } catch (error) {
    next(error);
  }
};
