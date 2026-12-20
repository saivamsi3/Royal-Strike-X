/** Reusable reviews block for turf and product pages: list + write/edit form, loads via effect when the target id arrives. */ 
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ReviewService } from '../../../core/services/review.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  Review,
  ReviewListResult,
  ReviewPayload,
  ReviewStats
} from '../../../shared/models/review.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../card/card';
import { StarRating } from '../star-rating/star-rating';
import { Loading } from '../loading/loading';
import { Button } from '../button/button';

/**
 * Reusable reviews block for one turf or one product (Phase 11).
 * Shows the average rating, the review list, and — for signed-in users —
 * the write-review form. Eligibility is enforced by the server
 * (verified booking/order); 403/409 responses are shown as friendly text.
 */
@Component({
  selector: 'app-review-section',
  imports: [DatePipe, Card, StarRating, Loading, Button],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './review-section.html'
})
export class ReviewSection {
  private readonly reviewService = inject(ReviewService);
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Exactly one of these is provided by the parent page. */
  readonly turfId = input<number | null>(null);
  readonly productId = input<number | null>(null);

  protected readonly list = signal<ReviewListResult | undefined>(undefined);
  protected readonly stats = signal<ReviewStats | undefined>(undefined);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);

  // Write form state.
  protected readonly myReview = signal<Review | null>(null);
  protected readonly eligibilityError = signal<string | null>(null);
  protected readonly selectedRating = signal(0);
  protected readonly comment = signal('');
  protected readonly submitting = signal(false);
  protected readonly submitMessage = signal<string | null>(null);
  protected readonly submitError = signal<string | null>(null);
  protected readonly formOpen = signal(false);

  protected readonly isAuthenticated = this.auth.isAuthenticated;

  protected readonly targetParams = computed(() => {
    const turfId = this.turfId();
    if (turfId !== null) {
      return { turfId };
    }
    return { productId: this.productId() ?? 0 };
  });

  constructor() {
    // Inputs are written after construction, so load reacts to them here
    // (the same pattern the detail pages use for route params).
    effect(() => {
      const params = this.targetParams();
      untracked(() => void this.load());
    });
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const result = await firstValueFrom(this.reviewService.list(this.targetParams()));
      this.list.set(result);
      this.stats.set(result.stats);
      if (this.isAuthenticated()) {
        this.myReview.set(await firstValueFrom(this.reviewService.mine(this.targetParams())));
      }
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error, 'Could not load reviews.'));
    } finally {
      this.loading.set(false);
    }
  }

  protected openForm(): void {
    if (!this.isAuthenticated()) {
      void this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }
    const existing = this.myReview();
    this.formOpen.set(true);
    this.submitError.set(null);
    this.submitMessage.set(null);
    this.eligibilityError.set(null);
    if (existing) {
      this.selectedRating.set(existing.rating);
      this.comment.set(existing.comment ?? '');
    } else {
      this.selectedRating.set(5);
      this.comment.set('');
    }
  }

  protected closeForm(): void {
    this.formOpen.set(false);
  }

  protected pickRating(rating: number): void {
    this.selectedRating.set(rating);
  }

  protected onCommentInput(event: Event): void {
    this.comment.set((event.target as HTMLTextAreaElement).value);
  }

  protected async submit(): Promise<void> {
    if (this.selectedRating() < 1 || this.submitting()) {
      return;
    }
    this.submitting.set(true);
    this.submitError.set(null);
    this.submitMessage.set(null);
    const target = this.targetParams();
    const payload: ReviewPayload = {
      ...(target.turfId ? { turfId: target.turfId } : { productId: target.productId }),
      rating: this.selectedRating(),
      ...(this.comment().trim() ? { comment: this.comment().trim() } : {})
    };
    try {
      const existing = this.myReview();
      const review = await firstValueFrom(
        existing
          ? this.reviewService.update(existing.id, payload)
          : this.reviewService.create(payload)
      );
      this.myReview.set(review);
      this.submitMessage.set(
        existing ? 'Review updated. Thank you!' : 'Review posted. Thank you!'
      );
      this.formOpen.set(false);
      setTimeout(() => {
        this.submitMessage.set(null);
      }, 5000);
      await this.load();
    } catch (error: unknown) {
      this.submitError.set(extractApiErrorMessage(error, 'Could not post review. Please try again.'));
    } finally {
      this.submitting.set(false);
    }
  }
}
