/** API calls for online payment (create session, verify, status). */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { Order } from '../../shared/models/order.model';
import {
  Payment,
  PaymentSession,
  VerifyPaymentPayload
} from '../../shared/models/payment.model';

/**
 * Online payments for store orders (`/api/payments`). Razorpay Checkout is
 * opened only when the session says a real gateway order was created; local
 * dev sessions skip the popup and verify through the same endpoint.
 */
@Injectable({ providedIn: 'root' })
export class PaymentService {
  private readonly api = inject(ApiService);

  createSession(orderId: number): Observable<PaymentSession> {
    return this.api
      .post<{ session: PaymentSession }>('/payments/create-order', { orderId })
      .pipe(map((response) => response.data.session));
  }

  verify(
    payload: VerifyPaymentPayload
  ): Observable<{ order: Order; payment: Payment }> {
    return this.api
      .post<{ order: Order; payment: Payment }>('/payments/verify', payload)
      .pipe(map((response) => response.data));
  }

  /** Latest payment row for an order (null when payments were never started). */
  getByOrder(orderId: number): Observable<Payment | null> {
    return this.api
      .get<{ payment: Payment | null }>(`/payments/order/${orderId}`)
      .pipe(map((response) => response.data.payment));
  }
}
