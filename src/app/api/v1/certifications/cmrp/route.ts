import { NextResponse } from "next/server";
import { readSessionFromRequest } from "@/core/auth/session";
import { apiErrorToResponse } from "@/core/auth/errors";
import { getCmrpOverview } from "@/domains/certifications/cmrp-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/certifications/cmrp — public commercial overview. When a valid
 * session is present the payload additionally carries the caller's product
 * access decision and personal progress; unauthenticated callers get the
 * public marketing/curriculum view (never paid lesson bodies).
 */
export async function GET(request: Request) {
  try {
    const session = readSessionFromRequest(request);
    const overview = await getCmrpOverview(session?.sub ?? null, session?.role ?? null);
    return NextResponse.json(overview, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
