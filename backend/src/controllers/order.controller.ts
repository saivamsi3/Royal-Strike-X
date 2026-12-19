/** Order handlers: checkout (creates a PENDING order), list/get own orders, PDF invoice, cancel. Also the admin status endpoint. */ 
import { RequestHandler } from "express";
import * as orderService from "../services/order.service";
import {
  validateCheckoutPayload,
  type CheckoutPayload
} from "../validators/cart.validators";
import { parseIdParam } from "../validators/turf.validators";
import { ApiError } from "../utils/api-error";
import { generateInvoicePdf } from "../services/invoice.service";
import type { OrderStatus } from "../database/order.repository";

const ORDER_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled"
];

function asPage(value: unknown, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    return fallback;
  }
  return Math.min(parsed, 1000);
}

function asLimit(value: unknown, fallback: number): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 50) {
    return fallback;
  }
  return parsed;
}

/** POST /api/orders/checkout - create a pending (awaiting payment) order. */
export const checkout: RequestHandler = async (req, res, next) => {
  try {
    const payload: CheckoutPayload = validateCheckoutPayload(req.body);
    const order = await orderService.checkout(req.user!.id, payload);
    res.status(201).json({
      success: true,
      data: { order },
      message: `Order placed. Your reference is ${order.orderReference}.`
    });
  } catch (error) {
    next(error);
  }
};

/** GET /api/orders?page=&limit= — the signed-in user's orders. */
export const listMyOrders: RequestHandler = async (req, res, next) => {
  try {
    const page = asPage(req.query.page, 1);
    const limit = asLimit(req.query.limit, 10);
    const result = await orderService.listMyOrders(req.user!.id, page, limit);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** GET /api/orders/:id — owner or admin. */
export const getOrder: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "order id");
    const order = await orderService.getOrderForViewer(id, {
      userId: req.user!.id,
      role: req.user!.role
    });
    res.status(200).json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
};

/** GET /api/orders/:id/invoice — paid orders only; PDF download. */
export const downloadInvoice: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "order id");
    const { buffer, order } = await generateInvoicePdf(
      req.user!.id,
      id,
      req.user!.role === "admin"
    );
    res.status(200);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="invoice-${order.orderReference}.pdf"`
    );
    res.send(buffer);
  } catch (error) {
    next(error);
  }
};

/** POST /api/orders/:id/cancel — customer cancels a confirmed order. */
export const cancelOrder: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "order id");
    const order = await orderService.cancelMyOrder(req.user!.id, id);
    res.status(200).json({
      success: true,
      data: { order },
      message: "Order cancelled. The items are back in stock."
    });
  } catch (error) {
    next(error);
  }
};

// ---- Admin ----

const VALID_STATUS_FILTERS = new Set<string>(ORDER_STATUSES);

/** GET /api/admin/orders?status=&page=&limit= */
export const listAllOrders: RequestHandler = async (req, res, next) => {
  try {
    const rawStatus = req.query.status;
    let status: OrderStatus | undefined;
    if (typeof rawStatus === "string" && rawStatus !== "") {
      if (!VALID_STATUS_FILTERS.has(rawStatus)) {
        throw ApiError.badRequest("Validation failed", [
          "Status must be pending, confirmed, shipped, delivered or cancelled."
        ]);
      }
      status = rawStatus as OrderStatus;
    }
    const result = await orderService.listAllOrders({
      status,
      page: asPage(req.query.page, 1),
      limit: asLimit(req.query.limit, 20)
    });
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/admin/orders/:id/status — body: { status }. */
export const updateOrderStatus: RequestHandler = async (req, res, next) => {
  try {
    const id = parseIdParam(req.params.id, "order id");
    const status = (req.body as { status?: unknown })?.status;
    if (typeof status !== "string" || !VALID_STATUS_FILTERS.has(status)) {
      throw ApiError.badRequest("Validation failed", [
        "Status must be pending, confirmed, shipped, delivered or cancelled."
      ]);
    }
    const order = await orderService.updateOrderStatus(id, status as OrderStatus);
    res.status(200).json({
      success: true,
      data: { order },
      message: "Order status updated."
    });
  } catch (error) {
    next(error);
  }
};
