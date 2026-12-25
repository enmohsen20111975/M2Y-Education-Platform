import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { resolveSessionUser } from "../pack-context";
import { buildMultiCertStudyAids } from "../payloads";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string }> };

/**
 * GET /api/v1/certifications/[slug]/study-aids — flashcards, formulas, case
 * studies and cheatsheets. Guests receive the documented preview slices;
 * verified CERTIFICATIONS subscribers receive the full pack.
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const { userId, role } = await resolveSessionUser(request);
    const aids = await buildMultiCertStudyAids(userId, role, slug);
    return NextResponse.json(aids, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
