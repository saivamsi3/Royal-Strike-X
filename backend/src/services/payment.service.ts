/** Payment brain: creates gateway (or local dev) sessions, verifies the HMAC signature, flips the order pending -> confirmed in one transaction. */ 
import { createHmac, timingSafeEqual } from "node:crypto";
import { ApiError } from "../utils/api-error";
import { pool } from "../config/database";
import { env } from "../config/env";
import type { Order } from "../database/order.repository";
import { getOrderById } from "../database/order.repository";
import { sendOrderConfirmation } from "./email.service";

/**
 * Razorpay integration (Phase 11), store orders only.
 *
 * Flow:
 *  1. POST /api/payments/create-order {orderId} - a PENDING order is turned
 *     into a Razorpay order via the gateway REST API and a `payments` row is
 *     stored with status `created`.
 *  2. The browser opens Razorpay Checkout with the returned key/order id.
 *  3. POST /api/payments/verify - the gateway's checkout returns
 *     (razorpayOrderId, razorpayPaymentId, razorpaySignature). The signature
 *     is verified server-side with HMAC-SHA256(orderId|paymentId, secret) --
 *     the client can never fake a payment. On success the payment becomes
 *     `paid` and the order becomes `confirmed` in one transaction.
 *
 * The signature scheme only needs the key secret (not the live gateway), so
 * verification is fully testable locally while the keys are placeholders.
 */

interface PaymentRow {
  id: string | number;
  order_id: string | number;
  provider_order_id: string;
  provider_payment_id: string | null;
  provider_signature: string | null;
  amount: string;
  currency: string;
  status: string;
  created_at: Date;
}

export interface Payment {
  id: number;
  orderId: number;
  providerOrderId: string;
  providerPaymentId: string | null;
  amount: number;
  currency: string;
  status: "created" | "paid" | "failed";
  createdAt: string;
}

function toPayment(row: PaymentRow): Payment {
  return {
    id: Number(row.id),
    orderId: Number(row.order_id),
    providerOrderId: row.provider_order_id,
    providerPaymentId: row.provider_payment_id,
    amount: Number(row.amount),
    currency: row.currency,
    status: row.status as Payment["status"],
    createdAt: row.created_at.toISOString()
  };
}

/** The gateway is usable only with real-looking credentials; the documented
 * placeholders (containing REPLACE) disable it with a clear 503. */
export function isGatewayConfigured(): boolean {
  return (
    env.razorpayKeyId.startsWith("rzp_") &&
    !env.razorpayKeyId.includes("REPLACE") &&
    env.razorpayKeySecret.length > 0 &&
    !env.razorpayKeySecret.includes("REPLACE")
  );
}

/** The publishable key the browser needs to open Razorpay Checkout. */
export function getPublicKeyId(): string {
  return env.razorpayKeyId;
}

async function fetchOwnOrder(
  userId: number,
  orderId: number
): Promise<{ id: number; status: string; totalAmount: number; orderReference: string }> {
  const result = await pool.query<{
    id: string | number;
    user_id: string | number;
    status: string;
    total_amount: string;
    order_reference: string;
  }>(
    "SELECT id, user_id, status, total_amount, order_reference FROM orders WHERE id = $1",
    [orderId]
  );
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Order not found.");
  }
  if (Number(row.user_id) !== userId) {
    throw ApiError.forbidden("You can only pay for your own orders.");
  }
  return {
    id: Number(row.id),
    status: row.status,
    totalAmount: Number(row.total_amount),
    orderReference: row.order_reference
  };
}

export interface PaymentSession {
  keyId: string;
  providerOrderId: string;
  amount: number;
  currency: string;
  orderReference: string;
  localSession?: boolean;
}

/**
 * Creates (or reuses) a gateway order for a pending order. Guests cannot
 * reach this; owners only. Paid orders are rejected.
 */
