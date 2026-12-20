/**
 * Interactive preview of the Official ROYAL STRIKE-X Tax Invoice
 * Matches the uploaded reference design with centered Customer Support.
 */
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';

interface InvoiceItem {
  sNo: number;
  description: string;
  subtext: string;
  category: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  imageUrl?: string;
}

@Component({
  selector: 'app-invoice-view',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './invoice-view.html'
})
export class InvoiceView {
  private readonly route = inject(ActivatedRoute);

  protected readonly invoiceNo = signal('RSX-2025-0001');
  protected readonly invoiceDate = signal(new Date());

  protected readonly seller = {
    name: 'ROYAL STRIKE-X',
    tagline: 'BOOK YOUR TURF. PLAY YOUR GAME.',
    address: '123 Cricket Arena, Hyderabad, Telangana - 500001',
    phone: '+91 98765 43210',
    email: 'info@royalstrike-x.com',
    website: 'www.royalstrike-x.com',
    customerSupport: '+91 8919931812'
  };

  protected readonly billTo = {
    name: 'John Doe',
    address: '789 Sports Street, Bengaluru, Karnataka - 560001',
    phone: '+91 91234 56789',
    email: 'john.doe@example.com'
  };

  protected readonly paymentInfo = {
    method: 'UPI',
    transactionId: 'UPI20250424124567890',
    date: '24 Apr 2025',
    status: 'Success'
  };

  protected readonly items = signal<InvoiceItem[]>([
    {
      sNo: 1,
      description: 'Royal Arena Turf Booking',
      subtext: '(2 Hours - 24 Apr 2025)',
      category: 'Turf Booking',
      quantity: 1,
      unitPrice: 1600,
      amount: 1600,
      imageUrl: 'images/turfs/turf-1.jpg'
    },
    {
      sNo: 2,
      description: 'MRF Genius Grand Edition',
      subtext: 'English Willow Bat',
      category: 'Cricket Bats',
      quantity: 1,
      unitPrice: 14999,
      amount: 14999,
      imageUrl: 'images/products/mrf-genius-grand-edition-bat.jpg'
    },
    {
      sNo: 3,
      description: 'SG Test Match Ball',
      subtext: 'Red Leather Ball',
      category: 'Cricket Balls',
      quantity: 2,
      unitPrice: 899,
      amount: 1798,
      imageUrl: 'images/products/leather-cricket-ball-3-pack.jpg'
    },
    {
      sNo: 4,
      description: 'SS Player Edition Gloves',
      subtext: 'Batting Gloves',
      category: 'Protective Gear',
      quantity: 1,
      unitPrice: 2499,
      amount: 2499,
      imageUrl: 'images/products/gloves/ss-super-test-batting-gloves.jpg'
    },
    {
      sNo: 5,
      description: 'Shrey Masterclass Helmet',
      subtext: 'Cricket Helmet',
      category: 'Protective Gear',
      quantity: 1,
      unitPrice: 3499,
      amount: 3499,
      imageUrl: 'images/products/helmets/shrey-master-class-air-helmet.jpg'
    }
  ]);

  protected readonly subtotal = computed(() =>
    this.items().reduce((acc, item) => acc + item.amount, 0)
  );
  protected readonly discount = signal(1000);
  protected readonly taxRate = 0.18;
  protected readonly bookingCharges = signal(0);

  protected readonly taxGst = computed(() =>
    Math.round((this.subtotal() - this.discount()) * this.taxRate)
  );

  protected readonly grandTotal = computed(
    () => this.subtotal() - this.discount() + this.taxGst() + this.bookingCharges()
  );

  protected printInvoice(): void {
    window.print();
  }
}
