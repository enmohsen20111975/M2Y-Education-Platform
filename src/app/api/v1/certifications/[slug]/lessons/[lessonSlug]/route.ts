import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { resolveSessionUser } from "../../pack-context";
import { buildMultiCertLesson } from "../../payloads";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string; lessonSlug: string }> };

/**
 * GET /api/v1/certifications/[slug]/lessons/[lessonSlug] — serves the lesson
 * body when it is inside the pack's free-preview window or the caller holds a
 * verified CERTIFICATIONS entitlement; otherwise 401 (guest) / 402 (upgrade
 * prompt). Gating is resolved exclusively server-side.
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug, lessonSlug } = await context.params;
    const { userId, role } = await resolveSessionUser(request);
    const lesson = await buildMultiCertLesson(userId, role, slug, lessonSlug);
    return NextResponse.json(lesson, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
