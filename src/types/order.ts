export type OrderStatus =
  | "PENDING"
  | "PROCESSING"
  | "DISPATCHED"
  | "DELIVERED"
  | "CANCELLED";

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "EXPIRED"
  | "REFUNDED";

export interface OrderItem {
  id: string;
  orderId: string;
  treatId: string | null;
  treatName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  trackingCode: string;

  fullName: string;
  email: string;
  phoneNumber: string;
  deliveryAddress: string;

  subtotal: number;
  deliveryFee: number;
  totalAmount: number;

  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentProvider: "BACHS";

  bachsCheckoutId: string | null;
  checkoutUrl: string | null;
  paymentReference: string | null;

  reservationExpiresAt: string | null;
  stockReleasedAt: string | null;
  paidAt: string | null;

  createdAt: string;
  updatedAt: string;

  items: OrderItem[];
}

export interface OrderListResponse {
  success: boolean;
  data: Order[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}