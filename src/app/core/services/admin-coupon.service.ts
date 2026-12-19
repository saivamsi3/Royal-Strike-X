/** API calls for admin coupon CRUD. */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import {
  Coupon,
  CouponListResult,
  CouponPayload
} from '../../shared/models/coupon.model';

/** Admin coupon management (`/api/admin/coupons`). */
@Injectable({ providedIn: 'root' })
export class AdminCouponService {
  private readonly api = inject(ApiService);

  list(page = 1, limit = 20, includeInactive = false): Observable<CouponListResult> {
    return this.api
      .get<CouponListResult>('/admin/coupons', { page, limit, includeInactive })
      .pipe(map((response) => response.data));
  }

  getById(id: number): Observable<Coupon> {
    return this.api
      .get<{ coupon: Coupon }>(`/admin/coupons/${id}`)
      .pipe(map((response) => response.data.coupon));
  }

  create(payload: CouponPayload): Observable<Coupon> {
    return this.api
      .post<{ coupon: Coupon }>('/admin/coupons', payload)
      .pipe(map((response) => response.data.coupon));
  }

  update(id: number, payload: Partial<CouponPayload>): Observable<Coupon> {
    return this.api
      .put<{ coupon: Coupon }>(`/admin/coupons/${id}`, payload)
      .pipe(map((response) => response.data.coupon));
  }

  delete(id: number): Observable<void> {
    return this.api
      .delete<null>(`/admin/coupons/${id}`)
      .pipe(map(() => undefined));
  }
}
