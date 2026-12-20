/** Reusable card container with optional title. */
import {
  ChangeDetectionStrategy,
  Component,
  booleanAttribute,
  computed,
  input
} from '@angular/core';

/** Surface card used for content panels across the app. */
@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div [class]="panelClasses()">
      <ng-content />
    </div>
  `
})
export class Card {
  readonly padded = input(true, { transform: booleanAttribute });

  protected readonly panelClasses = computed(
    () =>
      'rounded-2xl border border-[#303030] bg-[#202020] text-white shadow-xl shadow-black/40 relative overflow-hidden' +
      (this.padded() ? ' p-6' : '')
  );
}
