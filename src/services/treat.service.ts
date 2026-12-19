import { apiRequest } from "./api";

import type {
  Treat,
  TreatInput,
  TreatListResponse,
} from "../types/treat";

export interface TreatFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
}

export type StockAdjustment = "ADD" | "REMOVE";

export interface TreatStockHistoryItem {
  id: string;
  treatId: string | null;
  treatName: string;
  adjustment: StockAdjustment;
  quantity: number;
  previousStock: number;
  newStock: number;
  note: string | null;
  createdAt: string;
}

export interface TreatStockHistoryResponse {
  success: boolean;
  data: TreatStockHistoryItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getAdminTreats(
  filters: TreatFilters = {},
): Promise<TreatListResponse> {
  const params = new URLSearchParams();

  if (filters.page) params.set("page", String(filters.page));
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.search) params.set("search", filters.search);
  if (filters.category) params.set("category", filters.category);

  return apiRequest<TreatListResponse>(
    `/treats/admin/all?${params.toString()}`,
  );
}

export async function createTreat(
  input: TreatInput,
): Promise<{
  success: boolean;
  message: string;
  data: Treat;
}> {
  return apiRequest("/treats/admin", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateTreat(
  id: string,
  input: Partial<TreatInput>,
): Promise<{
  success: boolean;
  message: string;
  data: Treat;
}> {
  return apiRequest(`/treats/admin/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function updateTreatAvailability(
  id: string,
  isActive: boolean,
): Promise<{
  success: boolean;
  message: string;
  data: Treat;
}> {
  return apiRequest(`/treats/admin/${id}/availability`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export async function deleteTreat(
  id: string,
): Promise<{
  success: boolean;
  message: string;
}> {
  return apiRequest(`/treats/admin/${id}`, {
    method: "DELETE",
  });
}

export async function adjustTreatStock(
  id: string,
  input: {
    adjustment: StockAdjustment;
    quantity: number;
    note?: string;
  },
): Promise<{
  success: boolean;
  message: string;
  data: Treat;
  history: TreatStockHistoryItem;
}> {
  return apiRequest(`/treats/admin/${id}/stock-adjustments`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function getTreatStockHistory(
  id: string,
  page = 1,
  limit = 50,
): Promise<TreatStockHistoryResponse> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  return apiRequest(
    `/treats/admin/${id}/stock-history?${params.toString()}`,
  );
}