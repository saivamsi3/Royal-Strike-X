/** Admin customers: search, stats, deactivate/reactivate with confirm dialogs. */ 
import { ChangeDetectionStrategy, Component, OnDestroy, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { firstValueFrom, Subscription } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { AdminUserService } from '../../../../core/services/admin-user.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { AdminUserSummary } from '../../../../shared/models/dashboard.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { Loading } from '../../../../shared/components/loading/loading';

/**
 * Admin customer management: searchable list with activity stats and a
 * soft deactivate/reactivate switch. Deactivated users cannot sign in;
 * their history is preserved. Admins cannot be deactivated.
 */
@Component({
  selector: 'app-admin-customers',
  imports: [CurrencyPipe, DatePipe, ReactiveFormsModule, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-customers.html'
})
export class AdminCustomers implements OnDestroy {
  private readonly adminUserService = inject(AdminUserService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly search = new FormControl('', { nonNullable: true });
  protected readonly roleFilter = signal<'all' | 'customer' | 'admin'>('all');
  protected readonly roleFilters: ReadonlyArray<'all' | 'customer' | 'admin'> = [
    'all',
    'customer',
    'admin'
  ];

  protected readonly users = signal<AdminUserSummary[]>([]);
  protected readonly total = signal(0);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly actingUserId = signal<number | null>(null);

  private searchTimeout: ReturnType<typeof setTimeout> | null = null;
  private readonly searchSubscription: Subscription;

  constructor() {
    // Debounced search — re-lists as the admin types.
    this.searchSubscription = this.search.valueChanges.subscribe(() => {
      if (this.searchTimeout) {
        clearTimeout(this.searchTimeout);
      }
      this.searchTimeout = setTimeout(() => {
        void this.load();
      }, 300);
    });

    void this.load();
  }

  ngOnDestroy(): void {
    this.searchSubscription.unsubscribe();
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
  }

  protected async setRole(role: 'all' | 'customer' | 'admin'): Promise<void> {
    this.roleFilter.set(role);
    await this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const role = this.roleFilter();
      const result = await firstValueFrom(
        this.adminUserService.list({
          search: this.search.value.trim() === '' ? undefined : this.search.value.trim(),
          role: role === 'all' ? undefined : role,
          limit: 50
        })
      );
      this.users.set(result.items);
      this.total.set(result.total);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected async setActive(user: AdminUserSummary): Promise<void> {
    const next = !user.isActive;
    const confirmText = next
      ? `Re-activate ${user.email}? The account can sign in again.`
      : `Deactivate ${user.email}? The account will no longer be able to sign in. Their bookings and orders are preserved.`;
    const confirmed = await this.confirmDialog.confirm({
      title: next ? 'Re-activate Account' : 'Deactivate Account',
      message: confirmText,
      confirmText: next ? 'Re-activate' : 'Deactivate',
      cancelText: 'Cancel',
      tone: next ? 'primary' : 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.actingUserId.set(user.id);
    this.actionError.set(null);
    try {
      const updated = await firstValueFrom(this.adminUserService.setActive(user.id, next));
      this.users.update((list) =>
        list.map((item) => (item.id === user.id ? { ...item, ...updated } : item))
      );
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.actingUserId.set(null);
    }
  }
}
