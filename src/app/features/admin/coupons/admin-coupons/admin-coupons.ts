/** Admin coupons: create, edit, activate/deactivate, delete (confirm dialog). */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { AdminCouponService } from '../../../../core/services/admin-coupon.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import {
  Coupon,
  CouponPayload
} from '../../../../shared/models/coupon.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { Loading } from '../../../../shared/components/loading/loading';
import { Button } from '../../../../shared/components/button/button';

/**
 * Admin coupon management (Phase 11): list + create/edit form + delete.
 * Coupons are validated again server-side; usage counts come from checkout.
 */
@Component({
  selector: 'app-admin-coupons',
  imports: [DatePipe, ReactiveFormsModule, Card, Loading, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-coupons.html'
})
export class AdminCoupons {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly couponService = inject(AdminCouponService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly coupons = signal<Coupon[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly busyId = signal<number | null>(null);

  /** Editing an existing coupon, creating a new one, or viewing the list. */
  protected readonly editingId = signal<number | 'new' | null>(null);

  protected readonly form = this.fb.group({
    code: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9_-]{3,30}$/)]],
    description: ['', [Validators.maxLength(255)]],
    discountType: <'percent' | 'fixed'>'percent',
    discountValue: [1, [Validators.required, Validators.min(0.01)]],
    minOrderAmount: [0, [Validators.min(0)]],
    maxDiscountAmount: [''],
    validFrom: [''],
    validUntil: ['', [Validators.required]],
    usageLimit: [''],
    isActive: true
  });

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const result = await firstValueFrom(this.couponService.list(1, 50, true));
      this.coupons.set(result.items);
      this.total.set(result.total);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error, 'Could not load coupons.'));
    } finally {
      this.loading.set(false);
    }
  }

  protected async startCreate(): Promise<void> {
    this.editingId.set('new');
    this.actionError.set(null);
    const today = this.todayString();
    this.form.reset({
      code: '',
      description: '',
      discountType: 'percent',
      discountValue: 10,
      minOrderAmount: 0,
      maxDiscountAmount: '',
      validFrom: today,
      validUntil: '',
      usageLimit: '',
      isActive: true
    });
  }

  protected async startEdit(coupon: Coupon): Promise<void> {
    this.editingId.set(coupon.id);
    this.actionError.set(null);
    this.form.reset({
      code: coupon.code,
      description: coupon.description ?? '',
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      maxDiscountAmount: coupon.maxDiscountAmount === null ? '' : String(coupon.maxDiscountAmount),
      validFrom: coupon.validFrom.slice(0, 10),
      validUntil: coupon.validUntil.slice(0, 10),
      usageLimit: coupon.usageLimit === null ? '' : String(coupon.usageLimit),
      isActive: coupon.isActive
    });
  }

  protected cancelEdit(): void {
    this.editingId.set(null);
    this.actionError.set(null);
  }

  protected async save(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const payload: CouponPayload = {
      code: value.code.trim().toUpperCase(),
      description: value.description.trim() || null,
      discountType: value.discountType,
      discountValue: Number(value.discountValue),
      minOrderAmount: Number(value.minOrderAmount) || 0,
      maxDiscountAmount:
        value.maxDiscountAmount.trim() === '' ? null : Number(value.maxDiscountAmount),
      validFrom: value.validFrom || null,
      validUntil: value.validUntil,
      usageLimit: value.usageLimit.trim() === '' ? null : Number(value.usageLimit),
      isActive: value.isActive
    };
    this.actionError.set(null);
    const editingId = this.editingId();
    try {
      if (editingId === 'new') {
        await firstValueFrom(this.couponService.create(payload));
      } else if (typeof editingId === 'number') {
        await firstValueFrom(this.couponService.update(editingId, payload));
      }
      this.editingId.set(null);
      await this.load();
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error, 'Could not save the coupon.'));
    }
  }

  protected async toggleActive(coupon: Coupon): Promise<void> {
    this.busyId.set(coupon.id);
    this.actionError.set(null);
    try {
      await firstValueFrom(
        this.couponService.update(coupon.id, { isActive: !coupon.isActive })
      );
      await this.load();
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busyId.set(null);
    }
  }

  protected async delete(coupon: Coupon): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete Coupon',
      message: `Delete coupon ${coupon.code}? Past orders keep their discount.`,
      confirmText: 'Delete Coupon',
      cancelText: 'Cancel',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.busyId.set(coupon.id);
    this.actionError.set(null);
    try {
      await firstValueFrom(this.couponService.delete(coupon.id));
      await this.load();
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busyId.set(null);
    }
  }

  protected fieldError(name: keyof typeof this.form.controls): string | undefined {
    const control = this.form.controls[name];
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'This field is required.';
    }
    if (control.errors['pattern']) {
      return name === 'code'
        ? 'Use 3-30 letters, numbers, dashes or underscores.'
        : 'Invalid format.';
    }
    if (control.errors['min']) {
      return 'Must be a positive number.';
    }
    if (control.errors['maxlength']) {
      return `Must be at most ${control.errors['maxlength'].requiredLength} characters.`;
    }
    return 'Invalid value.';
  }

  protected discountLabel(coupon: Coupon): string {
    return coupon.discountType === 'percent'
      ? `${coupon.discountValue}%`
      : `₹${coupon.discountValue}`;
  }

  private todayString(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }
}
