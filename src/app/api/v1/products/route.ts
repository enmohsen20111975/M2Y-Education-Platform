import { NextResponse } from "next/server";
import { readSessionFromRequest } from "@/core/auth/session";
import { listProductsWithUserAccess } from "@/core/db/products";
import { apiErrorToResponse } from "@/core/auth/errors";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/products — lists active canonical products. When a valid session
 * cookie is present, each product carries the caller's server-evaluated access
 * state (hasAccess / expiresAt / source).
 */
export async function GET(request: Request) {
  try {
    const session = readSessionFromRequest(request);
    const products = await listProductsWithUserAccess(session?.sub ?? null);
    return NextResponse.json(
      { products, authenticated: session !== null },
      { status: 200 },
    );
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
