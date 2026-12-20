/** One order: confirmation banner, items/discount/total, Pay now (pending), cancel, PDF invoice. */ 
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { OrderService } from '../../../core/services/order.service';
import { PaymentService } from '../../../core/services/payment.service';
import { ConfirmDialogService } from '../../../core/services/confirm-dialog.service';
import {
  Order,
  orderStatusLabel
} from '../../../shared/models/order.model';
import type { PaymentSession } from '../../../shared/models/payment.model';
import { extractApiErrorMessage } from '../../../shared/utils/api.utils';
import { Card } from '../../../shared/components/card/card';
import { Loading } from '../../../shared/components/loading/loading';

/** Order confirmation / detail view. `?placed=1` shows the success banner. */
@Component({
  selector: 'app-order-detail',
  imports: [CurrencyPipe, DatePipe, RouterLink, Card, Loading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './order-detail.html'
})
export class OrderDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);
  private readonly paymentService = inject(PaymentService);
  private readonly confirmDialog = inject(ConfirmDialogService);

  protected readonly order = signal<Order | undefined>(undefined);
  protected readonly loading = signal(true);
  protected readonly loadError = signal<string | null>(null);
  protected readonly justPlaced = signal(false);
  protected readonly busy = signal(false);
  protected readonly actionError = signal<string | null>(null);

  protected readonly statusLabel = orderStatusLabel;

  // ---- Online payment (Phase 11) ----
  protected readonly paying = signal(false);
  protected readonly payMessage = signal<string | null>(null);

  /** Whether the browser's Razorpay SDK (checkout.js) is available. */
  private get hasRazorpaySdk(): boolean {
    return 'Razorpay' in window;
  }

  protected readonly statusClass = computed(() => {
    const status = this.order()?.status;
    switch (status) {
      case 'pending':
        return 'border border-amber-500/40 bg-amber-500/15 text-amber-300';
      case 'confirmed':
        return 'border border-emerald-500/40 bg-emerald-500/15 text-emerald-400 shadow-sm shadow-emerald-500/20';
      case 'shipped':
        return 'border border-sky-500/40 bg-sky-500/15 text-sky-300 shadow-sm shadow-sky-500/20';
      case 'delivered':
        return 'border border-green-500/40 bg-green-500/20 text-green-300';
      case 'cancelled':
        return 'border border-[#A31C18]/40 bg-[#A31C18]/20 text-[#ff4d4d]';
      default:
        return 'border border-[#303030] bg-[#202020] text-zinc-300';
    }
  });

  constructor() {
    this.justPlaced.set(this.route.snapshot.queryParamMap.get('placed') === '1');
    void this.load();
  }

  protected async load(): Promise<void> {
    this.loading.set(true);
    this.loadError.set(null);
    try {
      const id = Number(this.route.snapshot.paramMap.get('id'));
      const order = await firstValueFrom(this.orderService.getById(id));
      this.order.set(order);
    } catch (error: unknown) {
      this.loadError.set(extractApiErrorMessage(error, 'Order not found.'));
    } finally {
      this.loading.set(false);
    }
  }

  protected async cancel(): Promise<void> {
    const order = this.order();
    if (!order) {
      return;
    }
    const confirmed = await this.confirmDialog.confirm({
      title: 'Cancel Order',
      message: `Cancel order ${order.orderReference}? The items will return to stock.`,
      confirmText: 'Yes, Cancel Order',
      cancelText: 'Keep Order',
      tone: 'danger'
    });
    if (!confirmed) {
      return;
    }
    this.busy.set(true);
    this.actionError.set(null);
    try {
      const updated = await firstValueFrom(this.orderService.cancel(order.id));
      this.order.set(updated);
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }

  // ---- Online payment (Phase 11) ----

  /**
   * Pay now: creates a payment session for the pending order. With a real
   * gateway session and checkout.js loaded, the Razorpay popup opens and the
   * handler posts the result to /verify. Local dev sessions skip the popup
   * and verify server-side directly.
   */
  protected async payNow(): Promise<void> {
    const order = this.order();
    if (!order || this.paying()) {
      return;
    }
    this.paying.set(true);
    this.actionError.set(null);
    this.payMessage.set(null);
    try {
      const session = await firstValueFrom(this.paymentService.createSession(order.id));
      if (session.localSession) {
        // Dev gateway: the backend created a local session; verification runs
        // server-side with the same signature pipeline.
        const result = await firstValueFrom(
          this.paymentService.verify({
            orderId: order.id,
            razorpayOrderId: session.providerOrderId,
            razorpayPaymentId: `pay_local_${Date.now().toString(36)}`,
            razorpaySignature: 'local'
          })
        );
        this.order.set(result.order);
        this.payMessage.set('Payment verified. Your order is confirmed!');
        return;
      }
      if (!this.hasRazorpaySdk) {
        await this.loadRazorpaySdk();
      }
      this.openRazorpayCheckout(session, order.id);
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error, 'Payment could not be started.'));
    } finally {
      this.paying.set(false);
    }
  }

  /** Injects https://checkout.razorpay.com/v1/checkout.js once. */
  private loadRazorpaySdk(): Promise<void> {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load the payment gateway.'));
      document.body.appendChild(script);
    });
  }

  private openRazorpayCheckout(session: PaymentSession, orderId: number): void {
    const razorpay = (window as unknown as {
      Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
    }).Razorpay;
    if (!razorpay) {
      this.actionError.set('The payment gateway could not be loaded. Please try again.');
      return;
    }
    const checkout = new razorpay({
      key: session.keyId,
      amount: session.amount,
      currency: session.currency,
      name: 'ROYAL STRIKE-X',
      description: `Order ${session.orderReference}`,
      order_id: session.providerOrderId,
      handler: async (response: {
        razorpay_order_id: string;
        razorpay_payment_id: string;
        razorpay_signature: string;
      }) => {
        try {
          const result = await firstValueFrom(
            this.paymentService.verify({
              orderId,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature
            })
          );
          this.order.set(result.order);
          this.payMessage.set('Payment verified. Your order is confirmed!');
        } catch (error: unknown) {
          this.actionError.set(extractApiErrorMessage(error, 'Payment verification failed.'));
        }
      },
      modal: {
        ondismiss: () => {
          this.payMessage.set('Payment window closed before completing. You can pay again.');
        }
      }
    });
    checkout.open();
  }

  /** Downloads the PDF invoice as an authenticated blob and saves it. */
  protected async downloadInvoice(): Promise<void> {
    const order = this.order();
    if (!order) {
      return;
    }
    this.actionError.set(null);
    this.busy.set(true);
    try {
      const blob = await firstValueFrom(this.orderService.downloadInvoice(order.id));
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `invoice-${order.orderReference}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error: unknown) {
      this.actionError.set(extractApiErrorMessage(error, 'The invoice could not be downloaded.'));
    } finally {
      this.busy.set(false);
    }
  }
}
