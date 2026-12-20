/** Product domain models mirroring the Phase 8 backend API responses + rich hierarchical catalogue. */

export interface ProductImage {
  id: number;
  url: string;
  altText: string | null;
  isPrimary: boolean;
  sortOrder: number;
}

export interface SubCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
}

export interface ProductCategory {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  productCount: number;
  subCategories?: SubCategory[];
}

export interface Product {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  subCategory?: string;
  subCategorySlug?: string;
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
  createdAt: string;
  originalPrice?: number;
  model?: string;
  willowType?: string;
  itemType?: string;
  specs?: Record<string, string>;
  isFeatured?: boolean;
}

export interface ProductDetail extends Product {
  images: ProductImage[];
}

export interface ProductListQuery {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  page: number;
  limit: number;
  sort: 'newest' | 'price_asc' | 'price_desc' | 'name';
  includeInactive?: boolean;
}

export interface ProductListResult {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
