/**
 * Product listing (Level 3): Displays products based on category and brand selection,
 * supporting 3-level navigation:
 * Level 1: Category selection
 * Level 2: Brand selection (or "All Brands")
 * Level 3: Products matching category & brand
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
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Location } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { ProductCategory, ProductListResult, SubCategory } from '../../../shared/models/product.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { ProductCard } from '../../../shared/components/product-card/product-card';
import { Loading } from '../../../shared/components/loading/loading';
import { Card } from '../../../shared/components/card/card';
import { BRANDS, CricketBrand } from '../../../data/brands';
import { STORE_CATEGORIES, StoreCategory } from '../../../data/store-categories';
import { PRODUCTS } from '../../../data/products';

const PAGE_SIZE = 9;
const SORT_OPTIONS = ['newest', 'price_asc', 'price_desc', 'name'] as const;
type ProductSort = (typeof SORT_OPTIONS)[number];

@Component({
  selector: 'app-product-list',
  imports: [ReactiveFormsModule, RouterLink, ProductCard, Loading, Card],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-list.html'
})
export class ProductList {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly productService = inject(ProductService);

  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly allBrands: CricketBrand[] = BRANDS;
  protected readonly storeCategories: StoreCategory[] = STORE_CATEGORIES;

  protected readonly filterForm = this.fb.group({
    search: [''],
    category: [''],
    subCategory: [''],
    brand: [''],
    minPrice: [''],
    maxPrice: [''],
    inStock: [false],
    sort: ['newest']
  });

  protected readonly queryParams = toSignal(this.route.queryParamMap);
  protected readonly routeParams = toSignal(this.route.paramMap);

  protected readonly categories = toSignal(this.productService.categories(), {
    initialValue: undefined
  });

  protected readonly result = signal<ProductListResult | undefined>(undefined);
  protected readonly loadError = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly appliedSearch = signal('');
  protected readonly appliedCategory = signal('');
  protected readonly appliedSubCategory = signal('');
  protected readonly appliedBrand = signal('');

  /** Current Category Object */
  protected readonly currentCategory = computed<StoreCategory | null>(() => {
    const slug = this.appliedCategory();
    if (!slug) return null;
    return STORE_CATEGORIES.find((c) => c.slug === slug) ?? null;
  });

  /** Brands relevant to this category */
  protected readonly relevantBrands = computed<CricketBrand[]>(() => {
    const catSlug = this.appliedCategory();
    if (!catSlug) return BRANDS;
    return BRANDS.filter((b) => b.categories.includes(catSlug));
  });

  protected readonly totalPages = computed(() => this.result()?.totalPages ?? 1);
  protected readonly currentPage = computed(() => this.result()?.page ?? 1);

  protected goBack(): void {
    const cat = this.appliedCategory();
    if (cat) {
      void this.router.navigate(['/store/category', cat]);
    } else {
      void this.router.navigate(['/store']);
    }
  }

  /** Synchronizes state with route parameters and query params */
  private readonly fetchRef = effect(() => {
    const qParams = this.queryParams();
    const rParams = this.routeParams();
    if (!qParams && !rParams) {
      return;
    }

    // Category can come from route /store/category/:category or query ?category=...
    const routeCategory = rParams?.get('category') ?? '';
    const routeBrandParam = rParams?.get('brand') ?? '';

    const category = routeCategory || (qParams?.get('category') ?? '');

    // Brand can be from route or query params; 'all-brands' means show all
    let brand = qParams?.get('brand') ?? '';
    if (routeBrandParam && routeBrandParam !== 'all-brands') {
      const matchedBrand = BRANDS.find((b) => b.slug === routeBrandParam);
      brand = matchedBrand ? matchedBrand.name : routeBrandParam;
    }

    const search = qParams?.get('search') ?? '';
    const subCategory = qParams?.get('subCategory') ?? '';
    const minPrice = qParams?.get('minPrice') ?? '';
    const maxPrice = qParams?.get('maxPrice') ?? '';
    const inStock = qParams?.get('inStock') === 'true';
    const sortInput = qParams?.get('sort') ?? 'newest';
    const sort = SORT_OPTIONS.find((option) => option === sortInput) ?? 'newest';
    const page = Math.max(1, Number(qParams?.get('page') ?? '1') || 1);

    untracked(() =>
      this.filterForm.setValue({ search, category, subCategory, brand, minPrice, maxPrice, inStock, sort })
    );
    this.appliedSearch.set(search);
    this.appliedCategory.set(category);
    this.appliedSubCategory.set(subCategory);
    this.appliedBrand.set(brand);

    void this.fetch({ search, category, subCategory, brand, minPrice, maxPrice, inStock, sort, page });
  });

  private currentRequest = 0;

  protected onSubmit(): void {
    const value = this.filterForm.getRawValue();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.buildQuery({ ...value, page: 1 })
    });
  }

  protected onReset(): void {
    const cat = this.appliedCategory();
    if (cat) {
      void this.router.navigate(['/store/category', cat, 'all-brands']);
    } else {
      void this.router.navigate(['/store/products']);
    }
  }

  protected selectBrand(brandName: string): void {
    const current = this.filterForm.controls.brand.value;
    const newBrand = current.toLowerCase() === brandName.toLowerCase() ? '' : brandName;
    this.filterForm.patchValue({ brand: newBrand });
    this.onSubmit();
  }

  protected goToPage(page: number): void {
    const value = this.filterForm.getRawValue();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.buildQuery({ ...value, page })
    });
  }

  protected pageNumbers(): number[] {
    const current = this.currentPage();
    const start = Math.max(1, current - 2);
    const end = Math.min(this.totalPages(), start + 4);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }

  protected categoryName(): string {
    const slug = this.appliedCategory();
    const cat = STORE_CATEGORIES.find((c) => c.slug === slug);
    return cat ? cat.name : slug.replace(/-/g, ' ');
  }

  private async fetch(query: {
    search: string;
    category: string;
    subCategory: string;
    brand: string;
    minPrice: string;
    maxPrice: string;
    inStock: boolean;
    sort: ProductSort;
    page: number;
  }): Promise<void> {
    const requestId = ++this.currentRequest;
    this.loading.set(true);
    this.loadError.set(null);

    try {
      const result = await firstValueFrom(
        this.productService.list({
          search: query.search || undefined,
          category: query.category || undefined,
          subCategory: query.subCategory || undefined,
          brand: query.brand || undefined,
          minPrice: query.minPrice === '' ? undefined : Number(query.minPrice),
          maxPrice: query.maxPrice === '' ? undefined : Number(query.maxPrice),
          inStock: query.inStock || undefined,
          page: query.page,
          limit: PAGE_SIZE,
          sort: query.sort
        })
      );
      if (requestId !== this.currentRequest) {
        return;
      }
      this.result.set(result);
    } catch (error: unknown) {
      if (requestId !== this.currentRequest) {
        return;
      }
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      if (requestId === this.currentRequest) {
        this.loading.set(false);
      }
    }
  }

  private buildQuery(values: {
    search: string;
    category: string;
    subCategory: string;
    brand: string;
    minPrice: string;
    maxPrice: string;
    inStock: boolean;
    sort: string;
    page: number;
  }): Record<string, string> {
    const queryParams: Record<string, string> = {};
    if (values.search.trim()) {
      queryParams['search'] = values.search.trim();
    }
    if (values.category) {
      queryParams['category'] = values.category;
    }
    if (values.subCategory) {
      queryParams['subCategory'] = values.subCategory;
    }
    if (values.brand.trim()) {
      queryParams['brand'] = values.brand.trim();
    }
    if (values.minPrice) {
      queryParams['minPrice'] = values.minPrice;
    }
    if (values.maxPrice) {
      queryParams['maxPrice'] = values.maxPrice;
    }
    if (values.inStock) {
      queryParams['inStock'] = 'true';
    }
    if (values.sort && values.sort !== 'newest') {
      queryParams['sort'] = values.sort;
    }
    if (values.page > 1) {
      queryParams['page'] = String(values.page);
    }
    return queryParams;
  }
}
