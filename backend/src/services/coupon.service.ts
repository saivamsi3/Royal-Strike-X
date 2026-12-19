/** Coupon rules: admin CRUD, duplicate-code checks, customer preview validation (window, min order, usage limit). */ 
import { ApiError } from "../utils/api-error";
import { pool } from "../config/database";
import {
  checkCouponUsable,
  computeCouponDiscount,
  createCoupon,
  deleteCoupon,
  findCouponById,
  findCouponByCode,
  listCoupons,
  updateCoupon,
  type Coupon
} from "../database/coupon.repository";
import type { CouponListQuery, ValidatedCoupon } from "../validators/coupon.validators";
import { getCart } from "./cart.service";

/** Admin coupon CRUD delegates to the repository. */
export function adminListCoupons(query: CouponListQuery) {
  return listCoupons(query);
}

export function adminCreateCoupon(payload: ValidatedCoupon): Promise<Coupon> {
  return createCoupon(payload);
}

export async function adminUpdateCoupon(
  id: number,
  payload: Partial<ValidatedCoupon>
): Promise<Coupon> {
  const coupon = await updateCoupon(id, payload);
  if (!coupon) {
    throw ApiError.notFound("Coupon not found.");
  }
  return coupon;
}

export async function adminDeleteCoupon(id: number): Promise<void> {
  const deleted = await deleteCoupon(id);
  if (!deleted) {
    throw ApiError.notFound("Coupon not found.");
  }
}

export interface CouponPreview {
  coupon: Coupon;
  subtotal: number;
  discount: number;
  total: number;
}

/**
 * Validates a coupon code against the caller's current cart subtotal and
 * returns a discount preview for the checkout page.
 */
export async function previewCouponForCart(
  userId: number,
  code: string
): Promise<CouponPreview> {
  const coupon = await findCouponByCode(code);
  if (!coupon) {
    throw ApiError.notFound("Coupon code not found.");
  }
  const cart = await getCart(userId);
  if (cart.items.length === 0) {
    throw ApiError.badRequest("Your cart is empty.");
  }
  if (cart.subtotal === null) {
    throw ApiError.badRequest(
      "Some items in your cart are unavailable. Remove them before applying a coupon."
    );
  }
  const check = checkCouponUsable(coupon, cart.subtotal);
  if (!check.ok) {
    throw ApiError.conflict(check.reason);
  }
  const discount = computeCouponDiscount(coupon, cart.subtotal);
  return {
    coupon,
    subtotal: cart.subtotal,
    discount,
    total: Math.round((cart.subtotal - discount) * 100) / 100
  };
}

export { checkCouponUsable, computeCouponDiscount, findCouponByCode, findCouponById };
