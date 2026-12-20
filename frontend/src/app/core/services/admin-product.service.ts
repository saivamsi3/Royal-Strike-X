/** API calls for admin product management (CRUD, images). */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import {
  Product,
  ProductDetail,
  ProductImage,
  ProductListResult
} from '../../shared/models/product.model';

/** Fields sent to POST/PUT /api/admin/products. Prices and stock always come
 * from the form, never from the URL, and are revalidated on the server. */
export interface ProductFormPayload {
  categoryId: number;
  name: string;
  description: string | null;
  brand: string | null;
  price: number;
  stockQuantity: number;
  isActive: boolean;
}

/** Admin CRUD + image management for products (`/api/admin/products`). */
@Injectable({ providedIn: 'root' })
export class AdminProductService {
  private readonly api = inject(ApiService);

  list(page = 1, limit = 50): Observable<ProductListResult> {
    return this.api
      .get<ProductListResult>('/admin/products', { page, limit })
      .pipe(map((response) => response.data));
  }

  getById(id: number): Observable<ProductDetail> {
    return this.api
      .get<{ product: ProductDetail }>(`/admin/products/${id}`)
      .pipe(map((response) => response.data.product));
  }

  create(payload: ProductFormPayload): Observable<ProductDetail> {
    return this.api
      .post<{ product: ProductDetail }>('/admin/products', payload)
      .pipe(map((response) => response.data.product));
  }

  update(id: number, payload: ProductFormPayload): Observable<ProductDetail> {
    return this.api
      .put<{ product: ProductDetail }>(`/admin/products/${id}`, payload)
      .pipe(map((response) => response.data.product));
  }

  /** Soft delete — the backend deactivates the product; order history is kept. */
  deactivate(id: number): Observable<Product> {
    return this.api
      .delete<{ product: Product }>(`/admin/products/${id}`)
      .pipe(map((response) => response.data.product));
  }

  /** Multipart upload; the backend enforces type/size rules (JPEG/PNG/WebP, 5 MB). */
  uploadImage(productId: number, file: File, altText?: string): Observable<ProductImage> {
    const formData = new FormData();
    formData.set('image', file);
    if (altText) {
      formData.set('altText', altText);
    }
    return this.api
      .postForm<{ image: ProductImage }>(`/admin/products/${productId}/images`, formData)
      .pipe(map((response) => response.data.image));
  }

  deleteImage(productId: number, imageId: number): Observable<ProductImage> {
    return this.api
      .delete<{ image: ProductImage }>(`/admin/products/${productId}/images/${imageId}`)
      .pipe(map((response) => response.data.image));
  }
}
