/** Styled dark-arena confirmation modal mounted globally in App to replace native browser confirm(). */
import { ChangeDetectionStrategy, Component, HostListener, inject } from '@angular/core';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (dialog.state(); as modal) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-[fadeIn_150ms_ease-out]"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="'confirm-dialog-title'"
        (click)="dialog.respond(false)"
      >
        <div
          class="relative w-full max-w-md overflow-hidden rounded-3xl border border-[#333333] bg-[#1C1C1C] shadow-2xl shadow-black/80 animate-[scaleIn_160ms_ease-out]"
          (click)="$event.stopPropagation()"
        >
          <!-- Top Accent Bar -->
          <div
            class="h-1.5 w-full"
            [class]="
              modal.tone === 'warning'
                ? 'bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600'
                : modal.tone === 'primary'
                  ? 'bg-gradient-to-r from-[#06110C] via-emerald-500 to-[#06110C]'
                  : 'bg-gradient-to-r from-[#6E110E] via-[#A31C18] to-[#6E110E]'
            "
          ></div>

          <div class="p-6 sm:p-7">
            <!-- Icon & Heading -->
            <div class="flex items-start gap-4">
              <div
                class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border"
                [class]="
                  modal.tone === 'warning'
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-400'
                    : modal.tone === 'primary'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : 'border-[#A31C18]/40 bg-[#A31C18]/15 text-[#E53935]'
                "
              >
                @if (modal.tone === 'primary') {
                  <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                } @else {
                  <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                  </svg>
                }
              </div>

              <div class="min-w-0 flex-1">
                <span class="font-heading text-[11px] font-bold uppercase tracking-widest text-[#A31C18]">
                  Royal Strike-X
                </span>
                <h2
                  id="confirm-dialog-title"
                  class="mt-0.5 font-heading text-2xl font-extrabold uppercase tracking-wide text-white"
                >
                  {{ modal.title }}
                </h2>
                <p class="mt-2.5 text-sm leading-relaxed text-[#B5B5B5]">
                  {{ modal.message }}
                </p>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                (click)="dialog.respond(false)"
                class="rounded-xl border border-[#383838] bg-[#252525] px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-wider text-neutral-300 transition-all hover:border-[#4A4A4A] hover:bg-[#303030] hover:text-white focus:outline-none focus:ring-2 focus:ring-neutral-500"
              >
                {{ modal.cancelText }}
              </button>
              <button
                type="button"
                (click)="dialog.respond(true)"
                class="rounded-xl px-6 py-2.5 font-heading text-xs font-bold uppercase tracking-wider text-white shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#1C1C1C]"
                [class]="
                  modal.tone === 'warning'
                    ? 'bg-amber-600 shadow-amber-600/25 hover:bg-amber-500 focus:ring-amber-500'
                    : modal.tone === 'primary'
                      ? 'bg-emerald-700 shadow-emerald-700/25 hover:bg-emerald-600 focus:ring-emerald-500'
                      : 'bg-[#A31C18] shadow-[#A31C18]/30 hover:bg-[#b8231e] focus:ring-[#A31C18]'
                "
              >
                {{ modal.confirmText }}
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: `
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.95) translateY(6px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
  `
})
export class ConfirmDialog {
  protected readonly dialog = inject(ConfirmDialogService);

  @HostListener('document:keydown.escape')
  protected onEscape(): void {
    if (this.dialog.state()) {
      this.dialog.respond(false);
    }
  }
}
