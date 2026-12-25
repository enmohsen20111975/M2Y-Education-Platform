import { NextResponse } from "next/server";
import { readSessionFromRequest } from "@/core/auth/session";
import { listProductsWithUserAccess } from "@/core/db/products";
import { apiErrorToResponse } from "@/core/auth/errors";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/products — lists active canonical products. When a valid session
 * cookie is present, each product carries the caller's server-evaluated access
 * state (hasAccess / expiresAt / source).
 *
 * CDN policy (Wave W9, privacy-safe): the guest response is identical for
 * every visitor (no entitlements embedded) so it is CDN-cacheable with
 * s-maxage + stale-while-revalidate. Authenticated responses embed
 * per-user entitlements and are always `private, no-store` — public caching
 * of user-specific data is strictly forbidden.
 */
const PUBLIC_CATALOG_CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=3600";
const USER_SPECIFIC_CACHE_CONTROL = "private, no-store";

export async function GET(request: Request) {
  try {
    const session = readSessionFromRequest(request);
    const products = await listProductsWithUserAccess(session?.sub ?? null);
    return NextResponse.json(
      { products, authenticated: session !== null },
      {
        status: 200,
        headers: {
          "cache-control": session ? USER_SPECIFIC_CACHE_CONTROL : PUBLIC_CATALOG_CACHE_CONTROL,
        },
      },
    );
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
