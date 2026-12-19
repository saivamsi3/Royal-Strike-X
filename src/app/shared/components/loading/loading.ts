/** Spinner shown while data is loading. */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

const SIZE_CLASSES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-10 w-10'
} as const;

/** Loading indicator with an accessible label (design.md interaction states). */
@Component({
  selector: 'app-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="status" class="flex items-center justify-center gap-3 text-[#A3A3A3] py-4">
      <svg
        [class]="sizeClass"
        class="animate-spin text-[#A31C18]"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <circle class="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
        <path
          class="opacity-90"
          fill="currentColor"
          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
        />
      </svg>
      <span class="text-sm font-medium tracking-wide">{{ label() }}</span>
      <span class="sr-only">{{ label() }}</span>
    </div>
  `
})
export class Loading {
  readonly size = input<keyof typeof SIZE_CLASSES>('md');
  readonly label = input('Loading…');

  protected get sizeClass(): string {
    return SIZE_CLASSES[this.size()];
  }
}
