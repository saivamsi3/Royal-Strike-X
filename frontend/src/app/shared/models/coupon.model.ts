/** Coupon domain models mirroring the Phase 11 backend API responses. */

export type CouponDiscountType = 'percent' | 'fixed';

export interface Coupon {
  id: number;
  code: string;
  description: string | null;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount: number | null;
  validFrom: string;
  validUntil: string;
  usageLimit: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CouponListResult {
  items: Coupon[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

/** Admin create/update body. */
export interface CouponPayload {
  code: string;
  description?: string | null;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number | null;
  validFrom?: string | null;
  validUntil: string;
  usageLimit?: number | null;
  isActive?: boolean;
}

/** POST /api/coupons/validate response — a discount preview for the cart. */
export interface CouponPreview {
  coupon: Coupon;
  subtotal: number;
  discount: number;
  total: number;
}
