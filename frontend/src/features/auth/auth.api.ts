import type { AuthResponse, LoginRequest, RegisterRequest } from "@shared/api.types";
import { api } from "@/lib/api";

export async function fetchCurrentUser() {
  const response = await api<AuthResponse>("/auth/me");
  return response.data.user;
}

export async function loginRequest(body: LoginRequest) {
  const response = await api<AuthResponse>("/auth/login", { method: "POST", body });
  return response.data.user;
}

export async function registerRequest(body: RegisterRequest) {
  const response = await api<AuthResponse>("/auth/register", { method: "POST", body });
  return response.data.user;
}

/** Returns 204 with no body. */
export function logoutRequest() {
  return api<void>("/auth/logout", { method: "POST" });
}