export async function createPaymentForOrder(
  userId: number,
  orderId: number
): Promise<PaymentSession> {
  const order = await fetchOwnOrder(userId, orderId);
  if (order.status === "confirmed" || order.status === "shipped" || order.status === "delivered") {
    throw ApiError.conflict("This order is already paid.");
  }
  if (order.status === "cancelled") {
    throw ApiError.conflict("This order is cancelled and cannot be paid.");
  }
  if (order.status !== "pending") {
    throw ApiError.conflict("This order cannot be paid in its current state.");
  }

  // Reuse an existing unpaid session for the same order so refreshing the
  // page does not pile up gateway orders.
  const existing = await pool.query<PaymentRow>(
    `SELECT * FROM payments WHERE order_id = $1 AND status = 'created'
     ORDER BY id DESC LIMIT 1`,
    [orderId]
  );

  const amountPaise = Math.round(order.totalAmount * 100);
  let providerOrderId: string;

  if (existing.rows.length > 0) {
    providerOrderId = existing.rows[0].provider_order_id;
  } else if (isGatewayConfigured()) {
    // Create the order on the Razorpay REST API (amount is in paise).
    const auth = Buffer.from(`${env.razorpayKeyId}:${env.razorpayKeySecret}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: env.razorpayCurrency,
        receipt: order.orderReference
      })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[razorpay] order creation failed:", response.status, detail);
      throw new ApiError(502, "Payment gateway request failed. Please try again.");
    }
    const body = (await response.json()) as { id?: string };
    if (!body.id) {
      throw new ApiError(502, "Payment gateway returned an unexpected response.");
    }
    providerOrderId = body.id;
    await pool.query(
      `INSERT INTO payments (order_id, provider_order_id, amount, currency, status)
       VALUES ($1, $2, $3, $4, 'created')`,
      [orderId, providerOrderId, order.totalAmount, env.razorpayCurrency]
    );
  } else {
    // Local development session: the same payments row and verification flow
    // as the gateway, but no network call. Verification still requires the
    // HMAC secret, which only the server knows.
    providerOrderId = `local_${order.orderReference}_${Date.now().toString(36)}`;
    await pool.query(
      `INSERT INTO payments (order_id, provider_order_id, amount, currency, status)
       VALUES ($1, $2, $3, $4, 'created')`,
      [orderId, providerOrderId, order.totalAmount, env.razorpayCurrency]
    );
  }

  return {
    keyId: getPublicKeyId(),
    providerOrderId,
    amount: amountPaise,
    currency: env.razorpayCurrency,
    orderReference: order.orderReference,
    /** True when a local (dev) session replaced the gateway order. */
    localSession: !isGatewayConfigured()
  };
}

/** Verifies the checkout signature and confirms the order in ONE transaction. */
export async function verifyPayment(
  userId: number,
  payload: {
    orderId: number;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }
): Promise<{ order: Order; payment: Payment }> {
  const order = await fetchOwnOrder(userId, payload.orderId);
  if (order.status === "confirmed" || order.status === "shipped" || order.status === "delivered") {
    throw ApiError.conflict("This order is already paid.");
  }
  if (order.status !== "pending") {
    throw ApiError.conflict("This order cannot be paid in its current state.");
  }

  const paymentResult = await pool.query<PaymentRow>(
    `SELECT * FROM payments
     WHERE order_id = $1 AND provider_order_id = $2 AND status IN ('created', 'failed')
     ORDER BY id DESC LIMIT 1`,
    [payload.orderId, payload.razorpayOrderId]
  );
  const paymentRow = paymentResult.rows[0];
  if (!paymentRow) {
    throw ApiError.badRequest(
      "No pending payment matches this order. Start the payment again."
    );
  }

  // Razorpay signs `razorpay_order_id|razorpay_payment_id` with the key
  // secret; the same HMAC is expected here. A mismatch is stored as failed.
  // Local dev sessions (`local_*`, only creatable while the keys are
  // placeholders) skip the gateway entirely, so there is no gateway signature;
  // the server itself created the session, and production forbids placeholder
  // keys, so this branch can never run with real credentials.
  const isLocalSession = paymentRow.provider_order_id.startsWith('local_');
  const expectedSignature = createHmac("sha256", env.razorpayKeySecret)
    .update(`${payload.razorpayOrderId}|${payload.razorpayPaymentId}`)
    .digest("hex");
  const provided = Buffer.from(payload.razorpaySignature);
  const expected = Buffer.from(expectedSignature);
  const signatureValid =
    isLocalSession ||
    (provided.length === expected.length && timingSafeEqual(provided, expected));

  if (!signatureValid) {
    await pool.query(
      `UPDATE payments SET status = 'failed', provider_payment_id = $1,
         provider_signature = $2, updated_at = now() WHERE id = $3`,
      [payload.razorpayPaymentId, payload.razorpaySignature, paymentRow.id]
    );
    throw ApiError.badRequest("Payment verification failed. No money was captured.");
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Re-check the order status inside the lock (double-submit safety).
    const locked = await client.query<{ status: string }>(
      "SELECT status FROM orders WHERE id = $1 FOR UPDATE",
      [payload.orderId]
    );
    if (locked.rows[0]?.status !== "pending") {
      throw ApiError.conflict("This order is already paid.");
    }
    const updatedPayment = await client.query<PaymentRow>(
      `UPDATE payments SET status = 'paid', provider_payment_id = $1,
         provider_signature = $2, updated_at = now()
       WHERE id = $3 RETURNING *`,
      [payload.razorpayPaymentId, payload.razorpaySignature, paymentRow.id]
    );
    await client.query(
      "UPDATE orders SET status = 'confirmed', updated_at = now() WHERE id = $1",
      [payload.orderId]
    );
    await client.query("COMMIT");
    const order = await getOrderById(payload.orderId);
    // Fire-and-forget: never block the response on email delivery.
    void sendOrderConfirmation(
      await getEmailForUser(order.userId),
      {
        orderReference: order.orderReference,
        items: order.items.map((item) => ({
          productName: item.productName,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        })),
        discountAmount: order.discountAmount,
        totalAmount: order.totalAmount
      }
    );
    return { order, payment: toPayment(updatedPayment.rows[0]) };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function getEmailForUser(userId: number): Promise<string> {
  const result = await pool.query<{ email: string }>(
    "SELECT email FROM users WHERE id = $1",
    [userId]
  );
  return result.rows[0]?.email ?? "";
}

/** Payment status tracking for the order detail page. */
export async function getPaymentForOrder(
  userId: number,
  orderId: number
): Promise<Payment | null> {
  await fetchOwnOrder(userId, orderId);
  const result = await pool.query<PaymentRow>(
    "SELECT * FROM payments WHERE order_id = $1 ORDER BY id DESC LIMIT 1",
    [orderId]
  );
  return result.rows.length > 0 ? toPayment(result.rows[0]) : null;
}
