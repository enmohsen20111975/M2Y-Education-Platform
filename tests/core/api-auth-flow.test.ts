import { beforeAll, describe, expect, it } from "vitest";
import { POST as registerPOST } from "@/app/api/v1/auth/register/route";
import { POST as loginPOST } from "@/app/api/v1/auth/login/route";
import { POST as logoutPOST } from "@/app/api/v1/auth/logout/route";
import { GET as meGET } from "@/app/api/v1/auth/me/route";
import { GET as productsGET } from "@/app/api/v1/products/route";
import { GET as auditGET } from "@/app/api/v1/admin/audit/route";
import { grantProductAccess, revokeProductAccess } from "@/core/db/access";
import { ensureSeedProducts } from "@/core/db/products";
import { createUser } from "@/core/db/users";
import { listAuditLogs } from "@/core/db/audit";
import { ensureTestDb } from "./helpers/test-db";
import {
  extractSessionCookie,
  jsonRequest,
  readJson,
  sessionCookieFor,
  uniqueEmail,
} from "./helpers/http";

const base = "http://localhost/api/v1";

beforeAll(() => {
  ensureTestDb();
});

describe("POST /api/v1/auth/register — 201 / 400 / 409", () => {
  it("registers a STUDENT, signs it in, and never leaks the password hash", async () => {
    const email = uniqueEmail("register");
    const response = await registerPOST(
      jsonRequest(`${base}/auth/register`, {
        body: { email, password: "S3cure-Passw0rd!", name: "طالب M2Y" },
      }),
    );
    expect(response.status).toBe(201);
    const body = await readJson(response);
    const user = body.user as Record<string, unknown>;
    expect(user.email).toBe(email);
    expect(user.role).toBe("STUDENT");
    expect(user.passwordHash).toBeUndefined();

    const cookie = extractSessionCookie(response);
    expect(cookie).toBeTruthy();
    const rawSetCookie = response.headers.get("set-cookie") ?? "";
    expect(rawSetCookie).toContain("HttpOnly");
  });

  it("rejects duplicate email with 409 EMAIL_TAKEN", async () => {
    const email = uniqueEmail("duplicate");
    const first = await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email, password: "S3cure-Passw0rd!" } }),
    );
    expect(first.status).toBe(201);
    const second = await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email, password: "S3cure-Passw0rd!" } }),
    );
    expect(second.status).toBe(409);
    const body = await readJson(second);
    expect((body.error as { code: string }).code).toBe("EMAIL_TAKEN");
  });

  it("rejects invalid payloads with 400 INVALID_INPUT", async () => {
    const badEmail = await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email: "not-an-email", password: "S3cure-Passw0rd!" } }),
    );
    expect(badEmail.status).toBe(400);

    const shortPassword = await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email: uniqueEmail("short"), password: "123" } }),
    );
    expect(shortPassword.status).toBe(400);

    const empty = await registerPOST(jsonRequest(`${base}/auth/register`, { body: {} }));
    expect(empty.status).toBe(400);
  });
});

describe("POST /api/v1/auth/login — 200 / 401", () => {
  it("logs in with correct credentials and issues a session cookie", async () => {
    const email = uniqueEmail("login");
    await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email, password: "S3cure-Passw0rd!" } }),
    );
    const response = await loginPOST(
      jsonRequest(`${base}/auth/login`, { body: { email: email.toUpperCase(), password: "S3cure-Passw0rd!" } }),
    );
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect((body.user as Record<string, unknown>).email).toBe(email);
    expect(extractSessionCookie(response)).toBeTruthy();
  });

  it("rejects a wrong password with 401 INVALID_CREDENTIALS", async () => {
    const email = uniqueEmail("wrongpw");
    await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email, password: "S3cure-Passw0rd!" } }),
    );
    const response = await loginPOST(
      jsonRequest(`${base}/auth/login`, { body: { email, password: "totally-wrong" } }),
    );
    expect(response.status).toBe(401);
    const body = await readJson(response);
    expect((body.error as { code: string }).code).toBe("INVALID_CREDENTIALS");
  });

  it("rejects an unknown email with 401", async () => {
    const response = await loginPOST(
      jsonRequest(`${base}/auth/login`, { body: { email: uniqueEmail("ghost"), password: "whatever-pass" } }),
    );
    expect(response.status).toBe(401);
  });
});

describe("GET /api/v1/auth/me — 200 / 401", () => {
  it("returns 401 without a cookie and with a tampered cookie", async () => {
    const none = await meGET(jsonRequest(`${base}/auth/me`));
    expect(none.status).toBe(401);

    const registered = await registerPOST(
      jsonRequest(`${base}/auth/register`, {
        body: { email: uniqueEmail("me"), password: "S3cure-Passw0rd!" },
      }),
    );
    const cookie = extractSessionCookie(registered)!;
    const tampered = `${cookie.slice(0, -4)}xxxx`;
    const bad = await meGET(jsonRequest(`${base}/auth/me`, { cookie: tampered }));
    expect(bad.status).toBe(401);
  });

  it("returns the session user with a valid cookie", async () => {
    const email = uniqueEmail("me-valid");
    const registered = await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email, password: "S3cure-Passw0rd!" } }),
    );
    const cookie = extractSessionCookie(registered)!;
    const response = await meGET(jsonRequest(`${base}/auth/me`, { cookie }));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect((body.user as Record<string, unknown>).email).toBe(email);
    expect((body.user as Record<string, unknown>).passwordHash).toBeUndefined();
  });
});

