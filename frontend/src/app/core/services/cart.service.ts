/** API calls for the cart + a live item-count badge for the navbar. */ 
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { CartItem, CartView } from '../../shared/models/cart.model';

/** Cart access (`/api/cart`). Keeps a navbar badge count in a signal. */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  /** Total units in the cart (0 when the cart is empty or the user is a guest). */
  readonly itemCount = signal(0);

  get(): Observable<CartView> {
    return this.api
      .get<{ cart: CartView }>('/cart')
      .pipe(map((response) => response.data.cart), tap((cart) => this.itemCount.set(cart.itemCount)));
  }

  add(productId: number, quantity: number): Observable<CartView> {
    return this.api
      .post<{ cart: CartView }>('/cart', { productId, quantity })
      .pipe(map((response) => response.data.cart), tap((cart) => this.itemCount.set(cart.itemCount)));
  }

  updateQuantity(itemId: number, quantity: number): Observable<CartView> {
    return this.api
      .patch<{ cart: CartView }>(`/cart/${itemId}`, { quantity })
      .pipe(map((response) => response.data.cart), tap((cart) => this.itemCount.set(cart.itemCount)));
  }

  remove(itemId: number): Observable<CartView> {
    return this.api
      .delete<{ cart: CartView }>(`/cart/${itemId}`)
      .pipe(map((response) => response.data.cart), tap((cart) => this.itemCount.set(cart.itemCount)));
  }

  clear(): Observable<void> {
    return this.api
      .delete<void>('/cart')
      .pipe(map((response) => undefined), tap(() => this.itemCount.set(0)));
  }

  /** Refreshes the badge count; safe to call when logged out. */
  refreshCount(): void {
    if (!this.auth.isAuthenticated()) {
      this.itemCount.set(0);
      return;
    }
    // Fire and forget — the badge updates when the response lands.
    this.get().subscribe({ error: () => this.itemCount.set(0) });
  }
}

export type { CartItem, CartView };
