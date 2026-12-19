/** Order SQL, incl. THE checkout transaction: lock products -> re-read prices -> validate stock -> consume coupon -> decrement stock -> snapshot items -> clear cart. */ 
import { pool } from "../config/database";
import { ApiError } from "../utils/api-error";
import type { CheckoutPayload } from "../validators/cart.validators";
import {
  checkCouponUsable,
  computeCouponDiscount,
  consumeCouponUse,
  findCouponForUpdate
} from "./coupon.repository";
import type { Coupon } from "./coupon.repository";

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: number;
  orderReference: string;
  userId: number;
  status: OrderStatus;
  totalAmount: number;
  discountAmount: number;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  createdAt: Date;
  items: OrderItem[];
}

export interface OrderListResult {
  items: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface OrderRow {
  id: string | number;
  order_reference: string;
  user_id: string | number;
  status: OrderStatus;
  total_amount: string;
  discount_amount: string;
  recipient_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  postal_code: string;
  created_at: Date;
}

interface OrderItemRow {
  id: string | number;
  product_id: string | number;
  product_name: string;
  unit_price: string;
  quantity: number;
}

function toOrder(row: OrderRow, items: OrderItemRow[]): Order {
  return {
    id: Number(row.id),
    orderReference: row.order_reference,
    userId: Number(row.user_id),
    status: row.status,
    totalAmount: Number(row.total_amount),
    discountAmount: Number(row.discount_amount ?? 0),
    recipientName: row.recipient_name,
    phone: row.phone,
    addressLine1: row.address_line1,
    addressLine2: row.address_line2,
    city: row.city,
    state: row.state,
    postalCode: row.postal_code,
    createdAt: row.created_at,
    items: items.map((item) => ({
      id: Number(item.id),
      productId: Number(item.product_id),
      productName: item.product_name,
      unitPrice: Number(item.unit_price),
      quantity: item.quantity
    }))
  };
}

/** Generates an order reference like RSXO-261115-A7K2 (unambiguous charset,
 * distinct from booking references). */
function generateReference(): string {
  const now = new Date();
  const datePart =
    String(now.getFullYear()).slice(2) +
    String(now.getMonth() + 1).padStart(2, "0") +
    String(now.getDate()).padStart(2, "0");
  const charset = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let random = "";
  for (let index = 0; index < 4; index++) {
    random += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return `RSXO-${datePart}-${random}`;
}

async function attachItems(orders: OrderRow[]): Promise<Order[]> {
  if (orders.length === 0) {
    return [];
  }
  const ids = orders.map((order) => Number(order.id));
  const result = await pool.query<OrderItemRow>(
    `SELECT id, order_id, product_id, product_name, unit_price, quantity
     FROM order_items
     WHERE order_id = ANY($1::bigint[])
     ORDER BY id ASC`,
    [ids]
  );
  const byOrder = new Map<number, OrderItemRow[]>();
  for (const row of result.rows) {
    const orderId = Number((row as unknown as { order_id: string | number }).order_id);
    const list = byOrder.get(orderId) ?? [];
    list.push(row);
    byOrder.set(orderId, list);
  }
  return orders.map((order) => toOrder(order, byOrder.get(Number(order.id)) ?? []));
}

const ORDER_SELECT = `
  SELECT o.id, o.order_reference, o.user_id, o.status, o.total_amount,
         o.discount_amount, o.recipient_name, o.phone, o.address_line1,
         o.address_line2, o.city, o.state, o.postal_code, o.created_at
  FROM orders o`;

/**
 * Creates a pending order from the user's cart in ONE transaction
 * (Phase 11: the order is confirmed only after the payment is verified):
 * 1. Lock every product row (SELECT ... FOR UPDATE).
 * 2. Re-validate active state and stock; re-read the price (server decides).
 * 3. Lock and validate the optional coupon; consume one use.
 * 4. Decrement stock.
 * 5. Insert the pending order + item snapshots (name/price frozen at
 *    purchase time, plus the discount snapshot).
 * 6. Clear the cart.
 * The client never supplies prices, totals or discounts.
 */
export async function createOrderFromCart(
  userId: number,
  payload: CheckoutPayload
): Promise<Order> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const cart = await client.query<{
      product_id: string | number;
      quantity: number;
    }>(
      "SELECT product_id, quantity FROM cart_items WHERE user_id = $1 ORDER BY id ASC FOR UPDATE",
      [userId]
    );
    if (cart.rowCount === 0) {
      throw ApiError.badRequest("Your cart is empty.");
    }

    // Lock and validate every product; totals come from these rows.
    const lines: Array<{ productId: number; name: string; price: number; quantity: number }> = [];
    let subtotal = 0;
    for (const cartRow of cart.rows) {
      const productResult = await client.query<{
        id: string | number;
        name: string;
        price: string;
        stock_quantity: number;
        is_active: boolean;
      }>(
        "SELECT id, name, price, stock_quantity, is_active FROM products WHERE id = $1 FOR UPDATE",
        [cartRow.product_id]
      );
      const product = productResult.rows[0];
      if (!product) {
        throw ApiError.conflict("A product in your cart no longer exists.");
      }
      if (!product.is_active) {
        throw ApiError.conflict(
          `"${product.name}" is no longer available. Please remove it from your cart.`
        );
      }
      if (product.stock_quantity < cartRow.quantity) {
        throw ApiError.conflict(
          `Only ${product.stock_quantity} unit(s) of "${product.name}" left in stock. Please update your cart.`
        );
      }
      const price = Number(product.price);
      lines.push({
        productId: Number(product.id),
        name: product.name,
        price,
        quantity: cartRow.quantity
      });
      subtotal += price * cartRow.quantity;
    }
    subtotal = Number(subtotal.toFixed(2));

    // Coupon (optional): the row is locked FOR UPDATE so parallel checkouts
    // cannot consume the same limited use twice. Invalid codes fail here and
    // abort the whole transaction.
    let coupon: Coupon | null = null;
    let discount = 0;
    if (payload.couponCode) {
      coupon = await findCouponForUpdate(client, payload.couponCode);
      if (!coupon) {
        throw ApiError.notFound(`Coupon code "${payload.couponCode}" not found.`);
      }
      const check = checkCouponUsable(coupon, subtotal);
      if (!check.ok) {
        throw ApiError.conflict(check.reason);
      }
      const consumed = await consumeCouponUse(client, coupon.id, coupon.usageLimit);
      if (!consumed) {
        throw ApiError.conflict("This coupon has reached its usage limit.");
      }
      discount = computeCouponDiscount(coupon, subtotal);
    }
    const total = Number((subtotal - discount).toFixed(2));

    // Decrement inventory.
    for (const line of lines) {
      await client.query(
        "UPDATE products SET stock_quantity = stock_quantity - $1, updated_at = now() WHERE id = $2",
        [line.quantity, line.productId]
      );
    }

    // Insert the order with a collision-safe reference.
    let orderReference = "";
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        orderReference = generateReference();
        const inserted = await client.query<{ id: string | number }>(
          `INSERT INTO orders
             (order_reference, user_id, status, total_amount, discount_amount,
              coupon_id, recipient_name, phone, address_line1, address_line2,
              city, state, postal_code)
           VALUES ($1, $2, 'pending', $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
           RETURNING id`,
          [
            orderReference,
            userId,
            total,
            discount,
            coupon?.id ?? null,
            payload.recipientName,
            payload.phone,
            payload.addressLine1,
            payload.addressLine2,
            payload.city,
            payload.state,
            payload.postalCode
          ]
        );
        const orderId = Number(inserted.rows[0].id);
        const itemValues: unknown[] = [];
        const placeholders = lines
          .map((line, index) => {
            itemValues.push(
              orderId,
              line.productId,
              line.name,
              line.price,
              line.quantity
            );
            const base = index * 5;
            return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`;
          })
          .join(", ");
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
           VALUES ${placeholders}`,
          itemValues
        );
        // Empty the cart inside the same transaction.
        await client.query("DELETE FROM cart_items WHERE user_id = $1", [userId]);
        await client.query("COMMIT");

        const saved = await pool.query<OrderRow>(`${ORDER_SELECT} WHERE o.id = $1`, [orderId]);
        const withItems = await attachItems(saved.rows);
        return withItems[0];
      } catch (error) {
        // Unique violation on order_reference → retry with a new reference.
        if (error instanceof Error && "code" in error && (error as { code?: string }).code === "23505") {
          continue;
        }
        throw error;
      }
    }
    throw ApiError.conflict("Could not generate a unique order reference. Try again.");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function listMyOrders(userId: number, page: number, limit: number): Promise<OrderListResult> {
  const countResult = await pool.query<{ count: string }>(
    "SELECT count(*) FROM orders WHERE user_id = $1",
    [userId]
  );
  const total = Number(countResult.rows[0].count);
  const offset = (page - 1) * limit;
  const result = await pool.query<OrderRow>(
    `${ORDER_SELECT} WHERE o.user_id = $1 ORDER BY o.created_at DESC, o.id DESC LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );
  const items = await attachItems(result.rows);
  return { items, total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function getOrderById(id: number): Promise<Order> {
  const result = await pool.query<OrderRow>(`${ORDER_SELECT} WHERE o.id = $1`, [id]);
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Order not found.");
  }
  const withItems = await attachItems([row]);
  return withItems[0];
}

export interface AdminOrderListQuery {
  status?: OrderStatus;
  page: number;
  limit: number;
}

export async function listAllOrders(query: AdminOrderListQuery): Promise<OrderListResult> {
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (query.status) {
    params.push(query.status);
    conditions.push(`o.status = $${params.length}`);
  }
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const countResult = await pool.query<{ count: string }>(
    `SELECT count(*) FROM orders o ${whereClause}`,
    params
  );
  const total = Number(countResult.rows[0].count);
  const offset = (query.page - 1) * query.limit;
  params.push(query.limit, offset);
  const result = await pool.query<OrderRow>(
    `${ORDER_SELECT} ${whereClause} ORDER BY o.created_at DESC, o.id DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  const items = await attachItems(result.rows);
  return {
    items,
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit))
  };
}

