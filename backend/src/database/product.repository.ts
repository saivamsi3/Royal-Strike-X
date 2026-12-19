/** Product SQL: filtered listing, slug detail, admin CRUD with stable slug generation. */ 
import { pool } from "../config/database";
import { ApiError } from "../utils/api-error";
import type { ProductListQuery, ValidatedProduct } from "../validators/product.validators";

export interface ProductImage {
  id: number;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  price: number;
  stockQuantity: number;
  isActive: boolean;
  primaryImageUrl: string | null;
  averageRating: number | null;
  reviewCount: number;
  createdAt: Date;
}

export interface ProductDetail extends Product {
  images: ProductImage[];
}

export interface ProductListResult {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface ProductRow {
  id: string | number;
  category_id: string | number;
  category_name: string;
  category_slug: string;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  price: string;
  stock_quantity: number;
  is_active: boolean;
  created_at: Date;
  primary_image_url: string | null;
  avg_rating?: string | null;
  review_count?: string;
}

function toProduct(row: ProductRow): Product {
  return {
    id: Number(row.id),
    categoryId: Number(row.category_id),
    categoryName: row.category_name,
    categorySlug: row.category_slug,
    name: row.name,
    slug: row.slug,
    description: row.description,
    brand: row.brand,
    // pg returns NUMERIC as a string; convert for the JSON API.
    price: Number(row.price),
    stockQuantity: row.stock_quantity,
    isActive: row.is_active,
    primaryImageUrl: row.primary_image_url,
    averageRating: row.avg_rating ? Number(row.avg_rating) : null,
    reviewCount: Number(row.review_count ?? 0),
    createdAt: row.created_at
  };
}

/** Builds the shared WHERE clause for list queries with parameterized values. */
function buildConditions(query: ProductListQuery): { conditions: string[]; params: unknown[] } {
  const conditions: string[] = [];
  const params: unknown[] = [];

  if (query.search) {
    params.push(`%${query.search}%`);
    const index = params.length;
    conditions.push(`(p.name ILIKE $${index} OR p.brand ILIKE $${index} OR p.description ILIKE $${index})`);
  }
  if (query.category) {
    params.push(query.category);
    conditions.push(`c.slug = $${params.length}`);
  }
  if (query.brand) {
    params.push(query.brand);
    conditions.push(`p.brand ILIKE $${params.length}`);
  }
  if (query.minPrice !== undefined) {
    params.push(query.minPrice);
    conditions.push(`p.price >= $${params.length}`);
  }
  if (query.maxPrice !== undefined) {
    params.push(query.maxPrice);
    conditions.push(`p.price <= $${params.length}`);
  }
  if (query.inStock) {
    conditions.push("p.stock_quantity > 0");
  }
  if (!query.includeInactive) {
    conditions.push("p.is_active = TRUE");
  }
  return { conditions, params };
}

const SORT_CLAUSES: Record<ProductListQuery["sort"], string> = {
  newest: "p.created_at DESC, p.id DESC",
  price_asc: "p.price ASC, p.id ASC",
  price_desc: "p.price DESC, p.id DESC",
  name: "p.name ASC, p.id ASC"
};

const PRODUCT_SELECT = `
  SELECT p.id, p.category_id, c.name AS category_name, c.slug AS category_slug,
         p.name, p.slug, p.description, p.brand, p.price, p.stock_quantity,
         p.is_active, p.created_at,
         primary_image.url AS primary_image_url,
         review_stats.avg_rating, review_stats.review_count
  FROM products p
  JOIN categories c ON c.id = p.category_id
  LEFT JOIN LATERAL (
    SELECT url FROM product_images pi
    WHERE pi.product_id = p.id
    ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
    LIMIT 1
  ) AS primary_image ON TRUE
  LEFT JOIN LATERAL (
    SELECT round(avg(r.rating)::numeric, 1) AS avg_rating, count(*) AS review_count
    FROM reviews r WHERE r.product_id = p.id
  ) AS review_stats ON TRUE`;

export async function listProducts(query: ProductListQuery): Promise<ProductListResult> {
  const { conditions, params } = buildConditions(query);
  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  const countResult = await pool.query<{ count: string }>(
    `SELECT count(*)
     FROM products p
     JOIN categories c ON c.id = p.category_id
     ${whereClause}`,
    params
  );
  const total = Number(countResult.rows[0].count);

  const offset = (query.page - 1) * query.limit;
  params.push(query.limit, offset);
  const result = await pool.query<ProductRow>(
    `${PRODUCT_SELECT}
     ${whereClause}
     ORDER BY ${SORT_CLAUSES[query.sort]}
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  return {
    items: result.rows.map(toProduct),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit))
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDetail> {
  // Public detail only exposes active products.
  const product = await selectOne(`WHERE p.slug = $1 AND p.is_active = TRUE`, [slug]);
  if (!product) {
    throw ApiError.notFound("Product not found.");
  }
  return attachImages(product);
}

export async function getProductById(id: number): Promise<ProductDetail> {
  const product = await selectOne(`WHERE p.id = $1`, [id]);
  if (!product) {
    throw ApiError.notFound("Product not found.");
  }
  return attachImages(product);
}

async function selectOne(where: string, params: unknown[]): Promise<Product | null> {
  const result = await pool.query<ProductRow>(
    `${PRODUCT_SELECT} ${where} LIMIT 1`,
    params
  );
  const row = result.rows[0];
  return row ? toProduct(row) : null;
}

async function attachImages(product: Product): Promise<ProductDetail> {
  const result = await pool.query<{
    id: string | number;
    url: string;
    alt_text: string | null;
    is_primary: boolean;
    sort_order: number;
  }>(
    `SELECT id, url, alt_text, is_primary, sort_order
     FROM product_images
     WHERE product_id = $1
     ORDER BY is_primary DESC, sort_order ASC, id ASC`,
    [product.id]
  );
  return {
    ...product,
    images: result.rows.map((row) => ({
      id: Number(row.id),
      url: row.url,
      altText: row.alt_text,
      isPrimary: row.is_primary,
      sortOrder: row.sort_order
    }))
  };
}

/** Public category list with active product counts. */
export async function listCategories(): Promise<
  Array<{ id: number; name: string; slug: string; description: string | null; productCount: number }>
> {
  const result = await pool.query<{
    id: string | number;
    name: string;
    slug: string;
    description: string | null;
    product_count: string;
  }>(
    `SELECT c.id, c.name, c.slug, c.description,
            count(p.id) FILTER (WHERE p.is_active) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id
     ORDER BY c.name ASC`
  );
  return result.rows.map((row) => ({
    id: Number(row.id),
    name: row.name,
    slug: row.slug,
    description: row.description,
    productCount: Number(row.product_count)
  }));
}

/** Generates a URL-safe slug and guarantees uniqueness with a numeric suffix. */
export async function uniqueSlug(name: string): Promise<string> {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160) || "product";
  let candidate = base;
  for (let attempt = 0; attempt < 20; attempt++) {
    const existing = await pool.query(
      "SELECT 1 FROM products WHERE slug = $1 LIMIT 1",
      [candidate]
    );
    if (existing.rowCount === 0) {
      return candidate;
    }
    candidate = `${base}-${attempt + 2}`;
  }
  throw ApiError.conflict("Could not generate a unique product slug.");
}

/** True when the category id exists (used by product create validation). */
export async function categoryExists(categoryId: number): Promise<boolean> {
  const result = await pool.query("SELECT 1 FROM categories WHERE id = $1 LIMIT 1", [categoryId]);
  return (result.rowCount ?? 0) > 0;
}

export async function insertProduct(  input: ValidatedProduct,
  slug: string
): Promise<ProductDetail> {
  const result = await pool.query<ProductRow>(
    `INSERT INTO products (category_id, name, slug, description, brand, price, stock_quantity, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, category_id, name, slug, description, brand, price,
               stock_quantity, is_active, created_at,
               NULL::text AS primary_image_url,
               '' AS category_name, '' AS category_slug`,
    [input.categoryId, input.name, slug, input.description, input.brand,
      input.price, input.stockQuantity, input.isActive]
  );
  // Re-select through the joined view so category names are populated.
  const id = Number(result.rows[0].id);
  const created = await selectOne("WHERE p.id = $1", [id]);
  if (!created) {
    throw ApiError.conflict("Product creation failed.");
  }
  return { ...created, images: [] };
}

export async function updateProduct(id: number, input: ValidatedProduct): Promise<ProductDetail> {
  // Keep the slug stable so existing links and carts never break.
  const result = await pool.query<{ id: string | number }>(
    `UPDATE products
     SET category_id = $1, name = $2, description = $3, brand = $4,
         price = $5, stock_quantity = $6, is_active = $7, updated_at = now()
     WHERE id = $8
     RETURNING id`,
    [input.categoryId, input.name, input.description, input.brand,
      input.price, input.stockQuantity, input.isActive, id]
  );
  if (result.rowCount === 0) {
    throw ApiError.notFound("Product not found.");
  }
  return getProductById(id);
}

/** Admin "delete" deactivates the product; order history is preserved. */
export async function setProductActive(id: number, isActive: boolean): Promise<Product> {
  const result = await pool.query<ProductRow>(
    `UPDATE products
     SET is_active = $1, updated_at = now()
     WHERE id = $2
     RETURNING id, category_id, name, slug, description, brand, price,
               stock_quantity, is_active, created_at,
               NULL::text AS primary_image_url,
               '' AS category_name, '' AS category_slug`,
    [isActive, id]
  );
  const row = result.rows[0];
  if (!row) {
    throw ApiError.notFound("Product not found.");
  }
  const product = await selectOne("WHERE p.id = $1", [Number(row.id)]);
  if (!product) {
    throw ApiError.notFound("Product not found.");
  }
  return product;
}

export async function insertProductImage(
  productId: number,
  url: string,
  altText: string | null
): Promise<ProductImage> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const existing = await client.query("SELECT 1 FROM products WHERE id = $1 FOR UPDATE", [productId]);
    if (existing.rowCount === 0) {
      throw ApiError.notFound("Product not found.");
    }
    // The first image for a product becomes the primary one.
    const countResult = await client.query<{ count: string }>(
      "SELECT count(*) FROM product_images WHERE product_id = $1",
      [productId]
    );
    const isPrimary = Number(countResult.rows[0].count) === 0;
    const inserted = await client.query<{
      id: string | number;
      url: string;
      alt_text: string | null;
      is_primary: boolean;
      sort_order: number;
    }>(
      `INSERT INTO product_images (product_id, url, alt_text, is_primary, sort_order)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, url, alt_text, is_primary, sort_order`,
      [productId, url, altText, isPrimary, Number(countResult.rows[0].count)]
    );
    await client.query("COMMIT");
    const row = inserted.rows[0];
    return {
      id: Number(row.id),
      url: row.url,
      altText: row.alt_text,
      isPrimary: row.is_primary,
      sortOrder: row.sort_order
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function deleteProductImage(
  productId: number,
  imageId: number
): Promise<ProductImage> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const deleted = await client.query<{
      id: string | number;
      url: string;
      alt_text: string | null;
      is_primary: boolean;
      sort_order: number;
    }>(
      `DELETE FROM product_images
       WHERE id = $1 AND product_id = $2
       RETURNING id, url, alt_text, is_primary, sort_order`,
      [imageId, productId]
    );
    const row = deleted.rows[0];
    if (!row) {
      throw ApiError.notFound("Image not found for this product.");
    }
    // If the primary image was removed, promote the first remaining image.
    if (row.is_primary) {
      await client.query(
        `UPDATE product_images
         SET is_primary = TRUE, sort_order = 0
         WHERE id = (
           SELECT id FROM product_images
           WHERE product_id = $1
           ORDER BY sort_order ASC, id ASC
           LIMIT 1
         )`,
        [productId]
      );
    }
    await client.query("COMMIT");
    return {
      id: Number(row.id),
      url: row.url,
      altText: row.alt_text,
      isPrimary: row.is_primary,
      sortOrder: row.sort_order
    };
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
