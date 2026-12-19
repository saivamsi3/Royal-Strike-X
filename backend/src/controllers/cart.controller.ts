/** Cart handlers: view, add, change quantity, remove, clear (stock is re-checked on every write). */ 
import { RequestHandler } from "express";
import * as cartService from "../services/cart.service";
import {
  validateAddToCartPayload,
  validateUpdateCartItemPayload
} from "../validators/cart.validators";
import { parseIdParam } from "../validators/turf.validators";

/** GET /api/cart — the signed-in user's cart with server-computed totals. */
export const getCart: RequestHandler = async (req, res, next) => {
  try {
    const cart = await cartService.getCart(req.user!.id);
    res.status(200).json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
};

/** POST /api/cart — add a product (body: productId, quantity). */
export const addItem: RequestHandler = async (req, res, next) => {
  try {
    const payload = validateAddToCartPayload(req.body);
    const cart = await cartService.addItem(req.user!.id, payload.productId, payload.quantity);
    res.status(201).json({ success: true, data: { cart }, message: "Added to cart." });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/cart/:itemId — change a line's quantity. */
export const updateItem: RequestHandler = async (req, res, next) => {
  try {
    const itemId = parseIdParam(req.params.itemId, "cart item id");
    const payload = validateUpdateCartItemPayload(req.body);
    const cart = await cartService.updateItem(req.user!.id, itemId, payload.quantity);
    res.status(200).json({ success: true, data: { cart }, message: "Cart updated." });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/cart/:itemId — remove one line. */
export const removeItem: RequestHandler = async (req, res, next) => {
  try {
    const itemId = parseIdParam(req.params.itemId, "cart item id");
    const cart = await cartService.removeItem(req.user!.id, itemId);
    res.status(200).json({ success: true, data: { cart }, message: "Item removed." });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/cart — empty the cart. */
export const clearCart: RequestHandler = async (req, res, next) => {
  try {
    await cartService.clearCart(req.user!.id);
    res.status(200).json({ success: true, message: "Cart cleared." });
  } catch (error) {
    next(error);
  }
};
