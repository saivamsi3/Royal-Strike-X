/** Coupon handlers: customer-side validation preview plus the admin CRUD endpoints. */ 
import { RequestHandler } from "express";
import * as couponService from "../services/coupon.service";
import {
  validateCouponCode,
  validateCouponListQuery,
  validateCouponPayload
} from "../validators/coupon.validators";
import { parseIdParam } from "../validators/turf.validators";

/** GET /api/admin/coupons?page=&limit=&includeInactive= */
export const list: RequestHandler = async (req, res, next) => {
  try {
    const query = validateCouponListQuery(req.query as Record<string, unknown>);
    const result = await couponService.adminListCoupons(query);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/admin/coupons/:id */
export const getById: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "coupon id");
    const coupon = await couponService.findCouponById(id);
    if (!coupon) {
      res.status(404).json({ success: false, message: "Coupon not found." });
      return;
    }
    res.status(200).json({ success: true, data: { coupon } });
  } catch (error) {
    next(error);
  }
};

/** POST /api/admin/coupons */
export const create: RequestHandler = async (req, res, next) => {
  try {
    const payload = validateCouponPayload(req.body) as import("../validators/coupon.validators").ValidatedCoupon;
    const coupon = await couponService.adminCreateCoupon(payload);
    res.status(201).json({
      success: true,
      data: { coupon },
      message: `Coupon ${coupon.code} created.`
    });
  } catch (error) {
    next(error);
  }
};

/** PUT /api/admin/coupons/:id — partial update. */
export const update: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "coupon id");
    const payload = validateCouponPayload(req.body, true);
    const coupon = await couponService.adminUpdateCoupon(id, payload);
    res.status(200).json({
      success: true,
      data: { coupon },
      message: `Coupon ${coupon.code} updated.`
    });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/admin/coupons/:id — past orders keep their discount snapshot. */
export const remove: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "coupon id");
    await couponService.adminDeleteCoupon(id);
    res.status(200).json({ success: true, message: "Coupon deleted." });
  } catch (error) {
    next(error);
  }
};

/** POST /api/coupons/validate — customer previews the discount on their cart. */
export const validateForCart: RequestHandler = async (req, res, next) => {
  try {
    const code = validateCouponCode(req.body);
    const preview = await couponService.previewCouponForCart(req.user!.id, code);
    res.status(200).json({
      success: true,
      data: { preview },
      message: `Coupon ${preview.coupon.code} applied. You save Rs ${preview.discount}.`
    });
  } catch (error) {
    next(error);
  }
};
