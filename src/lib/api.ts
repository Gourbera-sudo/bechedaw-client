export const API_URL =
  (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  details?: { path?: string; message: string }[];
  constructor(
    status: number,
    message: string,
    details?: { path?: string; message: string }[],
  ) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

let cachedToken: { token: string; expiresAt: number } | null = null;

function decodeExpiry(token: string): number {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    ) as { exp?: number };
    return decoded.exp ? decoded.exp * 1000 : Date.now() + 5 * 60 * 1000;
  } catch {
    return Date.now() + 5 * 60 * 1000;
  }
}

export async function getAuthToken(force = false): Promise<string | null> {
  if (
    !force &&
    cachedToken &&
    cachedToken.expiresAt - Date.now() > 30_000
  ) {
    return cachedToken.token;
  }
  try {
    const res = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });
    if (!res.ok) {
      cachedToken = null;
      return null;
    }
    const data = (await res.json()) as { token?: string };
    if (!data.token) {
      cachedToken = null;
      return null;
    }
    cachedToken = { token: data.token, expiresAt: decodeExpiry(data.token) };
    return data.token;
  } catch {
    cachedToken = null;
    return null;
  }
}

export function clearTokenCache() {
  cachedToken = null;
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
}

interface ErrorPayload {
  message?: string;
  details?: { path?: string; message: string }[];
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = false, headers, ...rest } = options;
  const token = auth ? await getAuthToken() : null;

  const doRequest = async (bearer: string | null) => {
    const finalHeaders = new Headers(headers);
    if (!finalHeaders.has("Content-Type") && body !== undefined) {
      finalHeaders.set("Content-Type", "application/json");
    }
    if (bearer) finalHeaders.set("Authorization", `Bearer ${bearer}`);

    const res = await fetch(`${API_URL}${path}`, {
      ...rest,
      headers: finalHeaders,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: rest.cache ?? "no-store",
    });

    let payload: ErrorPayload | null = null;
    try {
      payload = (await res.json()) as ErrorPayload;
    } catch {
      payload = null;
    }

    if (!res.ok) {
      const message = payload?.message ?? `Request failed (${res.status})`;
      const error = new ApiError(res.status, message, payload?.details);
      throw error;
    }
    return payload as T;
  };

  try {
    return await doRequest(token);
  } catch (error) {
    if (auth && error instanceof ApiError && error.status === 401) {
      const fresh = await getAuthToken(true);
      if (fresh && fresh !== token) {
        return await doRequest(fresh);
      }
    }
    throw error;
  }
}

export function formatPrice(amount: number): string {
  return `₹${Number(amount ?? 0).toLocaleString("en-IN")}`;
}

export function formatDate(value?: string | Date | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.details?.length) {
      return error.details.map((d) => d.message).join(". ");
    }
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}
