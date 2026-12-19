/** Admin create/edit product form with image upload. */ 
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { AdminProductService, ProductFormPayload } from '../../../../core/services/admin-product.service';
import { ProductService } from '../../../../core/services/product.service';
import { ProductCategory, ProductDetail, ProductImage } from '../../../../shared/models/product.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { FormField } from '../../../../shared/components/form-field/form-field';
import { Button } from '../../../../shared/components/button/button';
import { Loading } from '../../../../shared/components/loading/loading';

const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/;

/**
 * Admin create/edit product form. In edit mode it also manages product
 * images (upload + delete). All values are validated here and revalidated by
 * the backend — the client never decides what the server trusts.
 */
@Component({
  selector: 'app-admin-product-form',
  imports: [ReactiveFormsModule, RouterLink, Card, FormField, Button, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-product-form.html'
})
export class AdminProductForm {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly adminProductService = inject(AdminProductService);
  private readonly productService = inject(ProductService);

  protected readonly params = toSignal(this.route.paramMap);

  protected readonly mode = computed<'create' | 'edit'>(() =>
    this.params()?.get('id') ? 'edit' : 'create'
  );
  protected readonly productId = computed(() => Number(this.params()?.get('id') ?? 0));

  protected readonly categories = toSignal(this.productService.categories(), {
    initialValue: undefined
  });

  protected readonly form = this.fb.group({
    categoryId: ['', [Validators.required]],
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    description: ['', [Validators.maxLength(5000)]],
    brand: ['', [Validators.maxLength(100)]],
    price: [
      '',
      [Validators.required, Validators.pattern(PRICE_PATTERN), Validators.min(1), Validators.max(1000000)]
    ],
    stockQuantity: [0, [Validators.required, Validators.min(0), Validators.max(100000)]],
    isActive: [true]
  });

  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly submitting = signal(false);
  protected readonly formErrors = signal<string[]>([]);
  protected readonly savedProduct = signal<ProductDetail | null>(null);

  // Image management (edit mode only).
  protected readonly images = signal<ProductImage[]>([]);
  protected readonly uploadImageName = signal<string | null>(null);
  protected readonly deletingImageId = signal<number | null>(null);
  protected readonly imageError = signal<string | null>(null);

  protected readonly heading = computed(() =>
    this.mode() === 'create' ? 'Add product' : 'Edit product'
  );

  private readonly loadRef = effect(() => {
    if (this.mode() !== 'edit') {
      return;
    }
    const id = this.productId();
    if (!Number.isInteger(id) || id <= 0) {
      untracked(() => this.loadError.set('Invalid product id.'));
      return;
    }
    untracked(async () => {
      this.loading.set(true);
      this.loadError.set(null);
      try {
        const product = await firstValueFrom(this.adminProductService.getById(id));
        this.savedProduct.set(product);
        this.images.set(product.images);
        this.form.setValue({
          categoryId: String(product.categoryId),
          name: product.name,
          description: product.description ?? '',
          brand: product.brand ?? '',
          price: String(product.price),
          stockQuantity: product.stockQuantity,
          isActive: product.isActive
        });
      } catch (error: unknown) {
        this.loadError.set(extractApiErrorMessage(error, 'Product not found.'));
      } finally {
        this.loading.set(false);
      }
    });
  });

  protected nameError(): string | undefined {
    const control = this.form.controls.name;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Name is required.';
    }
    if (control.errors['minlength']) {
      return 'Name must be at least 2 characters.';
    }
    return 'Name must be at most 150 characters.';
  }

  protected priceError(): string | undefined {
    const control = this.form.controls.price;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Price is required.';
    }
    if (control.errors['pattern']) {
      return 'Enter a number (e.g. 1250 or 1250.50).';
    }
    return 'Price must be between 1 and 1000000.';
  }

  protected stockError(): string | undefined {
    const control = this.form.controls.stockQuantity;
    if (!control.touched || !control.errors) {
      return undefined;
    }
    if (control.errors['required']) {
      return 'Stock quantity is required.';
    }
    return 'Stock must be an integer between 0 and 100000.';
  }

  protected async onSubmit(): Promise<void> {
    this.formErrors.set([]);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload: ProductFormPayload = {
      categoryId: Number(value.categoryId),
      name: value.name.trim(),
      description: value.description.trim() || null,
      brand: value.brand.trim() || null,
      price: Number(value.price),
      stockQuantity: Number(value.stockQuantity),
      isActive: value.isActive
    };

    this.submitting.set(true);
    try {
      if (this.mode() === 'create') {
        await firstValueFrom(this.adminProductService.create(payload));
      } else {
        await firstValueFrom(this.adminProductService.update(this.productId(), payload));
      }
      void this.router.navigate(['/admin/products']);
    } catch (error: unknown) {
      this.formErrors.set([extractApiErrorMessage(error)]);
    } finally {
      this.submitting.set(false);
    }
  }

  /** Upload happens immediately on file selection; type/size rules are
   * enforced by the backend (JPEG/PNG/WebP, max 5 MB). */
  protected async onImageSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }

    const product = this.savedProduct();
    if (!product) {
      return;
    }

    this.imageError.set(null);
    this.uploadImageName.set(file.name);
    try {
      const image = await firstValueFrom(this.adminProductService.uploadImage(product.id, file));
      this.images.update((list) => [...list, image]);
    } catch (error: unknown) {
      this.imageError.set(extractApiErrorMessage(error));
    } finally {
      this.uploadImageName.set(null);
    }
  }

  protected async deleteImage(image: ProductImage): Promise<void> {
    const product = this.savedProduct();
    if (!product) {
      return;
    }
    this.imageError.set(null);
    this.deletingImageId.set(image.id);
    try {
      await firstValueFrom(this.adminProductService.deleteImage(product.id, image.id));
      this.images.update((list) => list.filter((item) => item.id !== image.id));
    } catch (error: unknown) {
      this.imageError.set(extractApiErrorMessage(error));
    } finally {
      this.deletingImageId.set(null);
    }
  }
}

export type { ProductCategory };
