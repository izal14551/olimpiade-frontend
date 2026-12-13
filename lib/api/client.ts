import {AUTH_MESSAGES} from "@/lib/i18n/auth";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ??
  "http://localhost:8000";

export interface UniformApiErrorPayload {
  code?: string;
  message?: string;
  fields?: Record<string, string[]>;
  request_id?: string;
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;
  readonly fields: Record<string, string[]>;
  readonly requestId: string | null;

  constructor(params: {
    code: string;
    message: string;
    status: number;
    fields?: Record<string, string[]>;
    requestId?: string | null;
  }) {
    super(params.message);
    this.name = "ApiError";
    this.code = params.code;
    this.status = params.status;
    this.fields = params.fields ?? {};
    this.requestId = params.requestId ?? null;
  }
}

function getCookieValue(name: string): string | null {
  if (typeof document === "undefined") {
    return null;
  }

  const prefix = `${name}=`;
  const parts = document.cookie.split(";");

  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }

  return null;
}

async function ensureCsrfCookie(force = false): Promise<void> {
  if (!force && getCookieValue("XSRF-TOKEN")) {
    return;
  }

  await fetch(`${API_BASE_URL}/sanctum/csrf-cookie`, {
    method: "GET",
    credentials: "include",
    headers: {
      Accept: "application/json",
    },
  });
}

function isMutatingMethod(method: string): boolean {
  return ["POST", "PUT", "PATCH", "DELETE"].includes(method.toUpperCase());
}

export function resolveErrorMessage(code: string, fallback?: string): string {
  return (
    AUTH_MESSAGES.errors[code] ?? fallback ?? AUTH_MESSAGES.errors.UNKNOWN_ERROR
  );
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  hasRetriedCsrf = false,
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();

  if (isMutatingMethod(method)) {
    await ensureCsrfCookie();
  }

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (
    options.body !== undefined &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  if (isMutatingMethod(method)) {
    const xsrfToken = getCookieValue("XSRF-TOKEN");
    if (xsrfToken) {
      headers.set("X-XSRF-TOKEN", xsrfToken);
    }
  }

  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      method,
      headers,
      credentials: "include",
    });
  } catch {
    throw new ApiError({
      code: "NETWORK_ERROR",
      message: AUTH_MESSAGES.errors.NETWORK_ERROR,
      status: 0,
    });
  }

  if (response.status === 419 && isMutatingMethod(method) && !hasRetriedCsrf) {
    await ensureCsrfCookie(true);
    return apiRequest<T>(path, options, true);
  }

  const requestId = response.headers.get("X-Request-Id");
  const contentType = response.headers.get("Content-Type") ?? "";
  const isJson = contentType.includes("application/json");
  const payload: unknown = isJson
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const errorBody = (payload ?? {}) as UniformApiErrorPayload;
    const code = errorBody.code ?? "UNKNOWN_ERROR";
    const message = errorBody.message || resolveErrorMessage(code);

    throw new ApiError({
      code,
      message,
      status: response.status,
      fields: errorBody.fields ?? {},
      requestId: errorBody.request_id ?? requestId,
    });
  }

  return payload as T;
}
