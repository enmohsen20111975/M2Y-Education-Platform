import type { UserRole } from "@prisma/client";
import { signSession } from "@/core/auth/session";

/** Builds a Request for route handler testing. */
export function jsonRequest(
  url: string,
  options?: { method?: string; body?: unknown; cookie?: string },
): Request {
  const headers: Record<string, string> = {};
  if (options?.body !== undefined) headers["content-type"] = "application/json";
  if (options?.cookie) headers["cookie"] = options.cookie;
  return new Request(url, {
    method: options?.method ?? (options?.body !== undefined ? "POST" : "GET"),
    headers,
    body: options?.body === undefined ? undefined : JSON.stringify(options.body),
  });
}

/** Extracts the m2y_session cookie pair from a Set-Cookie response header. */
export function extractSessionCookie(response: Response): string | null {
  const cookies =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [response.headers.get("set-cookie") ?? ""].filter(Boolean);
  const sessionCookie = cookies.find((cookie) => cookie.startsWith("m2y_session="));
  return sessionCookie ? sessionCookie.split(";")[0] : null;
}

/** Builds a cookie header carrying a signed session for the given user. */
export function sessionCookieFor(userId: string, email: string, role: UserRole): string {
  const token = signSession({ sub: userId, email, role });
  return `m2y_session=${encodeURIComponent(token)}`;
}

export function uniqueEmail(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@m2y.test`;
}

export async function readJson(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}
