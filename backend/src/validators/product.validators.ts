/** Checks product payloads (price > 0, stock >= 0, name length, category link). */ 
import { ApiError } from "../utils/api-error";

const MAX_DESCRIPTION_LENGTH = 5000;
const MAX_NAME_LENGTH = 150;
const MAX_BRAND_LENGTH = 100;

export interface ValidatedProduct {
  categoryId: number;
  name: string;
  description: string | null;
  brand: string | null;
  price: number;
  stockQuantity: number;
  isActive: boolean;
}

export interface ProductListQuery {
  search?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  page: number;
  limit: number;
  sort: "newest" | "price_asc" | "price_desc" | "name";
  includeInactive?: boolean;
}

function asString(value: unknown): string | undefined {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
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

/** Validates POST/PUT /api/admin/products. Prices and stock are re-checked
 * against DB CHECK constraints; the server never trusts these values. */
export function validateProductPayload(body: unknown): ValidatedProduct {
  const errors: string[] = [];
  const payload = (body ?? {}) as Record<string, unknown>;

  const categoryId = asNumber(payload.categoryId);
  if (categoryId === undefined || !Number.isInteger(categoryId) || categoryId <= 0) {
    errors.push("A valid category is required.");
  }

  const name = asString(payload.name);
  if (!name || name.length < 2 || name.length > MAX_NAME_LENGTH) {
    errors.push(`Name must be between 2 and ${MAX_NAME_LENGTH} characters.`);
  }

  const descriptionRaw = payload.description;
  const description =
    typeof descriptionRaw === "string" && descriptionRaw.trim().length > 0
      ? descriptionRaw.trim()
      : null;
  if (description && description.length > MAX_DESCRIPTION_LENGTH) {
    errors.push(`Description must be at most ${MAX_DESCRIPTION_LENGTH} characters.`);
  }

  const brandRaw = payload.brand;
  const brand =
    typeof brandRaw === "string" && brandRaw.trim().length > 0 ? brandRaw.trim() : null;
  if (brand && brand.length > MAX_BRAND_LENGTH) {
    errors.push(`Brand must be at most ${MAX_BRAND_LENGTH} characters.`);
  }

  const price = asNumber(payload.price);
  if (price === undefined || price <= 0 || price > 1000000) {
    errors.push("Price must be greater than 0 and at most 1000000.");
  }

  const stockQuantity = asNumber(payload.stockQuantity) ?? 0;
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0 || stockQuantity > 100000) {
    errors.push("Stock quantity must be an integer between 0 and 100000.");
  }

  const isActive = payload.isActive === undefined ? true : payload.isActive === true;

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return {
    categoryId: categoryId as number,
    name: name as string,
    description,
    brand,
    price: price as number,
    stockQuantity,
    isActive
  };
}

/** Builds the shared list-query validation for public and admin listing. */
export function validateProductListQuery(
  query: Record<string, unknown>,
  { includeInactive = false } = {}
): ProductListQuery {
  const errors: string[] = [];

  let page = asNumber(query.page) ?? 1;
  if (!Number.isInteger(page) || page < 1) {
    errors.push("Page must be a positive integer.");
    page = 1;
  }

  let limit = asNumber(query.limit) ?? 12;
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    errors.push("Limit must be between 1 and 50.");
    limit = 12;
  }

  const rawSort = asString(query.sort);
  let sort: ProductListQuery["sort"] = "newest";
  if (rawSort) {
    if (["newest", "price_asc", "price_desc", "name"].includes(rawSort)) {
      sort = rawSort as ProductListQuery["sort"];
    } else {
      errors.push("Sort must be newest, price_asc, price_desc or name.");
    }
  }

  const minPrice = asNumber(query.minPrice);
  if (query.minPrice !== undefined && query.minPrice !== "" && minPrice === undefined) {
    errors.push("minPrice must be a number.");
  }
  const maxPrice = asNumber(query.maxPrice);
  if (query.maxPrice !== undefined && query.maxPrice !== "" && maxPrice === undefined) {
    errors.push("maxPrice must be a number.");
  }
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    errors.push("minPrice must not be greater than maxPrice.");
  }

  if (errors.length > 0) {
    throw ApiError.badRequest("Validation failed", errors);
  }

  return {
    search: asString(query.search),
    category: asString(query.category),
    brand: asString(query.brand),
    minPrice,
    maxPrice,
    inStock: query.inStock === "true" || query.inStock === true,
    page,
    limit,
    sort,
    includeInactive
  };
}

/** Validates a slug path parameter (URL-safe slug form). */
export function parseSlugParam(value: string | undefined, label: string): string {
  if (!value || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) {
    throw ApiError.badRequest(`Invalid ${label}.`);
  }
  return value;
}
