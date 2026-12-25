import { afterAll, describe, expect, it } from "vitest";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  buildClearSessionCookie,
  buildSessionCookie,
  readSessionFromRequest,
  signSession,
  verifySessionToken,
} from "@/core/auth/session";

const baseSession = { sub: "user-123", email: "student@m2y.test", role: "STUDENT" as const };

const originalSecret = process.env.SESSION_SECRET;

afterAll(() => {
  process.env.SESSION_SECRET = originalSecret;
});

describe("signed session tokens", () => {
  it("round-trips a valid token", () => {
    const token = signSession(baseSession);
    const payload = verifySessionToken(token);
    expect(payload).not.toBeNull();
    expect(payload?.sub).toBe("user-123");
    expect(payload?.email).toBe("student@m2y.test");
    expect(payload?.role).toBe("STUDENT");
    expect(typeof payload?.iat).toBe("number");
    expect(typeof payload?.exp).toBe("number");
    expect(payload!.exp - payload!.iat).toBe(SESSION_TTL_SECONDS);
  });

  it("rejects a tampered payload", () => {
    const token = signSession(baseSession);
    const [body, signature] = token.split(".");
    const forgedBody = Buffer.from(
      JSON.stringify({ ...baseSession, role: "SUPER_ADMIN" }),
      "utf8",
    ).toString("base64url");
    expect(verifySessionToken(`${forgedBody}.${signature}`)).toBeNull();
    expect(body.length).toBeGreaterThan(0);
  });

  it("rejects a tampered signature", () => {
    const token = signSession(baseSession);
    const [body] = token.split(".");
    expect(verifySessionToken(`${body}.${"A".repeat(43)}`)).toBeNull();
  });

  it("rejects expired tokens", () => {
    const token = signSession(baseSession, { ttlSeconds: -10 });
    expect(verifySessionToken(token)).toBeNull();
  });

  it("rejects tokens signed with a different secret", () => {
    process.env.SESSION_SECRET = "a-completely-different-secret-1234";
    const foreignToken = signSession(baseSession);
    process.env.SESSION_SECRET = originalSecret;
    expect(verifySessionToken(foreignToken)).toBeNull();
  });

  it("rejects malformed tokens", () => {
    expect(verifySessionToken(null)).toBeNull();
    expect(verifySessionToken(undefined)).toBeNull();
    expect(verifySessionToken("")).toBeNull();
    expect(verifySessionToken("not-a-token")).toBeNull();
    expect(verifySessionToken("a.b.c")).toBeNull();
    expect(verifySessionToken(".valid-sig")).toBeNull();
  });

  it("rejects payloads missing mandatory fields", () => {
    const token = signSession(baseSession);
    const [body, signature] = token.split(".");
    const missingSub = Buffer.from(
      JSON.stringify({ email: baseSession.email, role: baseSession.role, iat: 1, exp: Date.now() / 1000 + 60 }),
      "utf8",
    ).toString("base64url");
    expect(verifySessionToken(`${missingSub}.${signature}`)).toBeNull();
    expect(body.length).toBeGreaterThan(0);
  });
});

describe("session cookie helpers", () => {
  it("builds an HTTP-only, SameSite=Lax cookie with the correct TTL", () => {
    const token = signSession(baseSession);
    const cookie = buildSessionCookie(token);
    expect(cookie).toContain(`${SESSION_COOKIE_NAME}=`);
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain(`Max-Age=${SESSION_TTL_SECONDS}`);
    expect(cookie).not.toContain("Secure"); // dev/test environment
  });

  it("builds an expiring clear cookie", () => {
    const cookie = buildClearSessionCookie();
    expect(cookie).toContain(`${SESSION_COOKIE_NAME}=;`);
    expect(cookie).toContain("Max-Age=0");
    expect(cookie).toContain("HttpOnly");
  });

  it("reads a session from a request cookie header", () => {
    const token = signSession(baseSession);
    const request = new Request("http://localhost/api/v1/auth/me", {
      headers: { cookie: `other=cookie; ${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}` },
    });
    const payload = readSessionFromRequest(request);
    expect(payload?.sub).toBe("user-123");
  });

  it("returns null when the session cookie is missing", () => {
    const request = new Request("http://localhost/api/v1/auth/me", {
      headers: { cookie: "other=cookie" },
    });
    expect(readSessionFromRequest(request)).toBeNull();
    expect(readSessionFromRequest(new Request("http://localhost"))).toBeNull();
  });
});
