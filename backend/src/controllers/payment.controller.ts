/** Payment handlers: create a gateway session, verify the signature (confirms the order), track payment status. */ 
import { RequestHandler } from "express";
import * as paymentService from "../services/payment.service";
import {
  validateCreatePaymentPayload,
  validateVerifyPaymentPayload
} from "../validators/payment.validators";
import { parseIdParam } from "../validators/turf.validators";

/** POST /api/payments/create-order — body: { orderId }. */
export const createOrder: RequestHandler = async (req, res, next) => {
  try {
    const { orderId } = validateCreatePaymentPayload(req.body);
    const session = await paymentService.createPaymentForOrder(req.user!.id, orderId);
    res.status(201).json({
      success: true,
      data: { session },
      message: "Payment session created."
    });
  } catch (error) {
    next(error);
  }
};

/** POST /api/payments/verify — server-side signature verification. */
export const verify: RequestHandler = async (req, res, next) => {
  try {
    const payload = validateVerifyPaymentPayload(req.body);
    const result = await paymentService.verifyPayment(req.user!.id, payload);
    res.status(200).json({
      success: true,
      data: {
        order: result.order,
        payment: result.payment
      },
      message: "Payment verified. Your order is confirmed."
    });
  } catch (error) {
    next(error);
  }
};

/** GET /api/payments/order/:orderId — payment status tracking. */
export const getByOrder: RequestHandler = async (req, res, next) => {
  try {
    const orderId = parseIdParam(req.params.orderId, "order id");
    const payment = await paymentService.getPaymentForOrder(req.user!.id, orderId);
    res.status(200).json({ success: true, data: { payment } });
  } catch (error) {
    next(error);
  }
};
