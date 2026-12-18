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
): Promise<{ success: boolean; message: string; data: Treat }> {
  return apiRequest("/treats/admin", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function updateTreat(
  id: string,
  input: Partial<TreatInput>,
): Promise<{ success: boolean; message: string; data: Treat }> {
  return apiRequest(`/treats/admin/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function updateTreatAvailability(
  id: string,
  isActive: boolean,
): Promise<{ success: boolean; message: string; data: Treat }> {
  return apiRequest(`/treats/admin/${id}/availability`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
}

export async function deleteTreat(
  id: string,
): Promise<{ success: boolean; message: string }> {
  return apiRequest(`/treats/admin/${id}`, {
    method: "DELETE",
  });
}