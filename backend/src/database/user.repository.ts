/** User SQL. NOTE: toPublicUser() strips password_hash so it never reaches a response. */ 
import { pool } from "../config/database";

export type UserRole = "customer" | "admin";

/** Public shape of a user — never includes the password hash. */
export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Raw database row — includes the password hash, stays inside the backend. */
export interface UserRow {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export function toPublicUser(row: UserRow): User {
  return {
    // pg returns BIGINT columns as strings; convert for the JSON API.
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    isActive: row.is_active,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const result = await pool.query<UserRow>(
    `SELECT id, name, email, password_hash, phone, role, is_active, created_at, updated_at
     FROM users
     WHERE lower(email) = lower($1)
     LIMIT 1`,
    [email]
  );
  return result.rows[0] ?? null;
}

export async function findUserById(id: number): Promise<UserRow | null> {
  const result = await pool.query<UserRow>(
    `SELECT id, name, email, password_hash, phone, role, is_active, created_at, updated_at
     FROM users
     WHERE id = $1
     LIMIT 1`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function insertUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  role?: UserRole;
}): Promise<UserRow> {
  const result = await pool.query<UserRow>(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, password_hash, phone, role, is_active, created_at, updated_at`,
    [input.name, input.email, input.passwordHash, input.role ?? "customer"]
  );
  return result.rows[0];
}

/** Updates the signed-in user's profile fields (name and phone). */
export async function updateProfile(
  userId: number,
  input: { name: string; phone: string | null }
): Promise<UserRow> {
  const result = await pool.query<UserRow>(
    `UPDATE users
     SET name = $1, phone = $2, updated_at = now()
     WHERE id = $3
     RETURNING id, name, email, password_hash, phone, role, is_active, created_at, updated_at`,
    [input.name, input.phone, userId]
  );
  return result.rows[0];
}

/** Stores a new bcrypt password hash. */
export async function updatePasswordHash(userId: number, passwordHash: string): Promise<void> {
  await pool.query("UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2", [
    passwordHash,
    userId
  ]);
}

/** Soft-deactivates or re-activates a user (admin customer management). */
export async function setUserActive(userId: number, isActive: boolean): Promise<UserRow | null> {
  const result = await pool.query<UserRow>(
    `UPDATE users
     SET is_active = $1, updated_at = now()
     WHERE id = $2
     RETURNING id, name, email, password_hash, phone, role, is_active, created_at, updated_at`,
    [isActive, userId]
  );
  return result.rows[0] ?? null;
}

export interface AdminUserListQuery {
  search?: string;
  role?: UserRole;
  page: number;
  limit: number;
}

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
  createdAt: Date;
}

/** Admin user list with per-user booking/order statistics. */
export async function listUsers(query: AdminUserListQuery): Promise<{
  items: AdminUserSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.search) {
    params.push(`%${query.search}%`);
    conditions.push(`(u.name ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
  }
  if (query.role) {
    params.push(query.role);
    conditions.push(`u.role = $${params.length}`);
  }
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countResult = await pool.query<{ count: string }>(
    `SELECT count(*) FROM users u ${whereClause}`,
    params
  );
  const total = Number(countResult.rows[0].count);

  const offset = (query.page - 1) * query.limit;
  params.push(query.limit, offset);
  const result = await pool.query<{
    id: string | number;
    name: string;
    email: string;
    phone: string | null;
    role: UserRole;
    is_active: boolean;
    booking_count: string;
    order_count: string;
    total_spent: string | null;
    created_at: Date;
  }>(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.is_active, u.created_at,
            (SELECT count(*) FROM bookings b WHERE b.user_id = u.id) AS booking_count,
            (SELECT count(*) FROM orders o WHERE o.user_id = u.id) AS order_count,
            (SELECT COALESCE(SUM(o.total_amount), 0) FROM orders o
              WHERE o.user_id = u.id AND o.status <> 'cancelled') AS total_spent
     FROM users u
     ${whereClause}
     ORDER BY u.created_at DESC, u.id DESC
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  const items = result.rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    isActive: row.is_active,
    bookingCount: Number(row.booking_count),
    orderCount: Number(row.order_count),
    totalSpent: Number(row.total_spent ?? 0),
    createdAt: row.created_at
  }));

  return {
    items,
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit))
  };
}