describe("POST /api/v1/auth/logout", () => {
  it("clears the cookie and audits the event", async () => {
    const email = uniqueEmail("logout");
    const registered = await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email, password: "S3cure-Passw0rd!" } }),
    );
    const cookie = extractSessionCookie(registered)!;
    const response = await logoutPOST(jsonRequest(`${base}/auth/logout`, { method: "POST", cookie }));
    expect(response.status).toBe(200);
    const clearCookie = response.headers.get("set-cookie") ?? "";
    expect(clearCookie).toContain("Max-Age=0");

    const logs = await listAuditLogs({ limit: 100 });
    expect(logs.logs.some((log) => log.action === "AUTH_LOGOUT" && log.actorEmail === email)).toBe(true);
  });
});

describe("GET /api/v1/products — access state per session", () => {
  it("lists products anonymously with hasAccess=false", async () => {
    await ensureSeedProducts();
    const response = await productsGET(jsonRequest(`${base}/products`));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.authenticated).toBe(false);
    const products = body.products as Array<Record<string, unknown>>;
    expect(products.map((product) => product.slug).sort()).toEqual([
      "CERTIFICATIONS",
      "ENGINEERING",
      "SCHOOL",
    ]);
    expect(products.every((product) => (product.access as { hasAccess: boolean }).hasAccess === false)).toBe(true);
  });

  it("reflects granted and revoked access for a signed-in student", async () => {
    await ensureSeedProducts();
    const email = uniqueEmail("products");
    const registered = await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email, password: "S3cure-Passw0rd!" } }),
    );
    const cookie = extractSessionCookie(registered)!;
    const user = ((await readJson(registered)).user as Record<string, unknown>);
    const userId = user.id as string;

    const before = await productsGET(jsonRequest(`${base}/products`, { cookie }));
    const beforeBody = await readJson(before);
    expect(
      (beforeBody.products as Array<Record<string, unknown>>).every(
        (product) => (product.access as { hasAccess: boolean }).hasAccess === false,
      ),
    ).toBe(true);

    await grantProductAccess(userId, "ENGINEERING", { source: "ADMIN_GRANT" });
    const granted = await productsGET(jsonRequest(`${base}/products`, { cookie }));
    const grantedBody = await readJson(granted);
    const engineering = (grantedBody.products as Array<Record<string, unknown>>).find(
      (product) => product.slug === "ENGINEERING",
    );
    expect((engineering?.access as { hasAccess: boolean }).hasAccess).toBe(true);
    expect((engineering?.access as { source: string }).source).toBe("ADMIN_GRANT");

    await revokeProductAccess(userId, "ENGINEERING");
    const revoked = await productsGET(jsonRequest(`${base}/products`, { cookie }));
    const revokedBody = await readJson(revoked);
    const revokedEngineering = (revokedBody.products as Array<Record<string, unknown>>).find(
      (product) => product.slug === "ENGINEERING",
    );
    expect((revokedEngineering?.access as { hasAccess: boolean }).hasAccess).toBe(false);
  });
});

describe("GET /api/v1/admin/audit — 401 / 403 / 200", () => {
  it("returns 401 for anonymous callers", async () => {
    const response = await auditGET(jsonRequest(`${base}/admin/audit`));
    expect(response.status).toBe(401);
  });

  it("returns 403 for a STUDENT session", async () => {
    const email = uniqueEmail("audit-student");
    const registered = await registerPOST(
      jsonRequest(`${base}/auth/register`, { body: { email, password: "S3cure-Passw0rd!" } }),
    );
    const cookie = extractSessionCookie(registered)!;
    const response = await auditGET(jsonRequest(`${base}/admin/audit`, { cookie }));
    expect(response.status).toBe(403);
    const body = await readJson(response);
    expect((body.error as { code: string }).code).toBe("FORBIDDEN");
  });

  it("returns 403 for a staff role that is not SUPER_ADMIN", async () => {
    const editor = await createUser({ email: uniqueEmail("editor"), passwordHash: "x", role: "CONTENT_EDITOR" });
    const response = await auditGET(
      jsonRequest(`${base}/admin/audit`, {
        cookie: sessionCookieFor(editor.id, editor.email, editor.role),
      }),
    );
    expect(response.status).toBe(403);
  });

  it("returns 200 with audit logs for SUPER_ADMIN", async () => {
    const admin = await createUser({
      email: uniqueEmail("superadmin"),
      passwordHash: "x",
      role: "SUPER_ADMIN",
    });
    const response = await auditGET(
      jsonRequest(`${base}/admin/audit`, {
        cookie: sessionCookieFor(admin.id, admin.email, admin.role),
      }),
    );
    expect(response.status).toBe(200);
    const body = await readJson(response);
    const logs = body.logs as Array<Record<string, unknown>>;
    expect(body.total).toBeGreaterThan(0);
    expect(logs.length).toBeGreaterThan(0);
    expect(logs.some((log) => log.action === "AUTH_REGISTER")).toBe(true);
    expect(logs.some((log) => log.action === "ADMIN_AUDIT_VIEWED")).toBe(true);
  });
});
