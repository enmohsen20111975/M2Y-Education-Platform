import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { updateLessonInCourse } from "@/core/db/courses";

export const dynamic = "force-dynamic";

const patchSchema = z
  .object({
    titleAr: z.string().trim().min(1).max(300).optional(),
    titleEn: z.string().trim().max(300).nullish(),
    isPublished: z.boolean().optional(),
  })
  .refine((input) => Object.keys(input).length > 0, { message: "Empty patch payload." });

type RouteContext = { params: Promise<{ courseId: string; lessonId: string }> };

/**
 * PATCH /api/v1/admin/courses/[courseId]/lessons/[lessonId] — lesson metadata
 * / publish updates scoped to the course; audited LESSON_UPDATED via the DAL.
 */
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { courseId, lessonId } = await context.params;
    const body = await request.json().catch(() => null);
    const input = patchSchema.parse(body);
    const lesson = await updateLessonInCourse({
      courseId,
      lessonId,
      titleAr: input.titleAr,
      titleEn: input.titleEn,
      isPublished: input.isPublished,
      actor: { id: guard.session.sub, email: guard.session.email },
    });
    return NextResponse.json({ lesson }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
