/** Order domain models mirroring the Phase 9 backend API responses. */

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: number;
  orderReference: string;
  userId: number;
  status: OrderStatus;
  totalAmount: number;
  discountAmount: number;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  createdAt: string;
  items: OrderItem[];
}

export interface OrderListResult {
  items: Order[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CheckoutPayload {
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  /** Optional coupon code; the server re-validates it inside the transaction. */
  couponCode?: string | null;
}

/** Human-readable status label; statuses come from the server enum. */
export function orderStatusLabel(status: OrderStatus): string {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'confirmed':
      return 'Confirmed';
    case 'shipped':
      return 'Shipped';
    case 'delivered':
      return 'Delivered';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
}
