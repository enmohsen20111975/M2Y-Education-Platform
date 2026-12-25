import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { getSchoolOverview } from "@/domains/school/core/curriculum-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/school/curriculum — free overview of the Math & Physics tracks
 * (unit/lesson/practice counts + preview unit titles). Content itself is
 * served by /api/v1/school/subjects/[subject].
 *
 * Strictly public, non-user-specific data (no session, no entitlements) →
 * CDN-cacheable (Wave W9).
 */
const PUBLIC_CACHE_CONTROL = "public, s-maxage=300, stale-while-revalidate=3600";

export async function GET() {
  try {
    const overview = getSchoolOverview();
    return NextResponse.json(overview, {
      status: 200,
      headers: { "cache-control": PUBLIC_CACHE_CONTROL },
    });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
