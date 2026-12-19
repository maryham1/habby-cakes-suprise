import { apiRequest } from "./api";
import type {
  Order,
  OrderListResponse,
  OrderStatus,

} from "../types/order";

export interface OrderFilters {
  page?: number;
  limit?: number;
  status?: OrderStatus | "";
}

export interface AdminOrderSummary {
  paidOrders: number;
  pendingOrders: number;
  processingOrders: number;
  dispatchedOrders: number;
  deliveredOrders: number;
}

export type AdminOrderListResponse = OrderListResponse & {
  summary: AdminOrderSummary;
};

export async function getAdminOrders(
  filters: OrderFilters = {},
): Promise<AdminOrderListResponse> {
  const params = new URLSearchParams();
  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.status) params.set("status", filters.status);

  // The backend always restricts this endpoint to PAID orders.
  return apiRequest<AdminOrderListResponse>(`/admin/orders?${params.toString()}`);
}

export async function getAdminOrderById(
  id: string,
): Promise<{ success: boolean; data: Order }> {
  return apiRequest(`/admin/orders/${id}`);
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<{ success: boolean; message: string; data: Order }> {
  return apiRequest(`/admin/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function deleteAdminOrder(
  id: string,
): Promise<{ success: boolean; message: string }> {
  return apiRequest(`/admin/orders/${id}`, { method: "DELETE" });
}

export interface CreateOrderInput {
  fullName: string;
  email: string;
  phoneNumber: string;
  deliveryAddress: string;
  items: { treatId: string; quantity: number }[];
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: {
    orderId: string;
    trackingCode: string;
    checkoutUrl: string;
    paymentReference: string;
    subtotal: number;
    deliveryFee: number;
    totalAmount: number;
    reservationExpiresAt: string;
  };
}

export async function createGuestOrder(
  input: CreateOrderInput,
): Promise<CreateOrderResponse> {
  return apiRequest<CreateOrderResponse>("/orders", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
