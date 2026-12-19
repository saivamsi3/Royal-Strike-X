/**
 * Level 2: Brand Selection for a Category
 * When a user selects a category, this page displays:
 * - Breadcrumbs: Home / Store / {Category Name}
 * - Category banner & header with title: "{CATEGORY NAME} — SHOP BY BRAND"
 * - Brand search input to filter brands
 * - Dedicated company cards for every genuine manufacturer that makes equipment in this category
 * - "ALL BRANDS" card to view all products in the category
 */
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { BRANDS, CricketBrand } from '../../../data/brands';
import { STORE_CATEGORIES, StoreCategory } from '../../../data/store-categories';
import { PRODUCTS } from '../../../data/products';

@Component({
  selector: 'app-category-brands',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './category-brands.html'
})
export class CategoryBrands {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  // Read the category slug from the route parameter
  private readonly paramMap = toSignal(this.route.paramMap);

  protected readonly categorySlug = computed(() => {
    return this.paramMap()?.get('category') ?? 'cricket-bats';
  });

  protected readonly category = computed<StoreCategory>(() => {
    const slug = this.categorySlug();
    const found = STORE_CATEGORIES.find((c) => c.slug === slug);
    if (found) {
      return found;
    }
    // Fallback if slug does not match exactly
    return {
      id: 0,
      name: slug.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      slug: slug,
      shortName: slug,
      headline: 'Authentic Cricket Gear',
      description: 'Explore authentic equipment from top manufacturers.',
      imageUrl: 'images/ui/prod-bat-clean.jpg',
      bannerUrl: 'images/ui/promo-banner-store.jpg',
      badge: 'Official Gear'
    };
  });

  protected readonly totalProductsInCategory = computed(() => {
    const slug = this.categorySlug();
    return PRODUCTS.filter(
      (p) =>
        p.categorySlug === slug ||
        p.categoryName.toLowerCase().replace(/\s+/g, '-') === slug
    ).length;
  });

  // Filter brands that genuinely manufacture in this category
  protected readonly availableBrands = computed<CricketBrand[]>(() => {
    const slug = this.categorySlug();
    return BRANDS.filter((b) => b.categories.includes(slug));
  });

  // Brand search query
  protected readonly brandSearch = signal('');

  protected readonly filteredBrands = computed<CricketBrand[]>(() => {
    const query = this.brandSearch().trim().toLowerCase();
    const brands = this.availableBrands();
    if (!query) {
      return brands;
    }
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(query) ||
        b.origin.toLowerCase().includes(query) ||
        b.description.toLowerCase().includes(query)
    );
  });

  protected onSearchInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.brandSearch.set(val);
  }

  protected clearSearch(): void {
    this.brandSearch.set('');
  }

  /** Count how many items we have for a specific brand in this category */
  protected getBrandProductCount(brandName: string): number {
    const slug = this.categorySlug();
    return PRODUCTS.filter(
      (p) =>
        (p.categorySlug === slug || p.categoryName.toLowerCase().replace(/\s+/g, '-') === slug) &&
        p.brand?.toLowerCase() === brandName.toLowerCase()
    ).length;
  }
}
