
export type BookingType =
  | "CAKES"
  | "SURPRISE_DELIVERY"
  | "EVENT_HOSTING"
  | "OTHER";

export interface CreateBookingPayload {
  fullName: string;
  phoneNumber: string;
  bookingType: BookingType;
  otherRequest?: string;
  eventDate?: string;
  eventLocation: string;
  message?: string;
}

export interface BookingResponse {
  success: boolean;
  message: string;
  data?: {
    id: string;
    status: string;
    createdAt: string;
  };
  notificationSent?: boolean;
  errors?: Record<string, string[]>;
}
