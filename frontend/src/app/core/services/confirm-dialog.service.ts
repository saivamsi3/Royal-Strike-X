/** Promise-based confirmation dialog service replacing ugly native window.confirm() popups. */
import { Injectable, signal } from '@angular/core';

export type ConfirmDialogTone = 'danger' | 'warning' | 'primary';

export interface ConfirmDialogOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: ConfirmDialogTone;
}

export interface ConfirmDialogState {
  title: string;
  message: string;
  confirmText: string;
  cancelText: string;
  tone: ConfirmDialogTone;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  readonly state = signal<ConfirmDialogState | null>(null);
  private resolver: ((confirmed: boolean) => void) | null = null;

  /**
   * Opens the styled ROYAL STRIKE-X confirmation modal and resolves to true
   * when confirmed, or false when cancelled / dismissed.
   */
  confirm(options: ConfirmDialogOptions | string): Promise<boolean> {
    if (this.resolver) {
      this.resolver(false);
      this.resolver = null;
    }

    const normalized: ConfirmDialogOptions =
      typeof options === 'string' ? { message: options } : options;

    this.state.set({
      title: normalized.title ?? 'Confirm Action',
      message: normalized.message,
      confirmText: normalized.confirmText ?? 'Confirm',
      cancelText: normalized.cancelText ?? 'Keep & Cancel',
      tone: normalized.tone ?? 'danger'
    });

    return new Promise<boolean>((resolve) => {
      this.resolver = resolve;
    });
  }

  /** Completes the active confirmation prompt and closes the modal. */
  respond(confirmed: boolean): void {
    const currentResolver = this.resolver;
    this.resolver = null;
    this.state.set(null);
    if (currentResolver) {
      currentResolver(confirmed);
    }
  }
}
