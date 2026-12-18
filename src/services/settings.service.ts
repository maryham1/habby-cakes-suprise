
import { apiRequest } from "./api";

export interface StoreSettings {
  deliveryFee: number;
  updatedAt?: string;
}

interface SettingsResponse {
  success: boolean;
  data: StoreSettings;
}

interface UpdateSettingsResponse {
  success: boolean;
  message: string;
  data: StoreSettings;
}

export async function getPublicDeliveryFee(): Promise<number> {
  const response = await apiRequest<SettingsResponse>(
    "/settings/delivery-fee",
  );

  return response.data.deliveryFee;
}

export async function getAdminSettings(): Promise<SettingsResponse> {
  return apiRequest<SettingsResponse>("/settings/admin");
}

export async function updateAdminSettings(
  deliveryFee: number,
): Promise<UpdateSettingsResponse> {
  return apiRequest<UpdateSettingsResponse>("/settings/admin", {
    method: "PATCH",
    body: JSON.stringify({ deliveryFee }),
  });
}
