import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { createCourse, listAllCoursesAdmin } from "@/core/db/courses";
import { CANONICAL_PRODUCT_SLUGS } from "@/core/db/products";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  productSlug: z.enum(CANONICAL_PRODUCT_SLUGS),
  slug: z.string().trim().min(1).max(120).regex(/^[a-z0-9-]+$/, "slug must be lowercase kebab-case"),
  titleAr: z.string().trim().min(1).max(300),
  titleEn: z.string().trim().max(300).nullish(),
  description: z.string().trim().max(2000).nullish(),
  isPublished: z.boolean().optional(),
});

/**
 * GET /api/v1/admin/courses — SUPER_ADMIN listing of every course (W8-A).
 * 401 unauthenticated / 403 wrong role / 200 authorized.
 */
export async function GET(request: Request) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const courses = await listAllCoursesAdmin();
    return NextResponse.json({ courses }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

/**
 * POST /api/v1/admin/courses — creates a product-bound course and audits
 * COURSE_CREATED via the canonical DAL (Constitution §9).
 */
export async function POST(request: Request) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const body = await request.json().catch(() => null);
    const input = createSchema.parse(body);
    const course = await createCourse({
      productSlug: input.productSlug,
      slug: input.slug,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      description: input.description ?? null,
      isPublished: input.isPublished,
      actor: { id: guard.session.sub, email: guard.session.email },
    });
    return NextResponse.json({ course }, { status: 201 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
