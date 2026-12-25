import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { deleteExamQuestion, updateExamQuestion } from "@/core/db/exams-admin";

export const dynamic = "force-dynamic";

const patchSchema = z
  .object({
    textAr: z.string().trim().min(1).max(1000).optional(),
    options: z.array(z.string().trim().min(1).max(300)).min(2).max(6).optional(),
    correctIndex: z.number().int().min(0).max(5).optional(),
    explanationAr: z.string().trim().max(2000).nullish(),
  })
  .refine((input) => Object.keys(input).length > 0, { message: "Empty patch payload." });

type RouteContext = { params: Promise<{ examId: string; questionId: string }> };

/**
 * PATCH /api/v1/admin/exams/[examId]/questions/[questionId] — audited question
 * update (EXAM_QUESTION_UPDATED); the question must belong to the exam.
 */
export async function PATCH(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { examId, questionId } = await context.params;
    const body = await request.json().catch(() => null);
    const input = patchSchema.parse(body);
    const question = await updateExamQuestion({
      examId,
      questionId,
      textAr: input.textAr,
      options: input.options,
      correctIndex: input.correctIndex,
      explanationAr: input.explanationAr ?? undefined,
      actor: { id: guard.session.sub, email: guard.session.email },
    });
    return NextResponse.json({ question }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}

/**
 * DELETE /api/v1/admin/exams/[examId]/questions/[questionId] — audited
 * question removal (EXAM_QUESTION_DELETED); scoped to the exam.
 */
export async function DELETE(request: Request, context: RouteContext) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;
    const { examId, questionId } = await context.params;
    const removed = await deleteExamQuestion({
      examId,
      questionId,
      actor: { id: guard.session.sub, email: guard.session.email },
    });
    return NextResponse.json({ question: removed }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
