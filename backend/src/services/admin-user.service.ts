/** Admin user rules: listing with per-user stats and the deactivate/reactivate flow. */ 
import { ApiError } from "../utils/api-error";
import {
  findUserById,
  listUsers,
  setUserActive,
  toPublicUser
} from "../database/user.repository";
import { pool } from "../config/database";
import type { AdminUserListQuery, AdminUserSummary } from "../database/user.repository";

export function listCustomers(query: AdminUserListQuery) {
  return listUsers(query);
}

/** Admin detail view: user plus booking/order statistics. */
export async function getUserDetail(userId: number): Promise<{
  user: ReturnType<typeof toPublicUser>;
  stats: { bookingCount: number; orderCount: number; totalSpent: number };
}> {
  const row = await findUserById(userId);
  if (!row) {
    throw ApiError.notFound("User not found.");
  }
  const summary = await getSummaryForUser(userId);
  return { user: toPublicUser(row), stats: summary };
}

async function getSummaryForUser(
  userId: number
): Promise<{ bookingCount: number; orderCount: number; totalSpent: number }> {
  const result = await pool.query<{
    booking_count: string;
    order_count: string;
    total_spent: string | null;
  }>(
    `SELECT
       (SELECT count(*) FROM bookings WHERE user_id = $1) AS booking_count,
       (SELECT count(*) FROM orders WHERE user_id = $1) AS order_count,
       (SELECT COALESCE(SUM(total_amount), 0) FROM orders
         WHERE user_id = $1 AND status <> 'cancelled') AS total_spent`,
    [userId]
  );
  const row = result.rows[0];
  return {
    bookingCount: Number(row.booking_count),
    orderCount: Number(row.order_count),
    totalSpent: Number(row.total_spent ?? 0)
  };
}

/** Soft-deactivate/reactivate a customer. Admins and the acting admin
 * themselves cannot be deactivated (locks the admin out of the panel). */
export async function setUserActiveStatus(
  userId: number,
  isActive: boolean,
  actingUserId: number
): Promise<AdminUserSummary> {
  const row = await findUserById(userId);
  if (!row) {
    throw ApiError.notFound("User not found.");
  }
  if (row.role === "admin") {
    throw ApiError.conflict("Admin accounts cannot be deactivated.");
  }
  if (userId === actingUserId && !isActive) {
    throw ApiError.conflict("You cannot deactivate your own account.");
  }
  const updated = await setUserActive(userId, isActive);
  if (!updated) {
    throw ApiError.notFound("User not found.");
  }
  const stats = await getSummaryForUser(userId);
  return {
    id: Number(updated.id),
    name: updated.name,
    email: updated.email,
    phone: updated.phone,
    role: updated.role,
    isActive: updated.is_active,
    bookingCount: stats.bookingCount,
    orderCount: stats.orderCount,
    totalSpent: stats.totalSpent,
    createdAt: updated.created_at
  };
}
