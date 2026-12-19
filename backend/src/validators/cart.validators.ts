/** Checks cart payloads: productId + quantity must be sane integers within per-item limits. */ 
import { ApiError } from "../utils/api-error";

const MAX_QUANTITY_PER_ITEM = 10;

export interface AddToCartPayload {
  productId: number;
  quantity: number;
}

export interface UpdateCartItemPayload {
  quantity: number;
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

/** POST /api/cart — add a product. Stock itself is re-checked against the
 * locked product row in the repository; this only guards the shape. */
export function validateAddToCartPayload(body: unknown): AddToCartPayload {
  const payload = (body ?? {}) as Record<string, unknown>;
  const errors: string[] = [];

  const productId = asNumber(payload.productId);
  if (productId === undefined || !Number.isInteger(productId) || productId <= 0) {
    errors.push("A valid product is required.");
  }

  const quantity = asNumber(payload.quantity) ?? 1;
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY_PER_ITEM) {
    errors.push(`Quantity must be an integer between 1 and ${MAX_QUANTITY_PER_ITEM}.`);
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }
  return { productId: productId as number, quantity };
}

/** PATCH /api/cart/:itemId — change the quantity of one cart line. */
export function validateUpdateCartItemPayload(body: unknown): UpdateCartItemPayload {
  const payload = (body ?? {}) as Record<string, unknown>;
  const quantity = asNumber(payload.quantity);
  if (
    quantity === undefined ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > MAX_QUANTITY_PER_ITEM
  ) {
    throw ApiError.badRequest("Validation failed", [
      `Quantity must be an integer between 1 and ${MAX_QUANTITY_PER_ITEM}.`
    ]);
  }
  return { quantity };
}

export interface CheckoutPayload {
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  /** Optional coupon code; validated against locked rows in the transaction. */
  couponCode: string | null;
}

const PHONE_PATTERN = /^[+]?[\d\s-]{7,15}$/;
const POSTAL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\s-]{3,9}$/;

/** POST /api/orders/checkout — delivery details. The order total is always
 * computed on the backend from locked product rows, never from the client. */
export function validateCheckoutPayload(body: unknown): CheckoutPayload {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  const requiredString = (
    field: string,
    label: string,
    min: number,
    max: number
  ): string | null => {
    const raw = payload[field];
    if (typeof raw !== "string" || raw.trim().length === 0) {
      errors.push(`${label} is required.`);
      return null;
    }
    const value = raw.trim();
    if (value.length < min || value.length > max) {
      errors.push(`${label} must be between ${min} and ${max} characters.`);
      return null;
    }
    return value;
  };

  const recipientName = requiredString("recipientName", "Recipient name", 2, 100);
  const phone = requiredString("phone", "Phone number", 7, 15);
  const addressLine1 = requiredString("addressLine1", "Address line 1", 5, 255);
  const addressLine2Raw = payload.addressLine2;
  const addressLine2 =
    typeof addressLine2Raw === "string" && addressLine2Raw.trim().length > 0
      ? addressLine2Raw.trim().slice(0, 255)
      : null;
  if (addressLine2 && addressLine2.length > 255) {
    errors.push("Address line 2 must be at most 255 characters.");
  }
  const city = requiredString("city", "City", 2, 100);
  const state = requiredString("state", "State", 2, 100);
  const postalCode = requiredString("postalCode", "Postal code", 4, 10);

  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.push("Phone number contains invalid characters.");
  }
  if (postalCode && !POSTAL_PATTERN.test(postalCode)) {
    errors.push("Postal code format is invalid.");
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return {
    recipientName: recipientName as string,
    phone: phone as string,
    addressLine1: addressLine1 as string,
    addressLine2,
    city: city as string,
    state: state as string,
    postalCode: postalCode as string,
    couponCode:
      typeof payload.couponCode === "string" && payload.couponCode.trim().length > 0
        ? payload.couponCode.trim().toUpperCase()
        : null
  };
}
