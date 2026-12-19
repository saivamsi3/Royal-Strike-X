/** Order rules: checkout through the big transaction, order access checks, cancellation with restock. */ 
import { ApiError } from "../utils/api-error";
import * as orderRepository from "../database/order.repository";
import type {
  AdminOrderListQuery,
  Order,
  OrderListResult,
  OrderStatus
} from "../database/order.repository";
import type { CheckoutPayload } from "../validators/cart.validators";

export function checkout(userId: number, payload: CheckoutPayload): Promise<Order> {
  return orderRepository.createOrderFromCart(userId, payload);
}

export function listMyOrders(
  userId: number,
  page: number,
  limit: number
): Promise<OrderListResult> {
  return orderRepository.listMyOrders(userId, page, limit);
}

/** Owner or admin may view an order. */
export async function getOrderForViewer(
  orderId: number,
  viewer: { userId: number; role: string }
): Promise<Order> {
  const order = await orderRepository.getOrderById(orderId);
  if (order.userId !== viewer.userId && viewer.role !== "admin") {
    throw ApiError.forbidden("You can only view your own orders.");
  }
  return order;
}

export function listAllOrders(query: AdminOrderListQuery): Promise<OrderListResult> {
  return orderRepository.listAllOrders(query);
}

export function updateOrderStatus(orderId: number, status: OrderStatus): Promise<Order> {
  return orderRepository.updateOrderStatus(orderId, status);
}

export function cancelMyOrder(userId: number, orderId: number): Promise<Order> {
  return orderRepository.cancelMyOrder(userId, orderId);
}
