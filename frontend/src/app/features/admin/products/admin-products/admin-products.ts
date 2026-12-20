/** Admin product list with search + activate/deactivate. */ 
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminProductService } from '../../../../core/services/admin-product.service';
import { ConfirmDialogService } from '../../../../core/services/confirm-dialog.service';
import { Product, ProductListResult } from '../../../../shared/models/product.model';
import { extractApiErrorMessage } from '../../../../shared/utils/api.utils';
import { Card } from '../../../../shared/components/card/card';
import { Loading } from '../../../../shared/components/loading/loading';

/**
 * Admin product management list: every product including deactivated ones,
 * with edit links and a soft-delete action (deactivate keeps order history).
 */
@Component({
  selector: 'app-admin-products',
  imports: [CurrencyPipe, RouterLink, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-products.html'
})
export class AdminProducts {
  private readonly adminProductService = inject(AdminProductService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly products = signal<Product[] | undefined>(undefined);
  protected readonly loadError = signal<string | null>(null);
  protected readonly actionError = signal<string | null>(null);
  protected readonly actingProductId = signal<number | null>(null);

  constructor() {
    void this.loadProducts();
  }

  protected async loadProducts(): Promise<void> {
    this.products.set(undefined);
    this.loadError.set(null);
    try {
      const result = await new Promise<ProductListResult>((resolve, reject) =>
        this.adminProductService.list(1, 50).subscribe({ next: resolve, error: reject })
      );
      this.products.set(result.items);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error));
    }
  }

  /** Soft delete — the backend deactivates the product, order history is kept. */
  protected async deactivate(product: Product): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Deactivate Product',
      message: `Deactivate "${product.name}"? Order history is preserved.`,
      confirmText: 'Deactivate',
      cancelText: 'Cancel',
      tone: 'warning'
    });
    if (!confirmed) {
      return;
    }
    this.actingProductId.set(product.id);
    this.actionError.set(null);
    try {
      await new Promise<unknown>((resolve, reject) =>
        this.adminProductService.deactivate(product.id).subscribe({ next: resolve, error: reject })
      );
      this.products.update((list) =>
        (list ?? []).map((item) =>
          item.id === product.id ? { ...item, isActive: false } : item
        )
      );
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.actingProductId.set(null);
    }
  }
}
