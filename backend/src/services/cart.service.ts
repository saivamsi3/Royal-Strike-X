/** Cart rules: stock and product state re-validated server-side on every cart write. */ 
import * as cartRepository from "../database/cart.repository";
import type { CartView } from "../database/cart.repository";

export function getCart(userId: number): Promise<CartView> {
  return cartRepository.getCart(userId);
}

export function addItem(
  userId: number,
  productId: number,
  quantity: number
): Promise<CartView> {
  return cartRepository.addItem(userId, productId, quantity);
}

export function updateItem(
  userId: number,
  itemId: number,
  quantity: number
): Promise<CartView> {
  return cartRepository.updateItem(userId, itemId, quantity);
}

export function removeItem(userId: number, itemId: number): Promise<CartView> {
  return cartRepository.removeItem(userId, itemId);
}

export function clearCart(userId: number): Promise<void> {
  return cartRepository.clearCart(userId);
}
