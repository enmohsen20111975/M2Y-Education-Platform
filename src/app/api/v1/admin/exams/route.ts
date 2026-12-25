import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { listAllExamsAdmin } from "@/core/db/exams-admin";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/admin/exams — SUPER_ADMIN listing of every exam. Supporting
 * read for the Content Studio question editor picker (W8-A).
 */
export async function GET(request: Request) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const exams = await listAllExamsAdmin();
    return NextResponse.json({ exams }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
