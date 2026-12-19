/** Cart SQL: one row per user+product, stock-aware quantity changes. */ 
import { pool } from "../config/database";
import { ApiError } from "../utils/api-error";

export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  product: {
    name: string;
    slug: string;
    price: number;
    stockQuantity: number;
    isActive: boolean;
    primaryImageUrl: string | null;
  };
  /** Line total at the current server-side price (informational; checkout
   * recomputes everything inside the transaction). */
  lineTotal: number;
}

export interface CartView {
  items: CartItem[];
  /** Sum of line totals; null when any line is not purchasable so the UI
   * can disable checkout until the problem is fixed. */
  subtotal: number | null;
  itemCount: number;
}

interface CartRow {
  id: string | number;
  product_id: string | number;
  quantity: number;
  name: string;
  slug: string;
  price: string;
  stock_quantity: number;
  is_active: boolean;
  primary_image_url: string | null;
}

function toCartItem(row: CartRow): CartItem {
  const price = Number(row.price);
  return {
    id: Number(row.id),
    productId: Number(row.product_id),
    quantity: row.quantity,
    product: {
      name: row.name,
      slug: row.slug,
      price,
      stockQuantity: row.stock_quantity,
      isActive: row.is_active,
      primaryImageUrl: row.primary_image_url
    },
    lineTotal: Number((price * row.quantity).toFixed(2))
  };
}

const CART_SELECT = `
  SELECT ci.id, ci.product_id, ci.quantity,
         p.name, p.slug, p.price, p.stock_quantity, p.is_active,
         primary_image.url AS primary_image_url
  FROM cart_items ci
  JOIN products p ON p.id = ci.product_id
  LEFT JOIN LATERAL (
    SELECT url FROM product_images pi
    WHERE pi.product_id = p.id
    ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
    LIMIT 1
  ) AS primary_image ON TRUE`;

/** The user's cart with server-computed line totals. Inactive or
 * out-of-stock lines stay visible (flagged) so the customer can fix them;
 * the subtotal becomes null and checkout is blocked. */
export async function getCart(userId: number): Promise<CartView> {
  const result = await pool.query<CartRow>(
    `${CART_SELECT} WHERE ci.user_id = $1 ORDER BY ci.created_at ASC, ci.id ASC`,
    [userId]
  );
  const items = result.rows.map(toCartItem);
  const allPurchasable = items.every(
    (item) => item.product.isActive && item.product.stockQuantity >= item.quantity
  );
  const subtotal = allPurchasable
    ? Number(items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2))
    : null;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return { items, subtotal, itemCount };
}

/** Adds a product (or adds to an existing line). Validates active + stock. */
export async function addItem(
  userId: number,
  productId: number,
  quantity: number
): Promise<CartView> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Lock the product row so stock checks are race-safe.
    const product = await client.query<{ id: string | number; is_active: boolean; stock_quantity: number }>(
      "SELECT id, is_active, stock_quantity FROM products WHERE id = $1 FOR UPDATE",
      [productId]
    );
    const row = product.rows[0];
    if (!row) {
      throw ApiError.notFound("Product not found.");
    }
    if (!row.is_active) {
      throw ApiError.conflict("This product is no longer available.");
    }

    const existing = await client.query<{ id: string | number; quantity: number }>(
      "SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2 FOR UPDATE",
      [userId, productId]
    );
    const currentQuantity = existing.rows[0]?.quantity ?? 0;
    const newQuantity = currentQuantity + quantity;
    if (newQuantity > row.stock_quantity) {
      throw ApiError.badRequest("Validation failed", [
        `Only ${row.stock_quantity} unit(s) in stock (you already have ${currentQuantity} in the cart).`
      ]);
    }

    if (existing.rows[0]) {
      await client.query(
        "UPDATE cart_items SET quantity = $1, updated_at = now() WHERE id = $2",
        [newQuantity, existing.rows[0].id]
      );
    } else {
      await client.query(
        "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)",
        [userId, productId, quantity]
      );
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
  return getCart(userId);
}

/** Updates one line's quantity; the line must belong to the user. */
export async function updateItem(
  userId: number,
  itemId: number,
  quantity: number
): Promise<CartView> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const item = await client.query<{ id: string | number; product_id: string | number }>(
      "SELECT id, product_id FROM cart_items WHERE id = $1 AND user_id = $2 FOR UPDATE",
      [itemId, userId]
    );
    if (item.rowCount === 0) {
      throw ApiError.notFound("Cart item not found.");
    }
    const product = await client.query<{ stock_quantity: number; is_active: boolean }>(
      "SELECT stock_quantity, is_active FROM products WHERE id = $1 FOR UPDATE",
      [item.rows[0].product_id]
    );
    const stock = product.rows[0];
    if (!stock.is_active) {
      throw ApiError.conflict("This product is no longer available; remove it from the cart.");
    }
    if (quantity > stock.stock_quantity) {
      throw ApiError.badRequest("Validation failed", [
        `Only ${stock.stock_quantity} unit(s) in stock.`
      ]);
    }
    await client.query("UPDATE cart_items SET quantity = $1, updated_at = now() WHERE id = $2", [
      quantity,
      itemId
    ]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
  return getCart(userId);
}

/** Removes one cart line owned by the user. */
export async function removeItem(userId: number, itemId: number): Promise<CartView> {
  const result = await pool.query(
    "DELETE FROM cart_items WHERE id = $1 AND user_id = $2",
    [itemId, userId]
  );
  if (result.rowCount === 0) {
    throw ApiError.notFound("Cart item not found.");
  }
  return getCart(userId);
}

/** Empties the cart (also used internally after checkout). */
export async function clearCart(userId: number): Promise<void> {
  await pool.query("DELETE FROM cart_items WHERE user_id = $1", [userId]);
}
