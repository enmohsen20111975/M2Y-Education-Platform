import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { createModule } from "@/core/db/courses";
import { recordAudit } from "@/core/db/audit";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  titleAr: z.string().trim().min(1).max(300),
  titleEn: z.string().trim().max(300).nullish(),
  isPublished: z.boolean().optional(),
});

type RouteContext = { params: Promise<{ courseId: string }> };

/**
 * POST /api/v1/admin/courses/[courseId]/modules — supporting studio route
 * (W8-A): a new course starts without modules, so lesson creation needs an
 * audited MODULE_CREATED entry point inside the allowed courses path.
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { courseId } = await context.params;
    const body = await request.json().catch(() => null);
    const input = createSchema.parse(body);
    const moduleRow = await createModule({
      courseId,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      isPublished: input.isPublished,
    });
    await recordAudit({
      actorId: guard.session.sub,
      actorEmail: guard.session.email,
      action: "MODULE_CREATED",
      entityType: "Module",
      entityId: moduleRow.id,
      metadata: { courseId, position: moduleRow.position, titleAr: input.titleAr },
    });
    return NextResponse.json({ module: moduleRow }, { status: 201 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
