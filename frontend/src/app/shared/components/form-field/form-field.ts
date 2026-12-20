/** Label + input + error text wrapper used by reactive forms. */
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Label + control + validation message wrapper for Reactive Forms controls.
 * Project the form control between the component tags; pass the control's
 * `id` via `forId` so the label is correctly associated.
 */
@Component({
  selector: 'app-form-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-1.5">
      <label [attr.for]="forId()" class="block text-xs font-bold uppercase tracking-wider text-[#A3A3A3]">
        {{ label() }}
      </label>
      <ng-content />
      @if (error()) {
        <p class="text-xs font-semibold text-[#A31C18] flex items-center gap-1" role="alert">
          <svg class="h-3.5 w-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
          </svg>
          <span>{{ error() }}</span>
        </p>
      }
    </div>
  `
})
export class FormField {
  readonly label = input.required<string>();
  readonly forId = input.required<string>();
  readonly error = input<string | undefined>(undefined);
}
