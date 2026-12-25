import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { createLessonInCourse } from "@/core/db/courses";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  moduleId: z.string().trim().min(1),
  titleAr: z.string().trim().min(1).max(300),
  titleEn: z.string().trim().max(300).nullish(),
  isPublished: z.boolean().optional(),
});

type RouteContext = { params: Promise<{ courseId: string }> };

/**
 * POST /api/v1/admin/courses/[courseId]/lessons — creates a lesson inside a
 * module of this course (module ownership enforced in the DAL) and audits
 * LESSON_CREATED (Constitution §9).
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { courseId } = await context.params;
    const body = await request.json().catch(() => null);
    const input = createSchema.parse(body);
    const lesson = await createLessonInCourse({
      courseId,
      moduleId: input.moduleId,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      isPublished: input.isPublished,
      actor: { id: guard.session.sub, email: guard.session.email },
    });
    return NextResponse.json({ lesson }, { status: 201 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
