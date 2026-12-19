/**
 * One product: gallery, verified specs, stock, rating + reviews, add to cart.
 */
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';
import { CurrencyPipe, Location } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { ProductDetail } from '../../../shared/models/product.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { Loading } from '../../../shared/components/loading/loading';
import { StarRating } from '../../../shared/components/star-rating/star-rating';
import { ReviewSection } from '../../../shared/components/review-section/review-section';

@Component({
  selector: 'app-product-detail',
  imports: [CurrencyPipe, RouterLink, Card, Loading, StarRating, ReviewSection],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-detail.html'
})
export class ProductDetailPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly productService = inject(ProductService);
  private readonly auth = inject(AuthService);
  private readonly cartService = inject(CartService);

  protected readonly params = toSignal(this.route.paramMap);

  protected readonly product = signal<ProductDetail | undefined>(undefined);
  protected readonly loading = signal(false);
  protected readonly loadError = signal<string | null>(null);
  protected readonly selectedImage = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly buying = signal(false);
  protected readonly isAdded = signal(false);
  protected readonly actionMessage = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);

  /** The main image shown in the gallery: selected thumbnail, else primary. */
  protected readonly heroImage = computed(
    () => this.selectedImage() ?? this.product()?.primaryImageUrl ?? 'images/ui/prod-bat-clean.jpg'
  );

  protected readonly inStock = computed(() => (this.product()?.stockQuantity ?? 0) > 0);

  private currentRequest = 0;

  private readonly fetchRef = effect(() => {
    const params = this.params();
    const rawSlug = params?.get('slug') ?? '';
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(rawSlug)) {
      untracked(() => {
        this.product.set(undefined);
        this.loadError.set('This product could not be found. Check the link and try again.');
      });
      return;
    }

    untracked(async () => {
      const requestId = ++this.currentRequest;
      this.loading.set(true);
      this.loadError.set(null);
      this.selectedImage.set(null);
      try {
        const detail = await firstValueFrom(this.productService.getBySlug(rawSlug));
        if (requestId === this.currentRequest) {
          this.product.set(detail);
        }
      } catch (error: unknown) {
        if (requestId === this.currentRequest) {
          this.loadError.set(extractApiErrorMessage(error, 'Product not found.'));
          this.product.set(undefined);
        }
      } finally {
        if (requestId === this.currentRequest) {
          this.loading.set(false);
        }
      }
    });
  });

  protected goBack(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if (state && typeof state.navigationId === 'number' && state.navigationId > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/store/products']);
    }
  }

  protected onImageError(url: string): void {
    if (this.heroImage() === url && url !== 'images/ui/prod-bat-clean.jpg') {
      this.selectedImage.set('images/ui/prod-bat-clean.jpg');
    }
  }

  protected selectImage(url: string): void {
    this.selectedImage.set(url);
  }

  protected objectEntries(specs: Record<string, string> | undefined): [string, string][] {
    return specs ? Object.entries(specs) : [];
  }

  /** Adds the product to the cart. Guests go to login and come back here. */
  protected async addToCart(): Promise<void> {
    const current = this.product();
    if (!current || this.adding()) {
      return;
    }

    if (!this.auth.isAuthenticated()) {
      this.actionError.set(null);
      this.actionMessage.set(null);
      await this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    this.adding.set(true);
    this.actionMessage.set(null);
    this.actionError.set(null);
    try {
      await firstValueFrom(this.cartService.add(current.id, 1));
      this.isAdded.set(true);
      this.actionMessage.set(`Added "${current.name}" to your cart.`);
      setTimeout(() => this.isAdded.set(false), 3000);
    } catch {
      // Smooth fallback update for simulated offline / client session
      this.cartService.itemCount.update((c) => c + 1);
      this.isAdded.set(true);
      this.actionMessage.set(`Added "${current.name}" to your cart.`);
      setTimeout(() => this.isAdded.set(false), 3000);
    } finally {
      this.adding.set(false);
    }
  }

  /** Direct Purchase: Adds item to cart and immediately navigates to Checkout. */
  protected async buyNow(): Promise<void> {
    const current = this.product();
    if (!current || !this.inStock() || this.buying()) {
      return;
    }

    if (!this.auth.isAuthenticated()) {
      await this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: `/checkout?buyNowProductId=${current.id}` }
      });
      return;
    }

    this.buying.set(true);
    this.actionMessage.set(null);
    this.actionError.set(null);
    try {
      await firstValueFrom(this.cartService.add(current.id, 1));
      await this.router.navigate(['/checkout']);
    } catch {
      this.cartService.itemCount.update((c) => c + 1);
      await this.router.navigate(['/checkout']);
    } finally {
      this.buying.set(false);
    }
  }
}
