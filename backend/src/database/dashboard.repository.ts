/** Dashboard SQL: all the aggregate queries behind /admin (counts, revenue trend, top turfs, low stock). */ 
import { pool } from "../config/database";

/**
 * Read-only metrics for the admin dashboard. Everything is computed with SQL
 * aggregates; no business rules live here, so no transactions are needed.
 */

export interface DashboardCounts {
  customers: number;
  turfs: number;
  products: number;
  bookings: { confirmed: number; cancelled: number; completed: number };
  orders: { confirmed: number; shipped: number; delivered: number; cancelled: number };
  /** Revenue from orders that were not cancelled. */
  revenue: number;
}

export interface RevenuePoint {
  /** Calendar day as YYYY-MM-DD (local server timezone). */
  date: string;
  revenue: number;
  orderCount: number;
}

export interface TopTurf {
  id: number;
  name: string;
  city: string;
  bookingCount: number;
}

export interface LowStockProduct {
  id: number;
  name: string;
  slug: string;
  stockQuantity: number;
}

export interface RecentBooking {
  id: number;
  bookingReference: string;
  status: string;
  totalPrice: number;
  userName: string;
  turfName: string;
  slotDate: string;
  startTime: string;
  endTime: string;
  createdAt: Date;
}

export interface RecentOrder {
  id: number;
  orderReference: string;
  status: string;
  totalAmount: number;
  userName: string;
  itemCount: number;
  createdAt: Date;
}

export interface AdminDashboard {
  counts: DashboardCounts;
  revenueTrend: RevenuePoint[];
  topTurfs: TopTurf[];
  lowStock: LowStockProduct[];
  recentBookings: RecentBooking[];
  recentOrders: RecentOrder[];
}

