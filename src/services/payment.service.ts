
import { apiRequest } from "./api";

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  data: {
    reference: string;
    status: "PAID";
  };
}

export async function verifyPayment(
  reference: string,
): Promise<VerifyPaymentResponse> {
  const params = new URLSearchParams({ reference });

  return apiRequest<VerifyPaymentResponse>(
    `/payments/verify?${params.toString()}`,
  );
}
