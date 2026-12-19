/**
 * ROYAL STRIKE-X Product Service
 * Supplies the authentic cricket equipment catalogue with hierarchical category and
 * sub-category filtering, brand filtering, search, pagination, and details.
 */
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import {
  Product,
  ProductCategory,
  ProductDetail,
  ProductListQuery,
  ProductListResult
} from '../../shared/models/product.model';
import { PRODUCTS, AuthenticProduct } from '../../data/products';
import { CATEGORIES } from '../../data/categories';

@Injectable({ providedIn: 'root' })
export class ProductService {
  /**
   * Returns a paginated list of authentic products filtered by search term,
   * category, sub-category, brand, price range, and stock availability.
   */
  list(query: ProductListQuery): Observable<ProductListResult> {
    let items: AuthenticProduct[] = [...PRODUCTS];

    // Filter by search query
    if (query.search && query.search.trim() !== '') {
      const q = query.search.toLowerCase().trim();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          p.model.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          p.categoryName.toLowerCase().includes(q) ||
          (p.subCategory && p.subCategory.toLowerCase().includes(q)) ||
          (p.willowType && p.willowType.toLowerCase().includes(q)) ||
          (p.itemType && p.itemType.toLowerCase().includes(q))
      );
    }

    // Filter by main category slug or name
    if (query.category && query.category.trim() !== '') {
      const cat = query.category.toLowerCase().trim();
      items = items.filter(
        (p) =>
          p.categorySlug.toLowerCase() === cat ||
          p.categoryName.toLowerCase() === cat
      );
    }

    // Filter by sub-category slug or name
    if (query.subCategory && query.subCategory.trim() !== '') {
      const sub = query.subCategory.toLowerCase().trim();
      items = items.filter(
        (p) =>
          (p.subCategorySlug && p.subCategorySlug.toLowerCase() === sub) ||
          (p.subCategory && p.subCategory.toLowerCase() === sub) ||
          (p.itemType && p.itemType.toLowerCase().includes(sub))
      );
    }

    // Filter by brand
    if (query.brand && query.brand.trim() !== '') {
      const b = query.brand.toLowerCase().trim();
      items = items.filter(
        (p) => p.brand && p.brand.toLowerCase().includes(b)
      );
    }

    // Filter by minimum price
    if (query.minPrice !== undefined && !isNaN(query.minPrice)) {
      items = items.filter((p) => p.price >= query.minPrice!);
    }

    // Filter by maximum price
    if (query.maxPrice !== undefined && !isNaN(query.maxPrice)) {
      items = items.filter((p) => p.price <= query.maxPrice!);
    }

    // Filter by in-stock availability
    if (query.inStock === true) {
      items = items.filter((p) => p.stockQuantity > 0);
    }

    // Sorting
    switch (query.sort) {
      case 'price_asc':
        items.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        items.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        items.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'newest':
      default:
        items.sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;
    }

    const total = items.length;
    const page = Math.max(1, query.page || 1);
    const limit = Math.max(1, query.limit || 9);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const startIndex = (page - 1) * limit;
    const paginatedItems = items.slice(startIndex, startIndex + limit);

    return of({
      items: paginatedItems,
      total,
      page,
      limit,
      totalPages
    });
  }

  /**
   * Returns all categories with live counts for main and sub-categories.
   */
  categories(): Observable<ProductCategory[]> {
    const categoriesWithCount: ProductCategory[] = CATEGORIES.map((cat) => ({
      ...cat,
      productCount: PRODUCTS.filter((p) => p.categoryId === cat.id).length
    }));
    return of(categoriesWithCount);
  }

  /**
   * Looks up a single product by its URL-friendly slug.
   */
  getBySlug(slug: string): Observable<ProductDetail> {
    const product = PRODUCTS.find((p) => p.slug === slug);
    if (!product) {
      return throwError(() => new Error(`Product with slug "${slug}" not found.`));
    }
    return of(product);
  }

  /**
   * Returns featured items for the store homepage and landing hero.
   */
  featured(limit = 8): Observable<ProductListResult> {
    const featuredItems = PRODUCTS.filter((p) => p.isFeatured).slice(0, limit);
    const fallbackItems =
      featuredItems.length > 0 ? featuredItems : PRODUCTS.slice(0, limit);

    return of({
      items: fallbackItems,
      total: fallbackItems.length,
      page: 1,
      limit,
      totalPages: 1
    });
  }
}

export type { Product };