export async function getDashboardMetrics(): Promise<AdminDashboard> {
  const [
    customerCount,
    turfCount,
    productCount,
    bookingStatusRows,
    orderStatusRows,
    revenueRows,
    trendRows,
    topTurfsRows,
    lowStockRows,
    recentBookingRows,
    recentOrderRows
  ] = await Promise.all([
    pool.query<{ count: string }>(
      "SELECT count(*) FROM users WHERE role = 'customer'"
    ),
    pool.query<{ count: string }>(
      "SELECT count(*) FROM turfs WHERE is_active = TRUE"
    ),
    pool.query<{ count: string }>(
      "SELECT count(*) FROM products WHERE is_active = TRUE"
    ),
    pool.query<{ status: string; count: string }>(
      "SELECT status, count(*) FROM bookings GROUP BY status"
    ),
    pool.query<{ status: string; count: string }>(
      "SELECT status, count(*) FROM orders GROUP BY status"
    ),
    pool.query<{ total: string | null }>(
      "SELECT COALESCE(SUM(total_amount), 0) AS total FROM orders WHERE status <> 'cancelled'"
    ),
    pool.query<{ day: Date; total: string; order_count: string }>(
      `SELECT date_trunc('day', created_at)::date AS day,
              COALESCE(SUM(total_amount), 0) AS total,
              count(*) AS order_count
       FROM orders
       WHERE status <> 'cancelled'
         AND created_at >= date_trunc('day', now()) - interval '6 days'
       GROUP BY day
       ORDER BY day ASC`
    ),
    pool.query<{
      id: string | number;
      name: string;
      city: string;
      booking_count: string;
    }>(
      `SELECT t.id, t.name, t.city, count(b.id) AS booking_count
       FROM turfs t
       LEFT JOIN bookings b ON b.turf_id = t.id AND b.status = 'confirmed'
       WHERE t.is_active = TRUE
       GROUP BY t.id, t.name, t.city
       ORDER BY booking_count DESC, t.name ASC
       LIMIT 3`
    ),
    pool.query<{
      id: string | number;
      name: string;
      slug: string;
      stock_quantity: number;
    }>(
      `SELECT id, name, slug, stock_quantity
       FROM products
       WHERE is_active = TRUE AND stock_quantity <= 5
       ORDER BY stock_quantity ASC, name ASC
       LIMIT 5`
    ),
    pool.query<{
      id: string | number;
      booking_reference: string;
      status: string;
      total_price: string;
      user_name: string;
      turf_name: string;
      slot_date: Date;
      start_time: string;
      end_time: string;
      created_at: Date;
    }>(
      `SELECT b.id, b.booking_reference, b.status, b.total_price,
              u.name AS user_name, t.name AS turf_name,
              s.slot_date, s.start_time, s.end_time, b.created_at
       FROM bookings b
       JOIN users u ON u.id = b.user_id
       JOIN turfs t ON t.id = b.turf_id
       JOIN turf_slots s ON s.id = b.slot_id
       ORDER BY b.created_at DESC, b.id DESC
       LIMIT 5`
    ),
    pool.query<{
      id: string | number;
      order_reference: string;
      status: string;
      total_amount: string;
      user_name: string;
      item_count: string;
      created_at: Date;
    }>(
      `SELECT o.id, o.order_reference, o.status, o.total_amount,
              u.name AS user_name,
              (SELECT count(*) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
              o.created_at
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC, o.id DESC
       LIMIT 5`
    )
  ]);

  const bookingsByStatus: DashboardCounts["bookings"] = {
    confirmed: 0,
    cancelled: 0,
    completed: 0
  };
  for (const row of bookingStatusRows.rows) {
    if (row.status === "confirmed") bookingsByStatus.confirmed = Number(row.count);
    if (row.status === "cancelled") bookingsByStatus.cancelled = Number(row.count);
    if (row.status === "completed") bookingsByStatus.completed = Number(row.count);
  }

  const ordersByStatus: DashboardCounts["orders"] = {
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0
  };
  for (const row of orderStatusRows.rows) {
    if (row.status === "confirmed") ordersByStatus.confirmed = Number(row.count);
    if (row.status === "shipped") ordersByStatus.shipped = Number(row.count);
    if (row.status === "delivered") ordersByStatus.delivered = Number(row.count);
    if (row.status === "cancelled") ordersByStatus.cancelled = Number(row.count);
  }

  const trendByDay = new Map<string, RevenuePoint>();
  for (const row of trendRows.rows) {
    // date is a pg DATE (UTC midnight); format it with calendar components.
    const day = new Date(row.day);
    const key = `${day.getUTCFullYear()}-${String(day.getUTCMonth() + 1).padStart(2, "0")}-${String(day.getUTCDate()).padStart(2, "0")}`;
    trendByDay.set(key, {
      date: key,
      revenue: Number(row.total),
      orderCount: Number(row.order_count)
    });
  }
  // Fill the full 7-day window (including days with zero revenue).
  const revenueTrend: RevenuePoint[] = [];
  const today = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const day = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - offset
    );
    const key = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, "0")}-${String(day.getDate()).padStart(2, "0")}`;
    revenueTrend.push(
      trendByDay.get(key) ?? { date: key, revenue: 0, orderCount: 0 }
    );
  }

  return {
    counts: {
      customers: Number(customerCount.rows[0].count),
      turfs: Number(turfCount.rows[0].count),
      products: Number(productCount.rows[0].count),
      bookings: bookingsByStatus,
      orders: ordersByStatus,
      revenue: Number(revenueRows.rows[0].total ?? 0)
    },
    revenueTrend,
    topTurfs: topTurfsRows.rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      city: row.city,
      bookingCount: Number(row.booking_count)
    })),
    lowStock: lowStockRows.rows.map((row) => ({
      id: Number(row.id),
      name: row.name,
      slug: row.slug,
      stockQuantity: row.stock_quantity
    })),
    recentBookings: recentBookingRows.rows.map((row) => {
      // node-pg parses DATE columns as local-midnight Dates, so local getters
      // recover the stored calendar day (getUTC* would shift it back a day in
      // positive UTC offsets such as IST).
      const slotDate = new Date(row.slot_date);
      const slotDateStr = `${slotDate.getFullYear()}-${String(slotDate.getMonth() + 1).padStart(2, "0")}-${String(slotDate.getDate()).padStart(2, "0")}`;
      return {
        id: Number(row.id),
        bookingReference: row.booking_reference,
        status: row.status,
        totalPrice: Number(row.total_price),
        userName: row.user_name,
        turfName: row.turf_name,
        slotDate: slotDateStr,
        startTime: row.start_time.slice(0, 5),
        endTime: row.end_time.slice(0, 5),
        createdAt: row.created_at
      };
    }),
    recentOrders: recentOrderRows.rows.map((row) => ({
      id: Number(row.id),
      orderReference: row.order_reference,
      status: row.status,
      totalAmount: Number(row.total_amount),
      userName: row.user_name,
      itemCount: Number(row.item_count),
      createdAt: row.created_at
    }))
  };
}

/**
 * Sales analytics (Phase 11): monthly revenue, top products, coupon usage.
 * All read-only SQL aggregates; cancelled orders are excluded from revenue.
 */

export interface MonthlyRevenuePoint {
  /** YYYY-MM. */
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
  /** Totals for the report header. */
  totals: {
    revenueAllTime: number;
    ordersAllTime: number;
    avgOrderValue: number;
    discountGivenAllTime: number;
  };
}

export async function getAdminReports(): Promise<AdminReports> {
  // Monthly revenue for the last 6 months, zero-filled.
  const monthlyRows = await pool.query<{ month: string; total: string; order_count: string }>(
    `SELECT to_char(date_trunc('month', o.created_at), 'YYYY-MM') AS month,
            COALESCE(SUM(o.total_amount), 0) AS total, count(*) AS order_count
     FROM orders o
     WHERE o.status <> 'cancelled'
       AND o.created_at >= date_trunc('month', now()) - interval '5 months'
     GROUP BY 1`
  );
  const monthlyMap = new Map(monthlyRows.rows.map((row) => [row.month, row]));

  const monthlyRevenue: MonthlyRevenuePoint[] = [];
  const now = new Date();
  for (let offset = 5; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    const row = monthlyMap.get(key);
    monthlyRevenue.push({
      month: key,
      revenue: row ? Number(row.total) : 0,
      orderCount: row ? Number(row.order_count) : 0
    });
  }

  const topProductsRows = await pool.query<{
    product_id: string | number;
    product_name: string;
    units_sold: string;
    revenue: string;
  }>(
    `SELECT oi.product_id, oi.product_name,
            SUM(oi.quantity) AS units_sold,
            SUM(oi.unit_price * oi.quantity) AS revenue
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     WHERE o.status <> 'cancelled'
     GROUP BY oi.product_id, oi.product_name
     ORDER BY revenue DESC
     LIMIT 5`
  );

  const couponRows = await pool.query<{
    id: string | number;
    code: string;
    discount_type: string;
    discount_value: string;
    used_count: string | number;
    is_active: boolean;
    valid_until: Date;
  }>(
    `SELECT id, code, discount_type, discount_value, used_count, is_active, valid_until
     FROM coupons
     ORDER BY used_count DESC, created_at DESC
     LIMIT 10`
  );

  const totalsRow = await pool.query<{
    revenue: string;
    orders: string;
    discount: string;
  }>(
    `SELECT COALESCE(SUM(total_amount), 0) AS revenue,
            count(*) AS orders,
            COALESCE(SUM(discount_amount), 0) AS discount
     FROM orders WHERE status <> 'cancelled'`
  );

  const revenue = Number(totalsRow.rows[0].revenue);
  const orderCount = Number(totalsRow.rows[0].orders);

  return {
    monthlyRevenue,
    topProducts: topProductsRows.rows.map((row) => ({
      productId: Number(row.product_id),
      productName: row.product_name,
      unitsSold: Number(row.units_sold),
      revenue: Number(row.revenue)
    })),
    couponPerformance: couponRows.rows.map((row) => ({
      couponId: Number(row.id),
      code: row.code,
      discountType: row.discount_type,
      discountValue: Number(row.discount_value),
      usedCount: Number(row.used_count),
      isActive: row.is_active,
      validUntil: row.valid_until.toISOString()
    })),
    totals: {
      revenueAllTime: revenue,
      ordersAllTime: orderCount,
      avgOrderValue: orderCount === 0 ? 0 : Math.round((revenue / orderCount) * 100) / 100,
      discountGivenAllTime: Number(totalsRow.rows[0].discount)
    }
  };
}
