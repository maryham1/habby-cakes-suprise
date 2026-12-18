
import type {
  CreateBookingPayload,
  BookingResponse,
} from "../types/booking.types";

const API_URL = import.meta.env.VITE_API_URL;

export const createBooking = async (
  payload: CreateBookingPayload
): Promise<BookingResponse> => {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const response = await fetch(`${API_URL}/bookings`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const result: BookingResponse = await response.json();

  if (!response.ok) {
    const validationErrors = result.errors
      ? Object.entries(result.errors)
          .flatMap(([field, messages]) =>
            messages.map((message) => `${field}: ${message}`)
          )
          .join("\n")
      : "";

    throw new Error(
      validationErrors || result.message || "Unable to submit booking."
    );
  }

  return result;
};
