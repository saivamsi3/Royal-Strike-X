/** Payment domain models mirroring the Phase 11 backend API responses. */

export type PaymentStatus = 'created' | 'paid' | 'failed';

export interface Payment {
  id: number;
  orderId: number;
  providerOrderId: string;
  providerPaymentId: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  createdAt: string;
}

/**
 * What POST /api/payments/create-order returns. When `localSession` is true
 * the backend created a local dev session (no gateway keys configured) and
 * the checkout.js popup must not be opened; verification goes through the
 * same /verify endpoint with the server-signed session.
 */
export interface PaymentSession {
  keyId: string;
  providerOrderId: string;
  amount: number;
  currency: string;
  orderReference: string;
  localSession?: boolean;
}

/** Values Razorpay Checkout hands back after a popup payment. */
export interface VerifyPaymentPayload {
  orderId: number;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}
