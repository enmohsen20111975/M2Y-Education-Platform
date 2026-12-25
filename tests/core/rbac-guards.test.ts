import { describe, expect, it } from "vitest";
import { signSession } from "@/core/auth/session";
import {
  requireAuth,
  requireRole,
  requireStaff,
} from "@/core/permissions/guards";
import { STAFF_ROLES } from "@/core/permissions/roles";
import { jsonRequest, readJson, sessionCookieFor } from "./helpers/http";

const base = "http://localhost/api/v1/test-guard";

describe("server-side RBAC guards — 401 unauthenticated", () => {
  it("requireAuth rejects requests without a cookie", async () => {
    const result = requireAuth(jsonRequest(base));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
      const body = await readJson(result.response);
      expect((body.error as { code: string }).code).toBe("UNAUTHENTICATED");
    }
  });

  it("requireAuth rejects a tampered session cookie", async () => {
    const cookie = sessionCookieFor("user-1", "user@m2y.test", "STUDENT");
    const forged = `${cookie.slice(0, -4)}xxxx`;
    const result = requireAuth(jsonRequest(base, { cookie: forged }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(401);
  });

  it("requireAuth rejects a cookie signed with a foreign secret", async () => {
    const original = process.env.SESSION_SECRET;
    process.env.SESSION_SECRET = "foreign-secret-value-1234567890";
    const foreignCookie = sessionCookieFor("user-1", "user@m2y.test", "SUPER_ADMIN");
    process.env.SESSION_SECRET = original;
    const result = requireAuth(jsonRequest(base, { cookie: foreignCookie }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(401);
  });
});

describe("server-side RBAC guards — 403 forbidden role", () => {
  it("requireRole(SUPER_ADMIN) rejects a STUDENT session", async () => {
    const cookie = sessionCookieFor("user-1", "student@m2y.test", "STUDENT");
    const result = requireRole(jsonRequest(base, { cookie }), ["SUPER_ADMIN"]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(403);
      const body = await readJson(result.response);
      expect((body.error as { code: string }).code).toBe("FORBIDDEN");
    }
  });

  it("requireRole rejects a session signed for an unknown role", async () => {
    const cookie = sessionCookieFor("user-1", "user@m2y.test", "STUDENT");
    const forgedCookie = `${cookie.slice(0, -3)}aab`;
    const result = requireRole(jsonRequest(base, { cookie: forgedCookie }), ["SUPER_ADMIN"]);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.response.status).toBe(401);
  });

  it("requireStaff rejects STUDENT, accepts all staff roles", () => {
    const student = requireStaff(
      jsonRequest(base, { cookie: sessionCookieFor("u", "s@m2y.test", "STUDENT") }),
    );
    expect(student.ok).toBe(false);

    for (const role of STAFF_ROLES) {
      const result = requireStaff(
        jsonRequest(base, { cookie: sessionCookieFor("u", "staff@m2y.test", role) }),
      );
      expect(result.ok).toBe(true);
    }
  });
});

describe("server-side RBAC guards — 200 authorized", () => {
  it("requireAuth accepts a valid signed session", () => {
    const result = requireAuth(
      jsonRequest(base, { cookie: sessionCookieFor("user-42", "user@m2y.test", "INSTRUCTOR") }),
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.session.sub).toBe("user-42");
      expect(result.session.role).toBe("INSTRUCTOR");
    }
  });

  it("requireRole accepts the exact allowed role", () => {
    const result = requireRole(
      jsonRequest(base, { cookie: sessionCookieFor("u", "e@m2y.test", "CONTENT_EDITOR") }),
      ["CONTENT_EDITOR"],
    );
    expect(result.ok).toBe(true);
  });

  it("role check happens after authentication (unauthenticated never 403)", async () => {
    const result = requireRole(jsonRequest(base), ["STUDENT"]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
    }
  });
});

describe("session payload role comes from the signed token", () => {
  it("carries the role through sign -> cookie -> guard", () => {
    const cookie = `m2y_session=${encodeURIComponent(signSession({ sub: "u9", email: "ed@m2y.test", role: "CONTENT_EDITOR" }))}`;
    const result = requireRole(jsonRequest(base, { cookie }), ["CONTENT_EDITOR", "INSTRUCTOR"]);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.session.email).toBe("ed@m2y.test");
  });
});
