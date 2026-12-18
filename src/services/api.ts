
const API_URL = import.meta.env.VITE_API_URL;

if (!API_URL) {
  throw new Error("VITE_API_URL is not configured in your .env file.");
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem("habby_admin_token");
}

export function setAdminToken(token: string): void {
  sessionStorage.setItem("habby_admin_token", token);
}

export function clearAdminToken(): void {
  sessionStorage.removeItem("habby_admin_token");
}

interface ApiError extends Error {
  status?: number;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAdminToken();

  const headers = new Headers(options.headers);

  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(
      result?.message || "Something went wrong. Please try again."
    ) as ApiError;

    error.status = response.status;
    throw error;
  }

  return result as T;
}
