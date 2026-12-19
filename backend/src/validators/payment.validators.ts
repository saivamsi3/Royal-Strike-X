/** Checks payment payloads: orderId for sessions; the four Razorpay values for verification. */ 
import { ApiError } from "../utils/api-error";

export interface CreatePaymentPayload {
  orderId: number;
}

export interface VerifyPaymentPayload {
  orderId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

function asNumber(value: unknown): number | undefined {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : undefined;
  }
  if (typeof value !== "string" || value.trim() === "") {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}

/** POST /api/payments/create-order — body: { orderId }. */
export function validateCreatePaymentPayload(body: unknown): CreatePaymentPayload {
  const orderId = asNumber((body as { orderId?: unknown })?.orderId);
  if (orderId === undefined || !Number.isInteger(orderId) || orderId <= 0) {
    throw ApiError.badRequest("Validation failed", ["A valid orderId is required."]);
  }
  return { orderId };
}

/** POST /api/payments/verify — the four values Razorpay's checkout hands back. */
export function validateVerifyPaymentPayload(body: unknown): VerifyPaymentPayload {
  const payload = (body ?? {}) as Record<string, unknown>;
  const orderId = asNumber(payload.orderId);
  const razorpayOrderId = asString(payload.razorpayOrderId);
  const razorpayPaymentId = asString(payload.razorpayPaymentId);
  const razorpaySignature = asString(payload.razorpaySignature);

  const errors: string[] = [];
  if (orderId === undefined || !Number.isInteger(orderId) || orderId <= 0) {
    errors.push("A valid orderId is required.");
  }
  if (!razorpayOrderId) {
    errors.push("razorpayOrderId is required.");
  }
  if (!razorpayPaymentId) {
    errors.push("razorpayPaymentId is required.");
  }
  if (!razorpaySignature) {
    errors.push("razorpaySignature is required.");
  }
  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }
  return {
    orderId: orderId as number,
    razorpayOrderId: razorpayOrderId as string,
    razorpayPaymentId: razorpayPaymentId as string,
    razorpaySignature: razorpaySignature as string
  };
}
