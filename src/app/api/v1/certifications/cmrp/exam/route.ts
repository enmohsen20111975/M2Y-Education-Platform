import { NextResponse } from "next/server";
import { readSessionFromRequest } from "@/core/auth/session";
import { apiErrorToResponse } from "@/core/auth/errors";
import { getCmrpExamForUser, submitCmrpExam } from "@/domains/certifications/cmrp-exam-service";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/certifications/cmrp/exam — serves the practice exam for callers
 * with verified CERTIFICATIONS access. Questions are stripped of correct
 * answers/explanations; per-pillar tags and the caller's attempt history are
 * included. 401 unauthenticated / 403 without verified access.
 */
export async function GET(request: Request) {
  try {
    const session = readSessionFromRequest(request);
    const exam = await getCmrpExamForUser(session?.sub ?? null, session?.role ?? null);
    return NextResponse.json(exam, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

/**
 * POST /api/v1/certifications/cmrp/exam — submits the caller's answers.
 * Grading & persistence are performed server-side through the exam DAL;
 * the response carries score, per-pillar breakdown and a full review.
 */
export async function POST(request: Request) {
  try {
    const session = readSessionFromRequest(request);
    if (!session) {
      return NextResponse.json(
        { error: { code: "UNAUTHENTICATED", message: "Authentication required to submit the exam." } },
        { status: 401 },
      );
    }
    const body = await request.json().catch(() => null);
    const answers = (body as { answers?: unknown } | null)?.answers;
    const result = await submitCmrpExam(session.sub, session.role, answers);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
