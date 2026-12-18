
import { apiRequest } from "./api";
import type { Treat, TreatListResponse } from "../types/treat";

export interface ShopTreatFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}

export async function getShopTreats(
  filters: ShopTreatFilters = {},
): Promise<TreatListResponse> {
  const params = new URLSearchParams();

  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.search) params.set("search", filters.search);

  // The backend expects enum values, not display labels.
  if (filters.category && filters.category !== "All") {
    const category = {
      Cakes: "CAKES",
      Parfait: "PARFAIT",
      Pastries: "PASTRIES",
      Drinks: "DRINKS",
      "Gift Items": "GIFT_ITEMS",
    }[filters.category];

    if (category) params.set("category", category);
  }

  return apiRequest<TreatListResponse>(
    `/treats?${params.toString()}`,
  );
}

export async function getShopTreatById(id: string): Promise<{
  success: boolean;
  data: Treat;
}> {
  return apiRequest(`/treats/${id}`);
}
