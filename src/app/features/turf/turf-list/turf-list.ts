/** Browse turfs: search/city/price filters, sorting, pagination. */ 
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
import { ActivatedRoute, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { TurfService } from '../../../core/services/turf.service';
import { TurfListResult } from '../../../shared/models/turf.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { TurfCard } from '../../../shared/components/turf-card/turf-card';
import { Loading } from '../../../shared/components/loading/loading';
import { Card } from '../../../shared/components/card/card';

const PAGE_SIZE = 9;
const SORT_OPTIONS = ['newest', 'price_asc', 'price_desc'] as const;
type TurfSort = (typeof SORT_OPTIONS)[number];

/**
 * Public turf browsing page. All filters live in the URL (query params), so
 * searches can be shared as links and the browser back button works. The
 * `queryParamMap` is the single source of truth; an effect fetches on change.
 */
@Component({
  selector: 'app-turf-list',
  imports: [ReactiveFormsModule, TurfCard, Loading, Card],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './turf-list.html'
})
export class TurfList {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly fb = inject(NonNullableFormBuilder);

  /**
   * Back button: returns to the previous page (e.g. the home page search).
   * If this page was the first one opened (deep link), go to the home page
   * instead of leaving the site.
   */
  protected goBack(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if (state && typeof state.navigationId === 'number' && state.navigationId > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/']);
    }
  }
  private readonly turfService = inject(TurfService);

  protected readonly sortOptions = SORT_OPTIONS;

  protected readonly filterForm = this.fb.group({
    q: [''],
    city: [''],
    minPrice: [''],
    maxPrice: [''],
    sort: ['newest']
  });

  protected readonly queryParams = toSignal(this.route.queryParamMap);

  protected readonly locations = toSignal(this.turfService.popularLocations(20), {
    initialValue: undefined
  });

  protected readonly result = signal<TurfListResult | undefined>(undefined);
  protected readonly loadError = signal<string | null>(null);
  protected readonly loading = signal(false);
  protected readonly appliedQuery = signal('');
  protected readonly appliedCity = signal('');

  protected readonly totalPages = computed(() => this.result()?.totalPages ?? 1);
  protected readonly currentPage = computed(() => this.result()?.page ?? 1);

  /** Fetches from the API whenever the URL query params change. */
  private readonly fetchRef = effect(() => {
    const params = this.queryParams();
    if (!params) {
      return;
    }
    const q = params.get('q') ?? '';
    const city = params.get('city') ?? '';
    const minPrice = params.get('minPrice') ?? '';
    const maxPrice = params.get('maxPrice') ?? '';
    const sortInput = params.get('sort') ?? 'newest';
    const sort = SORT_OPTIONS.find((option) => option === sortInput) ?? 'newest';
    const page = Math.max(1, Number(params.get('page') ?? '1') || 1);

    // Keep the form in sync with the URL without re-triggering this effect.
    untracked(() => this.filterForm.setValue({ q, city, minPrice, maxPrice, sort }));
    this.appliedQuery.set(q);
    this.appliedCity.set(city);

    void this.fetch({ q, city, minPrice, maxPrice, sort, page });
  });

  /** Monotonic token so only the latest request can write results. */
  private currentRequest = 0;

  protected onSubmit(): void {
    const { q, city, minPrice, maxPrice, sort } = this.filterForm.getRawValue();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.buildQuery({ q, city, minPrice, maxPrice, sort, page: 1 })
    });
  }

  protected onReset(): void {
    void this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }

  protected goToPage(page: number): void {
    const { q, city, minPrice, maxPrice, sort } = this.filterForm.getRawValue();
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: this.buildQuery({ q, city, minPrice, maxPrice, sort, page })
    });
  }

  protected pageNumbers(): number[] {
    const current = this.currentPage();
    const start = Math.max(1, current - 2);
    const end = Math.min(this.totalPages(), start + 4);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }

  private async fetch(query: {
    q: string;
    city: string;
    minPrice: string;
    maxPrice: string;
    sort: TurfSort;
    page: number;
  }): Promise<void> {
    const requestId = ++this.currentRequest;
    this.loading.set(true);
    this.loadError.set(null);

    try {
      const result = await firstValueFrom(
        this.turfService.list({
          search: query.q || undefined,
          city: query.city || undefined,
          minPrice: query.minPrice === '' ? undefined : Number(query.minPrice),
          maxPrice: query.maxPrice === '' ? undefined : Number(query.maxPrice),
          page: query.page,
          limit: PAGE_SIZE,
          sort: query.sort
        })
      );
      if (requestId !== this.currentRequest) {
        return; // A newer request superseded this one.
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
    q: string;
    city: string;
    minPrice: string;
    maxPrice: string;
    sort: string;
    page: number;
  }): Record<string, string> {
    const queryParams: Record<string, string> = {};
    if (values.q) {
      queryParams['q'] = values.q;
    }
    if (values.city) {
      queryParams['city'] = values.city;
    }
    if (values.minPrice) {
      queryParams['minPrice'] = values.minPrice;
    }
    if (values.maxPrice) {
      queryParams['maxPrice'] = values.maxPrice;
    }
    if (values.sort !== 'newest') {
      queryParams['sort'] = values.sort;
    }
    if (values.page > 1) {
      queryParams['page'] = String(values.page);
    }
    return queryParams;
  }
}
