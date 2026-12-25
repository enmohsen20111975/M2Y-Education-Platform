import type { UserRole } from "@prisma/client";
import { ApiError } from "@/core/auth/errors";
import { isAccessRowActive } from "@/core/permissions/product-access";
import { recordAudit } from "./audit";
import { db } from "./client";
import type { CanonicalProductSlug } from "./products";

/**
 * Canonical product access DAL (Constitution §9: product authorization is
 * evaluated server-side on every guarded route). SUPER_ADMIN bypasses product
 * access checks; every other role needs an active ProductAccess row.
 */

export type AccessReason =
  | "GRANTED"
  | "ADMIN_BYPASS"
  | "PRODUCT_NOT_FOUND"
  | "PRODUCT_INACTIVE"
  | "NO_ACCESS"
  | "ACCESS_EXPIRED";

export interface ProductAccessDecision {
  hasAccess: boolean;
  reason: AccessReason;
  expiresAt: Date | null;
}

export interface UserAccessRowDto {
  slug: string;
  isActiveProduct: boolean;
  source: string;
  grantedAt: Date;
  expiresAt: Date | null;
  active: boolean;
}

export async function evaluateProductAccess(
  userId: string | null,
  userRole: UserRole | null,
  slug: CanonicalProductSlug,
): Promise<ProductAccessDecision> {
  const product = await db.product.findUnique({ where: { slug } });
  if (!product) {
    return { hasAccess: false, reason: "PRODUCT_NOT_FOUND", expiresAt: null };
  }
  if (!product.isActive) {
    return { hasAccess: false, reason: "PRODUCT_INACTIVE", expiresAt: null };
  }
  if (userRole === "SUPER_ADMIN") {
    return { hasAccess: true, reason: "ADMIN_BYPASS", expiresAt: null };
  }
  if (!userId) {
    return { hasAccess: false, reason: "NO_ACCESS", expiresAt: null };
  }
  const row = await db.productAccess.findUnique({
    where: { userId_productId: { userId, productId: product.id } },
  });
  if (!row) {
    return { hasAccess: false, reason: "NO_ACCESS", expiresAt: null };
  }
  if (!isAccessRowActive(row)) {
    return { hasAccess: false, reason: "ACCESS_EXPIRED", expiresAt: row.expiresAt };
  }
  return { hasAccess: true, reason: "GRANTED", expiresAt: row.expiresAt };
}

export interface GrantOptions {
  source?: string;
  expiresAt?: Date | null;
  actor?: { id: string | null; email: string | null };
}

export async function grantProductAccess(
  userId: string,
  slug: CanonicalProductSlug,
  options?: GrantOptions,
): Promise<void> {
  const product = await db.product.findUnique({ where: { slug } });
  if (!product) {
    throw new ApiError("NOT_FOUND", 404, `Unknown product slug: ${slug}`);
  }
  const row = await db.productAccess.upsert({
    where: { userId_productId: { userId, productId: product.id } },
    update: {
      expiresAt: options?.expiresAt ?? null,
      source: options?.source ?? "MANUAL",
    },
    create: {
      userId,
      productId: product.id,
      expiresAt: options?.expiresAt ?? null,
      source: options?.source ?? "MANUAL",
    },
  });
  await recordAudit({
    actorId: options?.actor?.id ?? userId,
    actorEmail: options?.actor?.email ?? null,
    action: "PRODUCT_ACCESS_GRANTED",
    entityType: "Product",
    entityId: product.id,
    metadata: { slug, userId, source: row.source, expiresAt: row.expiresAt?.toISOString() ?? null },
  });
}

export async function revokeProductAccess(
  userId: string,
  slug: CanonicalProductSlug,
  actor?: { id: string | null; email: string | null },
): Promise<boolean> {
  const product = await db.product.findUnique({ where: { slug } });
  if (!product) {
    throw new ApiError("NOT_FOUND", 404, `Unknown product slug: ${slug}`);
  }
  const existing = await db.productAccess.findUnique({
    where: { userId_productId: { userId, productId: product.id } },
  });
  if (!existing) return false;
  await db.productAccess.delete({ where: { id: existing.id } });
  await recordAudit({
    actorId: actor?.id ?? userId,
    actorEmail: actor?.email ?? null,
    action: "PRODUCT_ACCESS_REVOKED",
    entityType: "Product",
    entityId: product.id,
    metadata: { slug, userId },
  });
  return true;
}

export async function listUserAccess(userId: string): Promise<UserAccessRowDto[]> {
  const rows = await db.productAccess.findMany({
    where: { userId },
    include: { product: { select: { slug: true, isActive: true } } },
  });
  return rows.map((row) => ({
    slug: row.product.slug,
    isActiveProduct: row.product.isActive,
    source: row.source,
    grantedAt: row.grantedAt,
    expiresAt: row.expiresAt,
    active: isAccessRowActive(row),
  }));
}
