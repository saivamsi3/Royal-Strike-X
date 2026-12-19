/** Store rules: categories, filtered product listing, slug-based detail (active products only). */ 
import { unlink } from "node:fs/promises";
import { ApiError } from "../utils/api-error";
import * as productRepository from "../database/product.repository";
import type {
  Product,
  ProductDetail,
  ProductImage,
  ProductListResult
} from "../database/product.repository";
import type { ProductListQuery, ValidatedProduct } from "../validators/product.validators";
import { resolveUploadFilePath } from "../utils/upload";

export function listProducts(query: ProductListQuery): Promise<ProductListResult> {
  return productRepository.listProducts(query);
}

export function listCategories(): Promise<
  Array<{ id: number; name: string; slug: string; description: string | null; productCount: number }>
> {
  return productRepository.listCategories();
}

export function getProductBySlug(slug: string): Promise<ProductDetail> {
  return productRepository.getProductBySlug(slug);
}

export function getProductById(id: number): Promise<ProductDetail> {
  return productRepository.getProductById(id);
}

/** Creates a product with a server-generated unique slug. */
export async function createProduct(input: ValidatedProduct): Promise<ProductDetail> {
  if (!(await productRepository.categoryExists(input.categoryId))) {
    throw ApiError.badRequest("Validation failed", ["Category does not exist."]);
  }
  const slug = await productRepository.uniqueSlug(input.name);
  return productRepository.insertProduct(input, slug);
}

export function updateProduct(id: number, input: ValidatedProduct): Promise<ProductDetail> {
  return productRepository.updateProduct(id, input);
}

export function setProductActive(id: number, isActive: boolean): Promise<Product> {
  return productRepository.setProductActive(id, isActive);
}

export function addProductImage(input: {
  productId: number;
  url: string;
  altText: string | null;
}): Promise<ProductImage> {
  return productRepository.insertProductImage(input.productId, input.url, input.altText);
}

/** Deletes the image row and best-effort removes its file from disk. */
export async function removeProductImage(
  productId: number,
  imageId: number
): Promise<ProductImage> {
  const image = await productRepository.deleteProductImage(productId, imageId);
  const filePath = resolveUploadFilePath(image.url);
  if (filePath) {
    await unlink(filePath).catch(() => undefined);
  }
  return image;
}