/** Admin status update. Only confirmed orders can be cancelled (restock);
 * delivered and cancelled are terminal states. */
export async function updateOrderStatus(
  orderId: number,
  nextStatus: OrderStatus
): Promise<Order> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const current = await client.query<{ id: string | number; status: OrderStatus }>(
      "SELECT id, status FROM orders WHERE id = $1 FOR UPDATE",
      [orderId]
    );
    const order = current.rows[0];
    if (!order) {
      throw ApiError.notFound("Order not found.");
    }
    if (order.status === "delivered" || order.status === "cancelled") {
      throw ApiError.conflict(`This order is already ${order.status} and cannot be changed.`);
    }
    if (
      nextStatus === "shipped" &&
      order.status !== "confirmed"
    ) {
      // A pending (un-paid) order must be paid (confirmed) before it can ship.
      throw ApiError.conflict(
        "This order has not been paid yet. Only paid orders can be shipped."
      );
    }
    if (nextStatus === "delivered" && order.status !== "shipped") {
      // Delivered can only follow shipped (confirmed -> shipped -> delivered).
      throw ApiError.conflict("Only shipped orders can be marked delivered.");
    }
    if (nextStatus === "cancelled") {
      // Restock every item (price snapshots stay untouched).
      const items = await client.query<{ product_id: string | number; quantity: number }>(
        "SELECT product_id, quantity FROM order_items WHERE order_id = $1 FOR UPDATE",
        [orderId]
      );
      for (const item of items.rows) {
        await client.query(
          "UPDATE products SET stock_quantity = stock_quantity + $1, updated_at = now() WHERE id = $2",
          [item.quantity, item.product_id]
        );
      }
    }
    await client.query("UPDATE orders SET status = $1, updated_at = now() WHERE id = $2", [
      nextStatus,
      orderId
    ]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
  return getOrderById(orderId);
}

/** Customer cancellation: own order, only while still confirmed (restock and
 * transition rules are enforced by updateOrderStatus). */
export async function cancelMyOrder(userId: number, orderId: number): Promise<Order> {
  const existing = await pool.query<{ user_id: string | number }>(
    "SELECT user_id FROM orders WHERE id = $1",
    [orderId]
  );
  const row = existing.rows[0];
  if (!row) {
    throw ApiError.notFound("Order not found.");
  }
  if (Number(row.user_id) !== userId) {
    throw ApiError.forbidden("You can only cancel your own orders.");
  }
  return updateOrderStatus(orderId, "cancelled");
}
