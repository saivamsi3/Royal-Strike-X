/** Checkout: delivery details form, coupon preview, places a PENDING order. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { CartService } from '../../../core/services/cart.service';
import { OrderService } from '../../../core/services/order.service';
import { CouponService } from '../../../core/services/coupon.service';
import { CartView } from '../../../shared/models/cart.model';
import { CouponPreview } from '../../../shared/models/coupon.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { FormField } from '../../../shared/components/form-field/form-field';
import { Button } from '../../../shared/components/button/button';
import { Loading } from '../../../shared/components/loading/loading';

/**
 * Checkout: delivery details form + cart summary + optional coupon. The
 * backend recomputes the total (and re-validates the coupon inside the
 * checkout transaction), so the summary here is informational only.
 */
@Component({
  selector: 'app-checkout',
  imports: [CurrencyPipe, ReactiveFormsModule, Card, FormField, Button, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkout.html'
})
export class Checkout {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly couponService = inject(CouponService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly form = this.fb.group({
    recipientName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+]?[\d\s-]{7,15}$/)]],
    addressLine1: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(255)]],
    addressLine2: ['', [Validators.maxLength(255)]],
    city: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    state: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    postalCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9\s-]{3,9}$/)]]
  });

  protected readonly cartView = signal<CartView | undefined>(undefined);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  // ---- Coupon (Phase 11) ----
  protected readonly couponInput = signal('');
  protected readonly couponPreview = signal<CouponPreview | null>(null);
  protected readonly couponError = signal<string | null>(null);
  protected readonly couponBusy = signal(false);

  constructor() {
    void this.loadCart();
  }

  protected async loadCart(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const buyProductId = this.route.snapshot.queryParamMap.get('buyNowProductId');
      if (buyProductId && !isNaN(Number(buyProductId))) {
        try {
          await firstValueFrom(this.cartService.add(Number(buyProductId), 1));
        } catch {
          // If already added or minor error, proceed with cart load
        }
      }
      const cart = await firstValueFrom(this.cartService.get());
      this.cartView.set(cart);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  // ---- Coupon handlers ----

  protected onCouponInput(event: Event): void {
    this.couponInput.set((event.target as HTMLInputElement).value.toUpperCase());
  }

  protected async applyCoupon(): Promise<void> {
    const code = this.couponInput().trim();
    this.couponError.set(null);
    if (!code) {
      this.couponError.set('Enter a coupon code first.');
      return;
    }
    this.couponBusy.set(true);
    try {
      const preview = await firstValueFrom(this.couponService.validate(code));
      this.couponPreview.set(preview);
    } catch (error: unknown) {
      this.couponPreview.set(null);
      this.couponError.set(extractApiErrorMessage(error, 'This coupon could not be applied.'));
    } finally {
      this.couponBusy.set(false);
    }
  }

  protected removeCoupon(): void {
    this.couponPreview.set(null);
    this.couponError.set(null);
    this.couponInput.set('');
  }

  protected fieldError(name: keyof typeof this.form.controls): string | undefined {
    const control = this.form.controls[name];
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (control.errors['minlength']) {
      return `Must be at least ${control.errors['minlength'].requiredLength} characters.`;
    }
    if (control.errors['maxlength']) {
      return `Must be at most ${control.errors['maxlength'].requiredLength} characters.`;
    }
    if (control.errors['pattern']) {
      return name === 'phone' ? 'Enter a valid phone number.' : 'Invalid format.';
    }
    return 'Invalid value.';
  }

  protected async onSubmit(): Promise<void> {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    try {
      const preview = this.couponPreview();
      const order = await firstValueFrom(
        this.orderService.checkout({
          ...this.form.getRawValue(),
          couponCode: preview ? preview.coupon.code : null
        })
      );
      // The cart was cleared on the server; sync the navbar badge immediately.
      this.cartService.itemCount.set(0);
      // Success → order page; the pending order is paid from there.
      await this.router.navigate(['/account/orders', order.id], {
        queryParams: { placed: 1 }
      });
    } catch (error: unknown) {
      this.errorMessage.set(extractApiErrorMessage(error, 'Checkout failed. Please try again.'));
      // Stock may have changed on the server; refresh the cart view.
      void this.loadCart();
    } finally {
      this.submitting.set(false);
    }
  }
}
