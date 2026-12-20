/** API call to preview a coupon discount at checkout. */ 
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { CouponPreview } from '../../shared/models/coupon.model';

/** Customer coupon validation for checkout (`/api/coupons`). */
@Injectable({ providedIn: 'root' })
export class CouponService {
  private readonly api = inject(ApiService);

  /** Returns a discount preview for the current cart, or throws a 404/409. */
  validate(code: string): Observable<CouponPreview> {
    return this.api
      .post<{ preview: CouponPreview }>('/coupons/validate', { code })
      .pipe(map((response) => response.data.preview));
  }
}
