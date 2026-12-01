import type { ApiError } from "@shared/api.types";

const base = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export class ApiRequestError extends Error {
  constructor(readonly status: number, message: string, readonly code?: string, readonly fields?: Record<string, string[]>) {
    super(message);
  }
}

export function apiUrl(path: string) { return base + path; }
export async function apiBlob(path: string, options: RequestInit = {}): Promise<Blob> {
  const response = await fetch(apiUrl(path), { ...options, credentials: 'include', signal: options.signal ?? AbortSignal.timeout(30000) });
  if (!response.ok) {
    if (response.status === 401) window.dispatchEvent(new Event('lms:session-expired'));
    const payload: ApiError | null = await response.json().catch(() => null);
    throw new ApiRequestError(response.status, payload?.error?.message || response.statusText, payload?.error?.code, payload?.error?.fields);
  }
  return response.blob();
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
  const response = await fetch(base + path, { ...options, headers, body, credentials: "include", signal: options.signal ?? AbortSignal.timeout(30000) });
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) window.dispatchEvent(new Event('lms:session-expired'));
    const payload: ApiError | null = await response.json().catch(() => null);
    throw new ApiRequestError(response.status, payload?.error?.message || response.statusText || 'Request failed.', payload?.error?.code, payload?.error?.fields);
  }
  return response.status === 204 ? undefined as T : response.json();
}
