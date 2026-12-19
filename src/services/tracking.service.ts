
import { apiRequest } from "./api";

export interface TrackedOrderItem {
  treatName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface TrackedOrder {
  trackingCode: string;
  status: string;
  paymentStatus: string;
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  createdAt: string;
  paidAt: string | null;
  items: TrackedOrderItem[];
}

interface TrackOrderResponse {
  success: boolean;
  data: TrackedOrder;
}

export async function trackOrder(
  trackingCode: string,
): Promise<TrackedOrder> {
  const code = trackingCode.trim().toUpperCase();

  if (!code) {
    throw new Error("Please enter your tracking code.");
  }

  const response = await apiRequest<TrackOrderResponse>(
    `/orders/track/${encodeURIComponent(code)}`,
  );

  return response.data;
}
