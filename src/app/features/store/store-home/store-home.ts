/**
 * Store landing: 12 Category image-based cards (Level 1)
 * Selecting a category navigates to `/store/category/:category` (Level 2: Brand Selection)
 */
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../shared/models/product.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { Loading } from '../../../shared/components/loading/loading';
import { Card } from '../../../shared/components/card/card';
import { BRANDS, CricketBrand } from '../../../data/brands';
import { STORE_CATEGORIES, StoreCategory } from '../../../data/store-categories';
import { PRODUCTS } from '../../../data/products';

@Component({
  selector: 'app-store-home',
  imports: [RouterLink, ProductCard, Loading, Card],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './store-home.html'
})
export class StoreHome {
  private readonly productService = inject(ProductService);

  protected readonly storeCategories: StoreCategory[] = STORE_CATEGORIES;
  protected readonly popularBrands: CricketBrand[] = BRANDS.filter((b) => b.isPopular);
  protected readonly featuredProducts = signal<Product[] | undefined>(undefined);
  protected readonly loadError = signal<string | null>(null);

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.featuredProducts.set(undefined);
    this.loadError.set(null);
    try {
      const featured = await firstValueFrom(this.productService.featured(8));
      this.featuredProducts.set(featured.items);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error, 'Could not load store items.'));
    }
  }

  /** Count genuine items in a category */
  protected getCategoryCount(slug: string): number {
    return PRODUCTS.filter(
      (p) =>
        p.categorySlug === slug ||
        p.categoryName.toLowerCase().replace(/\s+/g, '-') === slug
    ).length;
  }
}
