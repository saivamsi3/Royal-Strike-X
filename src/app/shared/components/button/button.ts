/** Reusable styled button (variants like primary/secondary/outline/danger). */
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input
} from '@angular/core';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#A31C18] text-white hover:bg-[#b8231e] shadow-md shadow-[#A31C18]/20 hover:shadow-[#A31C18]/40 border border-[#A31C18] active:translate-y-0.5',
  secondary:
    'bg-[#06110C] text-white hover:bg-[#202020] border border-[#303030] hover:border-[#A31C18]/60 active:translate-y-0.5',
  outline:
    'border border-[#303030] bg-[#202020] text-white hover:bg-[#292929] hover:border-[#A31C18] hover:text-white active:translate-y-0.5',
  danger:
    'bg-[#A31C18] text-white hover:bg-[#b8231e] border border-[#A31C18] shadow-md shadow-[#A31C18]/20 active:translate-y-0.5'
};

/** Reusable button with visual variants, loading and disabled states. */
@Component({
  selector: 'app-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      [type]="type()"
      [disabled]="disabled() || loading()"
      [class]="classes()"
      [attr.aria-busy]="loading()"
    >
      @if (loading()) {
        <svg class="h-4 w-4 animate-spin text-white" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      }
      <ng-content />
    </button>
  `
})
export class Button {
  readonly variant = input<ButtonVariant>('primary');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly fullWidth = input(false, { transform: booleanAttribute });

  protected readonly classes = computed(
    () =>
      'inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold tracking-wide ' +
      'transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A31C18] ' +
      'disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none disabled:active:translate-y-0 ' +
      (this.fullWidth() ? 'w-full ' : '') +
      VARIANT_CLASSES[this.variant()]
  );
}
