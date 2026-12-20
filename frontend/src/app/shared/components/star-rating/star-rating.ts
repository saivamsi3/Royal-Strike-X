/** Star display/input component: read-only average or clickable picker (reviews). */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Read-only star display for average ratings and review lists.
 * `value` is 0-5; stars are drawn with unicode glyphs and half steps are
 * rounded to the nearest full/half glyph.
 */
@Component({
  selector: 'app-star-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1"
      [attr.aria-label]="ariaLabel()"
      role="img"
    >
      <span class="inline-flex items-center tracking-tight text-sm">
        @for (star of stars(); track $index) {
          <span [class]="star === 2 ? 'text-amber-400' : 'text-[#303030]'" aria-hidden="true">{{
            star === 2 ? '★' : '☆'
          }}</span>
        }
      </span>
      @if (showValue()) {
        <span class="ml-1 text-xs font-semibold text-[#A3A3A3]">{{ displayValue() }}</span>
      }
    </span>
  `
})
export class StarRating {
  /** Rating 0-5 (null -> 0). */
  readonly value = input<number | null>(null);
  /** Prints the numeric value (e.g. "4.5") after the stars. */
  readonly showValue = input(true);

  protected readonly displayValue = computed(() => {
    const value = this.value();
    return value === null || value === 0 ? 'No reviews' : value.toFixed(1);
  });

  protected readonly ariaLabel = computed(
    () => `Rated ${this.displayValue()} out of 5`
  );

  /** Per-star render code: 2 = filled, 1 = empty. */
  protected readonly stars = computed<number[]>(() => {
    const value = Math.max(0, Math.min(5, this.value() ?? 0));
    const filled = Math.round(value);
    return Array.from({ length: 5 }, (_, index) => (index < filled ? 2 : 1));
  });
}
