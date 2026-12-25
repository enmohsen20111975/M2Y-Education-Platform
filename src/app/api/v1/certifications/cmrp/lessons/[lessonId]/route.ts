import { NextResponse } from "next/server";
import { readSessionFromRequest } from "@/core/auth/session";
import { apiErrorToResponse } from "@/core/auth/errors";
import { getCmrpLesson, markCmrpLessonComplete } from "@/domains/certifications/cmrp-service";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ lessonId: string }> };

/**
 * GET /api/v1/certifications/cmrp/lessons/[lessonId] — serves the lesson body
 * through the canonical service: free-preview lessons are public, paid lessons
 * are gated server-side (401 unauthenticated / 403 without verified access).
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const { lessonId } = await context.params;
    const session = readSessionFromRequest(request);
    const lesson = await getCmrpLesson(session?.sub ?? null, session?.role ?? null, lessonId);
    return NextResponse.json(lesson, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

/**
 * POST /api/v1/certifications/cmrp/lessons/[lessonId] — marks the lesson as
 * completed for the signed-in learner. Gated lessons additionally require
 * verified CERTIFICATIONS access (progress can never bypass payment).
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { lessonId } = await context.params;
    const session = readSessionFromRequest(request);
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHENTICATED", message: "Authentication required to track progress." } },
        { status: 401 },
      );
    }
    const result = await markCmrpLessonComplete(session.sub, session.role, lessonId);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
