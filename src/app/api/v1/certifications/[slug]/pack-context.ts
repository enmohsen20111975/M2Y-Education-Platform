import type { UserRole } from "@prisma/client";
import { ApiError } from "@/core/auth/errors";
import { readSessionFromRequest } from "@/core/auth/session";
import { evaluateProductAccess } from "@/core/db/access";
import { getCatalogEntry, type CatalogEntry } from "@/domains/certifications/catalog-registry";
import { getMultiCertPack, type MultiCertLoadedPack } from "@/domains/certifications/multi-cert-content";
import {
  CERTIFICATIONS_PRODUCT_SLUG,
  type MultiCertAccessView,
  type MultiCertCertificationView,
} from "./payload-types";

/**
 * Shared server-side resolution helpers for the multi-certification APIs:
 * catalog lookup, pack resolution (coming-soon never becomes fake content),
 * and the canonical entitlement gate. All access decisions run through the
 * product-access DAL (evaluateProductAccess) — never direct PrismaClient.
 * Entitlement statuses: 401 for guests on paid content, 402 (payment status)
 * for authenticated users without a verified CERTIFICATIONS subscription.
 */

export function certificationView(entry: CatalogEntry): MultiCertCertificationView {
  return {
    slug: entry.slug,
    code: entry.code,
    titleAr: entry.titleAr,
    titleEn: entry.titleEn,
    issuingBodyAr: entry.issuingBodyAr,
    badgeColor: entry.badgeColor,
    track: entry.track,
    legacyRoute: entry.legacyRoute ?? null,
    summaryAr: entry.summaryAr,
    targetAudienceAr: entry.targetAudienceAr,
    examInfo: {
      questionsCount: entry.examInfo.questionsCount ?? null,
      durationMin: entry.examInfo.durationMin ?? null,
      formatAr: entry.examInfo.formatAr,
    },
    pricing: entry.pricing,
  };
}

export function requireCatalogEntry(slug: string): CatalogEntry {
  const entry = getCatalogEntry(slug);
  if (!entry) {
    throw new ApiError("NOT_FOUND", 404, `Unknown certification slug: ${slug}`);
  }
  return entry;
}

export function requirePack(slug: string): MultiCertLoadedPack {
  if (slug === "cmrp") {
    throw new ApiError("NOT_FOUND", 404, "CMRP is served by its dedicated legacy experience.");
  }
  const result = getMultiCertPack(slug);
  if (result.status === "coming-soon") {
    throw new ApiError("NOT_FOUND", 404, `Certification pack "${slug}" is not published yet.`);
  }
  return result.pack;
}

export async function resolveAccess(
  userId: string | null,
  role: UserRole | null,
): Promise<MultiCertAccessView> {
  const decision = await evaluateProductAccess(userId, role, CERTIFICATIONS_PRODUCT_SLUG);
  return {
    hasAccess: decision.hasAccess,
    reason: decision.reason,
    expiresAt: decision.expiresAt ? decision.expiresAt.toISOString() : null,
  };
}

/** 401 for guests, 402 (payment status) for authenticated users without access. */
export function requireEntitlement(userId: string | null, hasAccess: boolean, whatAr: string): void {
  if (hasAccess) return;
  if (!userId) {
    throw new ApiError("UNAUTHENTICATED", 401, "سجّل الدخول لفتح هذا المحتوى المدفوع.");
  }
  throw new ApiError(
    "FORBIDDEN",
    402,
    `${whatAr} يتطلب اشتراك CERTIFICATIONS فعّالاً — اطلب الوصول من صفحة الشهادة.`,
  );
}

export async function resolveSessionUser(request: Request): Promise<{
  userId: string | null;
  role: UserRole | null;
}> {
  const session = readSessionFromRequest(request);
  return { userId: session?.sub ?? null, role: session?.role ?? null };
}
