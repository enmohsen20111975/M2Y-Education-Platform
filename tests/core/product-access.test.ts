import { beforeAll, describe, expect, it } from "vitest";
import { isAccessRowActive } from "@/core/permissions/product-access";
import { evaluateProductAccess, grantProductAccess, revokeProductAccess, listUserAccess } from "@/core/db/access";
import {
  CANONICAL_PRODUCT_SLUGS,
  ensureSeedProducts,
  getDbProductSeedDefinitions,
  getProductBySlug,
} from "@/core/db/products";
import { createUser } from "@/core/db/users";
import { PRODUCTS } from "@/core/products/registry";
import { requireProductAccess } from "@/core/permissions/guards";
import { ensureTestDb } from "./helpers/test-db";
import { jsonRequest, readJson, sessionCookieFor, uniqueEmail } from "./helpers/http";

beforeAll(() => {
  ensureTestDb();
});

const future = new Date(Date.now() + 24 * 60 * 60 * 1000);
const past = new Date(Date.now() - 24 * 60 * 60 * 1000);

describe("canonical product access rule (pure)", () => {
  it("treats rows without expiry as active", () => {
    expect(isAccessRowActive({ expiresAt: null })).toBe(true);
  });

  it("treats future expiry as active and past expiry as inactive", () => {
    expect(isAccessRowActive({ expiresAt: future })).toBe(true);
    expect(isAccessRowActive({ expiresAt: past })).toBe(false);
  });

  it("accepts ISO string expiry values", () => {
    expect(isAccessRowActive({ expiresAt: future.toISOString() })).toBe(true);
    expect(isAccessRowActive({ expiresAt: past.toISOString() })).toBe(false);
  });
});

describe("idempotent canonical product registry mapping", () => {
  it("derives DB seed definitions from the single canonical UI registry", () => {
    const definitions = getDbProductSeedDefinitions();
    expect(definitions.map((definition) => definition.slug)).toEqual(
      PRODUCTS.map((product) => product.id.toUpperCase()),
    );
    expect(definitions.map((definition) => definition.nameAr)).toEqual(
      PRODUCTS.map((product) => product.titleAr),
    );
  });

  it("seeds the three canonical products idempotently (stable ids, stable count)", async () => {
    const firstRun = await ensureSeedProducts();
    expect(firstRun.slugs).toEqual(["CERTIFICATIONS", "ENGINEERING", "SCHOOL"]);
    expect(firstRun.total).toBe(CANONICAL_PRODUCT_SLUGS.length);

    const before = await Promise.all(CANONICAL_PRODUCT_SLUGS.map((slug) => getProductBySlug(slug)));

    const secondRun = await ensureSeedProducts();
    expect(secondRun.total).toBe(CANONICAL_PRODUCT_SLUGS.length);
    expect(secondRun.slugs).toEqual(firstRun.slugs);

    const after = await Promise.all(CANONICAL_PRODUCT_SLUGS.map((slug) => getProductBySlug(slug)));
    expect(after.map((product) => product?.id)).toEqual(before.map((product) => product?.id));
    expect(firstRun.total).toBe(3);
  });
});

