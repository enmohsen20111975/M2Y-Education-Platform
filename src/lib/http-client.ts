/**
 * Canonical client-side fetch helper for UI pages (Constitution §4: one shared
 * implementation for API calls, no duplicated fetch/error plumbing per page).
 * Server routes remain the only DB access path (Constitution §8).
 */

export interface ApiErrorPayload {
  code: string;
  message: string;
}

export class HttpApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, payload: ApiErrorPayload) {
    super(payload.message);
    this.name = "HttpApiError";
    this.status = status;
    this.code = payload.code;
  }
}

export async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body ? { "content-type": "application/json" } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new HttpApiError(0, { code: "NETWORK", message: "Could not reach the server." });
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    if (!response.ok) {
      throw new HttpApiError(response.status, { code: "HTTP_ERROR", message: `Request failed (${response.status}).` });
    }
    throw new HttpApiError(500, { code: "BAD_RESPONSE", message: "Server returned a non-JSON response." });
  }
  const body = (await response.json()) as unknown;
  if (!response.ok) {
    const error = (body as { error?: ApiErrorPayload })?.error;
    throw new HttpApiError(
      response.status,
      error ?? { code: "HTTP_ERROR", message: `Request failed (${response.status}).` },
    );
  }
  return body as T;
}

/** Convenience JSON POST helper built on fetchJson. */
export function postJson<T>(url: string, body: unknown): Promise<T> {
  return fetchJson<T>(url, { method: "POST", body: JSON.stringify(body) });
}

/** Maps an HttpApiError code to a friendly Arabic message via i18n copy. */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpApiError) {
    if (error.code === "NETWORK") return "تعذر الاتصال بالخادم، حاول مرة أخرى.";
    return error.message || fallback;
  }
  return fallback;
}
