
import {
  apiRequest,
  setAdminToken,
} from "./api";

export interface Admin {
  id: string;
  email: string;
  createdAt?: string;
}

export interface AdminLoginInput {
  email: string;
  password: string;
}

interface AdminLoginResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    admin: Admin;
    expiresIn: string;
  };
}

interface AdminProfileResponse {
  success: boolean;
  data: Admin;
}

export interface DashboardStats {
  totalOrders: number;
  paidOrders: number;
  pendingPayments: number;
  pendingFulfilment: number;
  totalTreats: number;
  lowStockTreats: number;
  totalRevenue: number;
}

interface DashboardResponse {
  success: boolean;
  data: DashboardStats;
}

export async function loginAdmin(
  credentials: AdminLoginInput
): Promise<Admin> {
  const response = await apiRequest<AdminLoginResponse>(
    "/admin/login",
    {
      method: "POST",
      body: JSON.stringify(credentials),
    }
  );

  if (!response.data?.token) {
    throw new Error("Login response did not contain an authentication token.");
  }

  setAdminToken(response.data.token);

  return response.data.admin;
}

export async function getAdminProfile(): Promise<Admin> {
  const response = await apiRequest<AdminProfileResponse>("/admin/me");

  return response.data;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const response = await apiRequest<DashboardResponse>("/admin/dashboard");

  return response.data;
}
