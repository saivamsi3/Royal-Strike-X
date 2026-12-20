/** Cart page: quantity +/- and remove; blocked lines warn when stock changed. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe, Location } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import { CartView } from '../../../shared/models/cart.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { Loading } from '../../../shared/components/loading/loading';

/**
 * Shopping cart: quantity changes, line removal and the checkout entry.
 * Totals shown here come from the backend; checkout recomputes everything
 * again inside a transaction.
 */
@Component({
  selector: 'app-cart-page',
  imports: [CurrencyPipe, RouterLink, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cart-page.html'
})
export class CartPage {
  private readonly cartService = inject(CartService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);

  /**
   * Back button: returns to the previous page (e.g. a product page).
   * If this page was the first one opened (deep link), go to the store
   * instead of leaving the site.
   */
  protected goBack(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if (state && typeof state.navigationId === 'number' && state.navigationId > 1) {
      this.location.back();
    } else {
      this.router.navigate(['/store']);
    }
  }

  protected readonly cartView = signal<CartView | undefined>(undefined);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly busyItemId = signal<number | null>(null);

  constructor() {
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const cart = await this.toPromise(this.cartService.get());
      this.cartView.set(cart);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    } finally {
      this.loading.set(false);
    }
  }

  protected async changeQuantity(itemId: number, delta: number): Promise<void> {
    const cart = this.cartView();
    const item = cart?.items.find((line) => line.id === itemId);
    if (!item) {
      return;
    }
    const next = item.quantity + delta;
    if (next < 1 || next > 10) {
      return;
    }
    await this.mutate(itemId, () => this.cartService.updateQuantity(itemId, next));
  }

  protected async remove(itemId: number): Promise<void> {
    const item = this.cartView()?.items.find((line) => line.id === itemId);
    const confirmed = await this.confirmDialog.confirm({
      title: 'Remove Item',
      message: item
        ? `Remove "${item.product.name}" from your cart?`
        : 'Remove this item from your cart?',
      confirmText: 'Remove Item',
      cancelText: 'Keep Item',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    await this.mutate(itemId, () => this.cartService.remove(itemId));
  }

  protected purchasable(): boolean {
    return this.cartView()?.subtotal !== null && (this.cartView()?.items.length ?? 0) > 0;
  }

  private async mutate(
    itemId: number,
    action: () => import('rxjs').Observable<import('../../../shared/models/cart.model').CartView>
  ): Promise<void> {
    this.actionError.set(null);
    this.busyItemId.set(itemId);
    try {
      const cart = await this.toPromise(action());
      this.cartView.set(cart);
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
      // Reload so a rejected quantity change reverts to server state.
      void this.load();
    } finally {
      this.busyItemId.set(null);
    }
  }

  private toPromise<T>(observable: import('rxjs').Observable<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => observable.subscribe({ next: resolve, error: reject }));
  }
}
