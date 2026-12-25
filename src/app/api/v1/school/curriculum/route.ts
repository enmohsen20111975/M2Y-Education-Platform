import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { getSchoolOverview } from "@/domains/school/core/curriculum-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/school/curriculum — free overview of the Math & Physics tracks
 * (unit/lesson/practice counts + preview unit titles). Content itself is
 * served by /api/v1/school/subjects/[subject].
 */
export async function GET() {
  try {
    const overview = getSchoolOverview();
    return NextResponse.json(overview, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
