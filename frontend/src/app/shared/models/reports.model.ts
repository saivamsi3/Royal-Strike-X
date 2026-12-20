/** Sales report domain models mirroring the Phase 11 backend API responses. */

export interface MonthlyRevenuePoint {
  /** YYYY-MM */
  month: string;
  revenue: number;
  orderCount: number;
}

export interface TopProduct {
  productId: number;
  productName: string;
  unitsSold: number;
  revenue: number;
}

export interface CouponPerformance {
  couponId: number;
  code: string;
  discountType: string;
  discountValue: number;
  usedCount: number;
  isActive: boolean;
  validUntil: string;
}

export interface AdminReports {
  monthlyRevenue: MonthlyRevenuePoint[];
  topProducts: TopProduct[];
  couponPerformance: CouponPerformance[];
  totals: {
    revenueAllTime: number;
    ordersAllTime: number;
    avgOrderValue: number;
    discountGivenAllTime: number;
  };
}
