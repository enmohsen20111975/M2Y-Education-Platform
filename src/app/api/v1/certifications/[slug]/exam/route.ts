import { NextResponse } from "next/server";
import { apiErrorToResponse } from "@/core/auth/errors";
import { resolveSessionUser } from "../pack-context";
import { buildMultiCertExam, gradeMultiCertExamSubmission } from "../exam-service";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ slug: string }> };

/**
 * GET /api/v1/certifications/[slug]/exam — practice exam questions. Guests
 * receive the documented free-preview subset (answers are never included);
 * entitled users receive the full bank. Grading always happens server-side
 * on POST.
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const { userId, role } = await resolveSessionUser(request);
    const exam = await buildMultiCertExam(userId, role, slug);
    return NextResponse.json(exam, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

/**
 * POST /api/v1/certifications/[slug]/exam — grades submitted answers with the
 * canonical quiz engine (client answers are never trusted), returning per-
 * question review with explanationAr + reference. Guests may submit only the
 * preview subset; full-bank submissions require a verified subscription (402).
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const { userId, role } = await resolveSessionUser(request);
    const body = await request.json().catch(() => null);
    const answers = (body as { answers?: unknown } | null)?.answers;
    const result = await gradeMultiCertExamSubmission(userId, role, slug, answers);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
