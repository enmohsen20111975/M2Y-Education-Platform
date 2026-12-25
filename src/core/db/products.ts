import type { ProductSlug } from "@prisma/client";
import { PRODUCTS, type ProductId } from "@/core/products/registry";
import { isAccessRowActive } from "@/core/permissions/product-access";
import { db } from "./client";

/**
 * Canonical product registry DAL. The DB seed definitions are derived from the
 * single UI registry (src/core/products/registry.ts) — one source of truth, no
 * duplicated product catalog (Constitution §4).
 */

export const CANONICAL_PRODUCT_SLUGS = ["CERTIFICATIONS", "ENGINEERING", "SCHOOL"] as const;

export type CanonicalProductSlug = (typeof CANONICAL_PRODUCT_SLUGS)[number];

export function isCanonicalProductSlug(value: string): value is CanonicalProductSlug {
  return (CANONICAL_PRODUCT_SLUGS as readonly string[]).includes(value);
}

export function toCanonicalSlug(productId: ProductId): CanonicalProductSlug {
  const slug = productId.toUpperCase() as CanonicalProductSlug;
  if (!isCanonicalProductSlug(slug)) {
    throw new Error(`Product id "${productId}" is not part of the canonical registry.`);
  }
  return slug;
}

export interface DbProductSeedDefinition {
  slug: CanonicalProductSlug;
  nameAr: string;
  nameEn: string;
  description: string;
}

/** Derives DB-level seed rows from the canonical UI product registry. */
export function getDbProductSeedDefinitions(): readonly DbProductSeedDefinition[] {
  return PRODUCTS.map((product) => ({
    slug: toCanonicalSlug(product.id),
    nameAr: product.titleAr,
    nameEn: product.titleEn,
    description: product.descriptionAr,
  }));
}

export interface ProductDto {
  id: string;
  slug: ProductSlug;
  nameAr: string;
  nameEn: string;
  description: string | null;
  isActive: boolean;
}

function toProductDto(row: {
  id: string;
  slug: ProductSlug;
  nameAr: string;
  nameEn: string;
  description: string | null;
  isActive: boolean;
}): ProductDto {
  return {
    id: row.id,
    slug: row.slug,
    nameAr: row.nameAr,
    nameEn: row.nameEn,
    description: row.description,
    isActive: row.isActive,
  };
}

export interface UserProductAccessState {
  hasAccess: boolean;
  expiresAt: Date | null;
  source: string | null;
}

export interface ProductWithAccessState extends ProductDto {
  access: UserProductAccessState;
}

export async function listActiveProducts(): Promise<ProductDto[]> {
  const rows = await db.product.findMany({ where: { isActive: true }, orderBy: { createdAt: "asc" } });
  return rows.map(toProductDto);
}

export async function getProductBySlug(
  slug: ProductSlug | CanonicalProductSlug,
): Promise<ProductDto | null> {
  const row = await db.product.findUnique({ where: { slug } });
  return row ? toProductDto(row) : null;
}

/**
 * Lists active products; when a userId is provided, each product carries the
 * user's access state evaluated by the canonical access rule.
 */
export async function listProductsWithUserAccess(
  userId: string | null,
): Promise<ProductWithAccessState[]> {
  const products = await db.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });
  const accessRows = userId
    ? await db.productAccess.findMany({ where: { userId } })
    : [];
  const byProductId = new Map(accessRows.map((row) => [row.productId, row]));

  return products.map((product) => {
    const row = byProductId.get(product.id);
    const hasAccess = row !== undefined && isAccessRowActive(row);
    return {
      ...toProductDto(product),
      access: {
        hasAccess,
        expiresAt: row?.expiresAt ?? null,
        source: row?.source ?? null,
      },
    };
  });
}

/**
 * Idempotent canonical product seeding: upserts the three registry products.
 * Safe to run any number of times — existing rows are updated to match the
 * canonical registry, missing rows are created, and the total count is
 * returned for verification.
 */
export async function ensureSeedProducts(): Promise<{
  slugs: CanonicalProductSlug[];
  total: number;
}> {
  const slugs: CanonicalProductSlug[] = [];
  for (const definition of getDbProductSeedDefinitions()) {
    await db.product.upsert({
      where: { slug: definition.slug },
      update: {
        nameAr: definition.nameAr,
        nameEn: definition.nameEn,
        description: definition.description,
        isActive: true,
      },
      create: {
        slug: definition.slug,
        nameAr: definition.nameAr,
        nameEn: definition.nameEn,
        description: definition.description,
        isActive: true,
      },
    });
    slugs.push(definition.slug);
  }
  const total = await db.product.count();
  return { slugs, total };
}
