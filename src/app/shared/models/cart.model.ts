/** Cart domain models mirroring the Phase 9 backend API responses. */

export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  product: {
    name: string;
    slug: string;
    price: number;
    stockQuantity: number;
    isActive: boolean;
    primaryImageUrl: string | null;
  };
  lineTotal: number;
}

export interface CartView {
  items: CartItem[];
  /** null when any line is not purchasable (inactive or over stock). */
  subtotal: number | null;
  itemCount: number;
}
