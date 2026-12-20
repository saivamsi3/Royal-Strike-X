/** Admin slot manager per turf: generate, edit price, toggle availability, delete. */ 
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
  untracked
} from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { firstValueFrom } from 'rxjs';
import { AdminTurfService } from '../../../../core/services/admin-turf.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { AdminSlotList, TurfSlot } from '../../../../shared/models/turf-slot.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';

const DURATIONS = [15, 30, 60, 90, 120];

/**
 * Admin slot management for one turf: operating hours config, slot
 * generation (single date or range), and per-slot price/availability/delete.
 */
@Component({
  selector: 'app-admin-turf-slots',
  imports: [CurrencyPipe, RouterLink, Card],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-turf-slots.html'
})
export class AdminTurfSlots {
  private readonly route = inject(ActivatedRoute);
  private readonly adminTurfService = inject(AdminTurfService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly durations = DURATIONS;

  /** Templates cannot call global functions — parse a duration string. */
  protected toDuration(value: string): number {
    const parsed = Number(value);
    return DURATIONS.includes(parsed) ? parsed : 60;
  }

  protected readonly params = toSignal(this.route.paramMap);
  protected readonly turfId = computed(() => Number(this.params()?.get('id') ?? 0));

  protected readonly data = signal<AdminSlotList | undefined>(undefined);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly actionMessage = signal<string | null>(null);

  protected readonly selectedDate = signal(this.todayString());
  protected readonly minDate = this.todayString();

  // Generate form state (defaults come from the turf config once loaded).
  protected readonly genDateFrom = signal('');
  protected readonly genDateTo = signal('');
  protected readonly genStartTime = signal('');
  protected readonly genEndTime = signal('');
  protected readonly genDuration = signal(60);
  protected readonly genPrice = signal('');
  protected readonly generating = signal(false);

  protected readonly editingSlotId = signal<number | null>(null);
  protected readonly editPrice = signal('');
  protected readonly busySlotId = signal<number | null>(null);

  /** Loads slots for the picked date and seeds the generate form defaults
   * from the turf config (once). Both effects run on component init, so the
   * request token keeps the latest response winning. */
  private readonly dateRef = effect(() => {
    const id = this.turfId();
    if (!Number.isInteger(id) || id <= 0) {
      untracked(() => this.loadError.set('Invalid turf id.'));
      return;
    }
    this.selectedDate();
    untracked(() => void this.reload());
  });

  private currentRequest = 0;
  private defaultsSeeded = false;

  protected async reload(): Promise<void> {
    const id = this.turfId();
    if (!Number.isInteger(id) || id <= 0) {
      return;
    }
    const requestId = ++this.currentRequest;
    this.loadError.set(null);
    try {
      const result = await firstValueFrom(
        this.adminTurfService.listSlots(id, this.selectedDate())
      );
      if (requestId !== this.currentRequest) {
        return;
      }
      this.data.set(result);
      if (!this.defaultsSeeded) {
        this.defaultsSeeded = true;
        this.genStartTime.set(result.turf.openTime);
        this.genEndTime.set(result.turf.closeTime);
        this.genDuration.set(result.turf.slotDurationMinutes);
      }
    } catch (error: unknown) {
      if (requestId === this.currentRequest) {
        this.loadError.set(extractApiErrorMessage(error, 'Turf not found.'));
      }
    }
  }

  protected onDateChange(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (value) {
      this.selectedDate.set(value);
    }
  }

  protected async generate(): Promise<void> {
    const id = this.turfId();
    this.actionError.set(null);
    this.actionMessage.set(null);

    const payload: Record<string, string | number> = {};
    if (this.genDateFrom() && this.genDateTo()) {
      payload['dateFrom'] = this.genDateFrom();
      payload['dateTo'] = this.genDateTo();
    } else if (this.genDateFrom()) {
      payload['slotDate'] = this.genDateFrom();
    } else {
      this.actionError.set('Pick a date (or a from/to range) to generate slots.');
      return;
    }
    if (this.genStartTime()) {
      payload['startTime'] = this.genStartTime();
    }
    if (this.genEndTime()) {
      payload['endTime'] = this.genEndTime();
    }
    payload['slotDurationMinutes'] = this.genDuration();
    if (this.genPrice() !== '') {
      payload['pricePerSlot'] = Number(this.genPrice());
    }

    this.generating.set(true);
    try {
      const result = await firstValueFrom(
        this.adminTurfService.generateSlots(id, payload)
      );
      this.actionMessage.set(
        `Generated ${result.created} slot(s). ${result.skipped} existing/overlapping slot(s) skipped.`
      );
      await this.reload();
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.generating.set(false);
    }
  }

  protected startEdit(slot: TurfSlot): void {
    this.editingSlotId.set(slot.id);
    this.editPrice.set(String(slot.price));
  }

  protected cancelEdit(): void {
    this.editingSlotId.set(null);
  }

  protected async saveSlot(slot: TurfSlot): Promise<void> {
    const id = this.turfId();
    const price = Number(this.editPrice());
    if (!Number.isFinite(price) || price < 0) {
      this.actionError.set('Enter a valid price (0 or more).');
      return;
    }
    this.busySlotId.set(slot.id);
    this.actionError.set(null);
    try {
      const updated = await firstValueFrom(
        this.adminTurfService.updateSlot(id, slot.id, { price })
      );
      this.data.update((current) =>
        current
          ? { ...current, slots: current.slots.map((s) => (s.id === updated.id ? updated : s)) }
          : current
      );
      this.editingSlotId.set(null);
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busySlotId.set(null);
    }
  }

  protected async toggleAvailability(slot: TurfSlot): Promise<void> {
    const id = this.turfId();
    this.busySlotId.set(slot.id);
    this.actionError.set(null);
    try {
      const updated = await firstValueFrom(
        this.adminTurfService.updateSlot(id, slot.id, { isAvailable: !slot.isAvailable })
      );
      this.data.update((current) =>
        current
          ? { ...current, slots: current.slots.map((s) => (s.id === updated.id ? updated : s)) }
          : current
      );
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busySlotId.set(null);
    }
  }

  protected async deleteSlot(slot: TurfSlot): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Delete Slot',
      message: `Delete the ${slot.startTime}–${slot.endTime} slot on ${slot.slotDate}?`,
      confirmText: 'Delete Slot',
      cancelText: 'Cancel',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    const id = this.turfId();
    this.busySlotId.set(slot.id);
    this.actionError.set(null);
    try {
      await firstValueFrom(this.adminTurfService.deleteSlot(id, slot.id));
      this.data.update((current) =>
        current ? { ...current, slots: current.slots.filter((s) => s.id !== slot.id) } : current
      );
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busySlotId.set(null);
    }
  }

  private todayString(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }
}
