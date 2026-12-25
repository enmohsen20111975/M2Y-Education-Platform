import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { getCourseWithCurriculum, updateCourse } from "@/core/db/courses";

export const dynamic = "force-dynamic";

const patchSchema = z
  .object({
    titleAr: z.string().trim().min(1).max(300).optional(),
    titleEn: z.string().trim().max(300).nullish(),
    description: z.string().trim().max(2000).nullish(),
    isPublished: z.boolean().optional(),
  })
  .refine((input) => Object.keys(input).length > 0, { message: "Empty patch payload." });

type RouteContext = { params: Promise<{ courseId: string }> };

/**
 * GET /api/v1/admin/courses/[courseId] — full curriculum (modules → lessons →
 * assets) for the studio editor, regardless of publish state.
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { courseId } = await context.params;
    const curriculum = await getCourseWithCurriculum(courseId);
    if (!curriculum) {
      return NextResponse.json({ error: { code: "NOT_FOUND", message: "Course not found." } }, { status: 404 });
    }
    return NextResponse.json(curriculum, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

/**
 * PATCH /api/v1/admin/courses/[courseId] — metadata / publish toggle updates,
 * audited COURSE_UPDATED / COURSE_PUBLISHED / COURSE_UNPUBLISHED via the DAL.
 */
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { courseId } = await context.params;
    const body = await request.json().catch(() => null);
    const input = patchSchema.parse(body);
    const course = await updateCourse({
      courseId,
      titleAr: input.titleAr,
      titleEn: input.titleEn,
      description: input.description,
      isPublished: input.isPublished,
      actor: { id: guard.session.sub, email: guard.session.email },
    });
    return NextResponse.json({ course }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
