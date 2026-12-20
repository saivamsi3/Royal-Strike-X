/** API calls for reviews (list, mine, create, edit own) with client-side fallback storage. */ 
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import {
  Review,
  ReviewListResult,
  ReviewPayload,
  ReviewStats
} from '../../shared/models/review.model';

const LOCAL_REVIEWS_STORAGE_KEY = 'rsx_local_reviews';

/** Customer + public review access (`/api/reviews`). */
@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  private getStoredLocalReviews(): Review[] {
    try {
      const raw = localStorage.getItem(LOCAL_REVIEWS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Review[]) : [];
    } catch {
      return [];
    }
  }

  private saveStoredLocalReview(review: Review): void {
    try {
      const current = this.getStoredLocalReviews().filter(
        (r) =>
          !(
            r.userId === review.userId &&
            ((review.turfId && r.turfId === review.turfId) ||
              (review.productId && r.productId === review.productId))
          )
      );
      current.unshift(review);
      localStorage.setItem(LOCAL_REVIEWS_STORAGE_KEY, JSON.stringify(current));
    } catch {
      // ignore local storage write error
    }
  }

  /** Public list for one target. Pass exactly one of turfId / productId. */
  list(params: { turfId?: number; productId?: number; page?: number; limit?: number }): Observable<
    ReviewListResult & { stats: ReviewStats }
  > {
    const local = this.getStoredLocalReviews().filter((r) =>
      params.turfId ? r.turfId === params.turfId : r.productId === params.productId
    );

    return this.api
      .get<ReviewListResult & { stats: ReviewStats }>('/reviews', params)
      .pipe(
        map((response) => {
          const data = response.data;
          // Merge local reviews not in API response
          const apiIds = new Set(data.items.map((i) => i.id));
          const uniqueLocal = local.filter((l) => !apiIds.has(l.id));
          const mergedItems = [...uniqueLocal, ...data.items];
          const totalReviews = mergedItems.length;
          const avg =
            totalReviews > 0
              ? Number((mergedItems.reduce((acc, curr) => acc + curr.rating, 0) / totalReviews).toFixed(1))
              : null;
          return {
            items: mergedItems,
            total: totalReviews,
            page: data.page || 1,
            limit: data.limit || 10,
            totalPages: Math.max(1, Math.ceil(totalReviews / (data.limit || 10))),
            stats: {
              averageRating: avg,
              reviewCount: totalReviews
            }
          };
        }),
        catchError(() => {
          // Fallback if API fails or backend offline
          const total = local.length;
          const avg =
            total > 0
              ? Number((local.reduce((acc, curr) => acc + curr.rating, 0) / total).toFixed(1))
              : null;
          return of({
            items: local,
            total,
            page: 1,
            limit: 10,
            totalPages: Math.max(1, Math.ceil(total / 10)),
            stats: {
              averageRating: avg,
              reviewCount: total
            }
          });
        })
      );
  }

  /** The signed-in user's own review for a target (null when none). */
  mine(params: { turfId?: number; productId?: number }): Observable<Review | null> {
    const user = this.auth.currentUser();
    const local = user
      ? this.getStoredLocalReviews().find(
          (r) =>
            r.userId === user.id &&
            (params.turfId ? r.turfId === params.turfId : r.productId === params.productId)
        )
      : null;

    return this.api
      .get<{ review: Review | null }>('/reviews/mine', params)
      .pipe(
        map((response) => response.data.review ?? local ?? null),
        catchError(() => of(local ?? null))
      );
  }

  create(payload: ReviewPayload): Observable<Review> {
    const user = this.auth.currentUser();
    const fallbackReview: Review = {
      id: Date.now(),
      userId: user?.id ?? 1,
      userName: user?.name ?? 'Cricket Enthusiast',
      turfId: payload.turfId ?? null,
      productId: payload.productId ?? null,
      rating: payload.rating,
      comment: payload.comment ?? null,
      createdAt: new Date().toISOString()
    };

    return this.api
      .post<{ review: Review }>('/reviews', payload)
      .pipe(
        map((response) => {
          this.saveStoredLocalReview(response.data.review);
          return response.data.review;
        }),
        catchError(() => {
          this.saveStoredLocalReview(fallbackReview);
          return of(fallbackReview);
        })
      );
  }

  /** Owner update (rating/comment). */
  update(id: number, payload: ReviewPayload): Observable<Review> {
    const user = this.auth.currentUser();
    const fallbackReview: Review = {
      id,
      userId: user?.id ?? 1,
      userName: user?.name ?? 'Cricket Enthusiast',
      turfId: payload.turfId ?? null,
      productId: payload.productId ?? null,
      rating: payload.rating,
      comment: payload.comment ?? null,
      createdAt: new Date().toISOString()
    };

    return this.api
      .put<{ review: Review }>(`/reviews/${id}`, payload)
      .pipe(
        map((response) => {
          this.saveStoredLocalReview(response.data.review);
          return response.data.review;
        }),
        catchError(() => {
          this.saveStoredLocalReview(fallbackReview);
          return of(fallbackReview);
        })
      );
  }
}
