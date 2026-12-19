
import { apiRequest, setAdminToken } from "./api";

export type AdminRole = "ADMIN";

export interface Admin {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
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
  activeTreats: number;
  outOfStockTreats: number;
  totalRevenue: number;
}

interface DashboardResponse {
  success: boolean;
  data: DashboardStats;
}

interface AdministratorsResponse {
  success: boolean;
  data: Admin[];
}

export interface CreateAdminInput {
  name: string;
  email: string;
  password: string;
}

interface MessageResponse {
  success: boolean;
  message: string;
}

export async function loginAdmin(
  credentials: AdminLoginInput,
): Promise<Admin> {
  const response = await apiRequest<AdminLoginResponse>("/admin/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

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

/* =========================================================
   ADMINISTRATOR MANAGEMENT
========================================================= */

export async function getAdministrators(): Promise<Admin[]> {
  const response = await apiRequest<AdministratorsResponse>("/admin/admins");

  return response.data;
}

export async function createAdministrator(
  input: CreateAdminInput,
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/admin/admins", {
    method: "POST",
    body: JSON.stringify({
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
    }),
  });
}

/* =========================================================
   PASSWORD MANAGEMENT
========================================================= */

export interface ChangeAdminPasswordInput {
  currentPassword: string;
  newPassword: string;
}

export async function changeAdminPassword(
  input: ChangeAdminPasswordInput,
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/admin/change-password", {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export async function requestAdminPasswordReset(
  email: string,
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/admin/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetAdminPassword(
  token: string,
  newPassword: string,
): Promise<MessageResponse> {
  return apiRequest<MessageResponse>("/admin/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, newPassword }),
  });
}
