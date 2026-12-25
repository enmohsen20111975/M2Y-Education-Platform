import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import {
  getSubjectCurriculum,
  gradePracticeSubmission,
} from "@/domains/school/core/curriculum-service";
import { isSchoolSubject } from "@/domains/school/core/types";

export const dynamic = "force-dynamic";

/**
 * GET  /api/v1/school/subjects/[subject] — validated units & lessons for
 *      `math` or `physics` (invalid subject → 400).
 * POST /api/v1/school/subjects/[subject] — grades one practice unit
 *      deterministically server-side (body: { unitSlug, answers }).
 */

const gradeBodySchema = z.object({
  unitSlug: z.string().min(1).max(64),
  answers: z.record(z.string().min(1), z.number().int().min(0).max(3)),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ subject: string }> },
) {
  try {
    const { subject } = await params;
    if (!isSchoolSubject(subject)) {
      return NextResponse.json(
        { error: { code: "INVALID_INPUT", message: "المادة يجب أن تكون math أو physics." } },
        { status: 400 },
      );
    }
    const curriculum = getSubjectCurriculum(subject);
    return NextResponse.json(curriculum, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ subject: string }> },
) {
  try {
    const { subject } = await params;
    if (!isSchoolSubject(subject)) {
      return NextResponse.json(
        { error: { code: "INVALID_INPUT", message: "المادة يجب أن تكون math أو physics." } },
        { status: 400 },
      );
    }

    const rawBody: unknown = await request.json().catch(() => undefined);
    const body = gradeBodySchema.parse(rawBody);

    const grading = gradePracticeSubmission({
      subject,
      unitSlug: body.unitSlug,
      answers: body.answers,
    });
    if (!grading) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: `وحدة غير معروفة: ${body.unitSlug}` } },
        { status: 404 },
      );
    }
    return NextResponse.json(grading, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
