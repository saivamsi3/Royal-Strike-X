/** API calls for orders (checkout, my orders, cancel) and the PDF invoice blob download. */ 
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import {
  CheckoutPayload,
  Order,
  OrderListResult,
  OrderStatus
} from '../../shared/models/order.model';

/** Customer order access (`/api/orders`). */
@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly api = inject(ApiService);
  private readonly http = inject(HttpClient);

  checkout(payload: CheckoutPayload): Observable<Order> {
    return this.api
      .post<{ order: Order }>('/orders/checkout', payload)
      .pipe(map((response) => response.data.order));
  }

  list(page = 1, limit = 10): Observable<OrderListResult> {
    return this.api
      .get<OrderListResult>('/orders', { page, limit })
      .pipe(map((response) => response.data));
  }

  getById(id: number): Observable<Order> {
    return this.api
      .get<{ order: Order }>(`/orders/${id}`)
      .pipe(map((response) => response.data.order));
  }

  cancel(id: number): Observable<Order> {
    return this.api
      .post<{ order: Order }>(`/orders/${id}/cancel`, {})
      .pipe(map((response) => response.data.order));
  }

  /** Downloads the paid order's PDF invoice as a Blob (auth via interceptor). */
  downloadInvoice(id: number): Observable<Blob> {
    // Raw HttpClient call: the response is a PDF, not the JSON envelope.
    return this.http.get(`/api/orders/${id}/invoice`, { responseType: 'blob' });
  }
}

/** Admin order management (`/api/admin/orders`). */
@Injectable({ providedIn: 'root' })
export class AdminOrderService {
  private readonly api = inject(ApiService);

  list(status?: OrderStatus, page = 1, limit = 20): Observable<OrderListResult> {
    return this.api
      .get<OrderListResult>('/admin/orders', { status, page, limit })
      .pipe(map((response) => response.data));
  }

  updateStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.api
      .patch<{ order: Order }>(`/admin/orders/${id}/status`, { status })
      .pipe(map((response) => response.data.order));
  }
}
