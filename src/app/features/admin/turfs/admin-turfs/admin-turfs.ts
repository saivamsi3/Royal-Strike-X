/** Admin turf list with search + activate/deactivate. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminTurfService } from '../../../../core/services/admin-turf.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { Turf, TurfListResult } from '../../../../shared/models/turf.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { Loading } from '../../../../shared/components/loading/loading';
import { TurfCard } from '../../../../shared/components/turf-card/turf-card';

/**
 * Admin turf management list: every turf including deactivated ones, with
 * edit links and a soft-delete action (deactivate keeps booking history).
 */
@Component({
  selector: 'app-admin-turfs',
  imports: [CurrencyPipe, RouterLink, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-turfs.html'
})
export class AdminTurfs {
  private readonly adminTurfService = inject(AdminTurfService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly turfs = signal<Turf[] | undefined>(undefined);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly actingTurfId = signal<number | null>(null);

  constructor() {
    void this.loadTurfs();
  }

  protected async loadTurfs(): Promise<void> {
    this.turfs.set(undefined);
    this.loadError.set(null);
    try {
      const result = await new Promise<TurfListResult>((resolve, reject) =>
        this.adminTurfService.list(1, 50).subscribe({ next: resolve, error: reject })
      );
      this.turfs.set(result.items);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    }
  }

  /** Soft delete — the backend deactivates the turf, history is preserved. */
  protected async deactivate(turf: Turf): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Deactivate Turf',
      message: `Deactivate "${turf.name}"? Booking history is preserved.`,
      confirmText: 'Deactivate',
      cancelText: 'Cancel',
      tone: 'warning'
    });
    if (!confirmed) {
      return;
    }
    this.actingTurfId.set(turf.id);
    this.actionError.set(null);
    try {
      await new Promise<unknown>((resolve, reject) =>
        this.adminTurfService.deactivate(turf.id).subscribe({ next: resolve, error: reject })
      );
      this.turfs.update((list) =>
        (list ?? []).map((item) =>
          item.id === turf.id ? { ...item, isActive: false } : item
        )
      );
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.actingTurfId.set(null);
    }
  }
}
