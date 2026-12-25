import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { createExamQuestion, listExamQuestions } from "@/core/db/exams-admin";

export const dynamic = "force-dynamic";

const createSchema = z.object({
  textAr: z.string().trim().min(1).max(1000),
  options: z.array(z.string().trim().min(1).max(300)).min(2).max(6),
  correctIndex: z.number().int().min(0).max(5),
  explanationAr: z.string().trim().max(2000).nullish(),
});

type RouteContext = { params: Promise<{ examId: string }> };

/**
 * GET /api/v1/admin/exams/[examId]/questions — question bank of the exam.
 */
export async function GET(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { examId } = await context.params;
    const questions = await listExamQuestions(examId);
    return NextResponse.json({ questions }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

/**
 * POST /api/v1/admin/exams/[examId]/questions — creates an audited question
 * (EXAM_QUESTION_CREATED) validated with zod (4-choice MCQ supported).
 */
export async function POST(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { examId } = await context.params;
    const body = await request.json().catch(() => null);
    const input = createSchema.parse(body);
    if (input.correctIndex >= input.options.length) {
      return NextResponse.json(
        { error: { code: "INVALID_INPUT", message: "correctIndex is out of options range." } },
        { status: 400 },
      );
    }
    const question = await createExamQuestion({
      examId,
      textAr: input.textAr,
      options: input.options,
      correctIndex: input.correctIndex,
      explanationAr: input.explanationAr ?? null,
      actor: { id: guard.session.sub, email: guard.session.email },
    });
    return NextResponse.json({ question }, { status: 201 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
