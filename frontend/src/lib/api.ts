import type { ApiError } from "@shared/api.types";

const base = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export class ApiRequestError extends Error {
  constructor(readonly status: number, message: string, readonly code?: string, readonly fields?: Record<string, string[]>) {
    super(message);
  }
}

/** Absolute API URL, e.g. for a link the browser opens itself (the session cookie still applies). */
export function apiUrl(path: string): string {
  return base + path;
}

async function toApiError(response: Response): Promise<ApiRequestError> {
  const payload: ApiError | null = await response.json().catch(() => null);
  return new ApiRequestError(response.status, payload?.error?.message || response.statusText, payload?.error?.code, payload?.error?.fields);
}

export async function api<T>(path: string, options: Omit<RequestInit, "body"> & { body?: unknown } = {}): Promise<T> {
  const headers = new Headers(options.headers);
  let body: BodyInit | undefined;
  if (options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }
  const response = await fetch(apiUrl(path), { ...options, headers, body, credentials: "include" });
  if (!response.ok) throw await toApiError(response);
  return response.status === 204 ? undefined as T : response.json();
}

/** GET a binary response such as a PDF; failures throw ApiRequestError like api(). */
export async function apiBlob(path: string, options: RequestInit = {}): Promise<Blob> {
  const response = await fetch(apiUrl(path), { ...options, credentials: "include" });
  if (!response.ok) throw await toApiError(response);
  return response.blob();
}