describe("evaluateProductAccess (DB-backed)", () => {
  it("denies access when there is no user and no grant", async () => {
    const anonymous = await evaluateProductAccess(null, null, "CERTIFICATIONS");
    expect(anonymous.hasAccess).toBe(false);
    expect(anonymous.reason).toBe("NO_ACCESS");

    const student = await createUser({ email: uniqueEmail("denied"), passwordHash: "x" });
    const noGrant = await evaluateProductAccess(student.id, student.role, "CERTIFICATIONS");
    expect(noGrant.hasAccess).toBe(false);
    expect(noGrant.reason).toBe("NO_ACCESS");
  });

  it("denies without a user (null user never grants)", async () => {
    const decision = await evaluateProductAccess(null, null, "ENGINEERING");
    expect(decision.hasAccess).toBe(false);
    expect(decision.reason).toBe("NO_ACCESS");
  });

  it("SUPER_ADMIN bypasses product access checks", async () => {
    const admin = await createUser({
      email: uniqueEmail("admin"),
      passwordHash: "x",
      role: "SUPER_ADMIN",
    });
    const decision = await evaluateProductAccess(admin.id, admin.role, "ENGINEERING");
    expect(decision).toMatchObject({ hasAccess: true, reason: "ADMIN_BYPASS" });
  });

  it("grants, reports expiry, and revokes access for a STUDENT", async () => {
    const student = await createUser({ email: uniqueEmail("granted"), passwordHash: "x" });

    await grantProductAccess(student.id, "CERTIFICATIONS", { source: "ADMIN_GRANT" });
    const granted = await evaluateProductAccess(student.id, student.role, "CERTIFICATIONS");
    expect(granted).toMatchObject({ hasAccess: true, reason: "GRANTED" });

    await grantProductAccess(student.id, "CERTIFICATIONS", {
      source: "ADMIN_GRANT",
      expiresAt: past,
    });
    const expired = await evaluateProductAccess(student.id, student.role, "CERTIFICATIONS");
    expect(expired.hasAccess).toBe(false);
    expect(expired.reason).toBe("ACCESS_EXPIRED");

    const rows = await listUserAccess(student.id);
    expect(rows).toHaveLength(1);
    expect(rows[0].slug).toBe("CERTIFICATIONS");
    expect(rows[0].active).toBe(false);

    const revoked = await revokeProductAccess(student.id, "CERTIFICATIONS");
    expect(revoked).toBe(true);
    const afterRevoke = await evaluateProductAccess(student.id, student.role, "CERTIFICATIONS");
    expect(afterRevoke.hasAccess).toBe(false);
    expect(afterRevoke.reason).toBe("NO_ACCESS");

    const revokedAgain = await revokeProductAccess(student.id, "CERTIFICATIONS");
    expect(revokedAgain).toBe(false); // idempotent revoke
  });
});

describe("requireProductAccess guard (401/403/200)", () => {
  it("returns 401 for requests without a session", async () => {
    const result = await requireProductAccess(jsonRequest("http://localhost/api/v1/products"), "SCHOOL");
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
      const body = await readJson(result.response);
      expect((body.error as { code: string }).code).toBe("UNAUTHENTICATED");
    }
  });

  it("returns 403 for a student without access, 200 once granted", async () => {
    const student = await createUser({ email: uniqueEmail("guard"), passwordHash: "x" });
    const cookie = sessionCookieFor(student.id, student.email, student.role);

    const denied = await requireProductAccess(
      jsonRequest("http://localhost/api/v1/products", { cookie }),
      "SCHOOL",
    );
    expect(denied.ok).toBe(false);
    if (!denied.ok) {
      expect(denied.response.status).toBe(403);
      const body = await readJson(denied.response);
      expect((body.error as { code: string }).code).toBe("FORBIDDEN");
    }

    await grantProductAccess(student.id, "SCHOOL", { source: "ADMIN_GRANT" });
    const allowed = await requireProductAccess(
      jsonRequest("http://localhost/api/v1/products", { cookie }),
      "SCHOOL",
    );
    expect(allowed.ok).toBe(true);
    if (allowed.ok) {
      expect(allowed.decision?.hasAccess).toBe(true);
      expect(allowed.session.sub).toBe(student.id);
    }
  });

  it("allows SUPER_ADMIN without any access row", async () => {
    const admin = await createUser({
      email: uniqueEmail("guard-admin"),
      passwordHash: "x",
      role: "SUPER_ADMIN",
    });
    const result = await requireProductAccess(
      jsonRequest("http://localhost/api/v1/products", {
        cookie: sessionCookieFor(admin.id, admin.email, admin.role),
      }),
      "SCHOOL",
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.decision?.reason).toBe("ADMIN_BYPASS");
  });
});
