/** Admin dashboard models mirroring GET /api/admin/dashboard (Phase 10). */
import { UserRole } from './user.model';

export type { UserRole };

export interface DashboardCounts {
  customers: number;
  turfs: number;
  products: number;
  bookings: { confirmed: number; cancelled: number; completed: number };
  orders: {
    confirmed: number;
    shipped: number;
    delivered: number;
    cancelled: number;
  };
  /** Revenue from orders that were not cancelled. */
  revenue: number;
}

export interface RevenuePoint {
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
  createdAt: string;
}

export interface RecentOrder {
  id: number;
  orderReference: string;
  status: string;
  totalAmount: number;
  userName: string;
  itemCount: number;
  createdAt: string;
}

export interface AdminDashboard {
  counts: DashboardCounts;
  revenueTrend: RevenuePoint[];
  topTurfs: TopTurf[];
  lowStock: LowStockProduct[];
  recentBookings: RecentBooking[];
  recentOrders: RecentOrder[];
}

/** Admin user summary from GET /api/admin/users. */
export interface AdminUserSummary {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  bookingCount: number;
  orderCount: number;
  totalSpent: number;
  createdAt: string;
}

export interface AdminUserListResult {
  items: AdminUserSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
