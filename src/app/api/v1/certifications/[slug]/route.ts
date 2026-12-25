import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { resolveSessionUser } from "./pack-context";
import { buildMultiCertOverview } from "./payloads";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string }> };

/**
 * GET /api/v1/certifications/[slug] — certification overview: catalog entry,
 * content status (ready / coming-soon / legacy), module outlines, study-aid
 * counts and the caller's CERTIFICATIONS entitlement (resolved server-side
 * through the canonical product-access DAL).
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const { userId, role } = await resolveSessionUser(request);
    const overview = await buildMultiCertOverview(userId, role, slug);
    return NextResponse.json(overview, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
