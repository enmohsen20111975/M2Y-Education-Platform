import { createHmac, timingSafeEqual } from "node:crypto";
import type { UserRole } from "@prisma/client";

/**
 * Canonical signed session tokens (Constitution §9: single login system,
 * HTTP-only cookies, no secrets in code).
 *
 * Token format: base64url(JSON payload).base64url(HMAC-SHA256(payload))
 * Stateless server-side verification — no server-side session store needed.
 */

export interface SessionPayload {
  sub: string;
  email: string;
  role: UserRole;
  iat: number;
  exp: number;
}

export const SESSION_COOKIE_NAME = "m2y_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

// Explicitly-insecure development fallback; production throws unless
// SESSION_SECRET / NEXTAUTH_SECRET is provided (Constitution §9: no secrets in
// code — the production secret comes from the environment only).
const DEV_ONLY_FALLBACK_SECRET = "m2y-development-only-insecure-session-secret";

function getSecret(): string {
  const secret = process.env.SESSION_SECRET ?? process.env.NEXTAUTH_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "SESSION_SECRET is required in production (Constitution §9: secrets come from the environment).",
    );
  }
  return DEV_ONLY_FALLBACK_SECRET;
}

export interface SignSessionInput {
  sub: string;
  email: string;
  role: UserRole;
}

export function signSession(input: SignSessionInput, options?: { ttlSeconds?: number }): string {
  const now = Math.floor(Date.now() / 1000);
  const ttl = options?.ttlSeconds ?? SESSION_TTL_SECONDS;
  const payload: SessionPayload = { ...input, iat: now, exp: now + ttl };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const signature = createHmac("sha256", getSecret()).update(body).digest("base64url");
  return `${body}.${signature}`;
}

export function verifySessionToken(token: string | null | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || parts[0].length === 0 || parts[1].length === 0) return null;
  const [body, signature] = parts;
  const expected = createHmac("sha256", getSecret()).update(body).digest("base64url");
  const given = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");
  if (given.length !== expectedBuffer.length || !timingSafeEqual(given, expectedBuffer)) {
    return null;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.sub !== "string" || payload.sub.length === 0) return null;
    if (typeof payload.email !== "string") return null;
    if (typeof payload.role !== "string" || payload.role.length === 0) return null;
    if (typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) return null;
    if (typeof payload.iat !== "number") return null;
    return payload;
  } catch {
    return null;
  }
}

export function readSessionFromRequest(request: Request): SessionPayload | null {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return null;
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE_NAME}=`));
  if (!cookie) return null;
  const rawValue = cookie.slice(SESSION_COOKIE_NAME.length + 1);
  let token = rawValue;
  try {
    token = decodeURIComponent(rawValue);
  } catch {
    // keep raw value if it is not URL-encoded
  }
  return verifySessionToken(token);
}

export function buildSessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secure}`;
}

export function buildClearSessionCookie(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
