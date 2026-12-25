import { db } from "./client";
import { ApiError } from "@/core/auth/errors";
import { recordAudit } from "./audit";
import type { ContentActor } from "./courses";
import type { ExamDto, ExamQuestionDto } from "./exams";

/**
 * W8-A Admin Content Studio DAL for exam questions (SUPER_ADMIN mutations).
 *
 * Note: the canonical learner-facing exam DAL lives in `exams.ts`, which is
 * already at its Constitution §5 ceiling (400 lines), so the audited studio
 * mutations live here as a focused sibling module. Every create/update/delete
 * writes an AuditLog entry through src/core/db/audit.ts (Constitution §9).
 */

async function auditQuestion(action: string, actor: ContentActor, entityId: string, metadata: Record<string, unknown>): Promise<void> {
  await recordAudit({ actorId: actor.id, actorEmail: actor.email, action, entityType: "ExamQuestion", entityId, metadata });
}

/** Admin listing: every exam regardless of publish state (for the studio picker). */
export async function listAllExamsAdmin(): Promise<ExamDto[]> {
  return db.exam.findMany({ orderBy: { createdAt: "desc" } });
}

/** Lists an exam's questions; 404 when the exam does not exist. */
export async function listExamQuestions(examId: string): Promise<ExamQuestionDto[]> {
  const exam = await db.exam.findUnique({ where: { id: examId } });
  if (!exam) {
    throw new ApiError("NOT_FOUND", 404, `Unknown exam id: ${examId}`);
  }
  const rows = await db.question.findMany({ where: { examId }, orderBy: { id: "asc" } });
  return rows.map((row) => ({
    id: row.id,
    examId: row.examId,
    textAr: row.textAr,
    options: JSON.parse(row.optionsJson) as string[],
    correctIndex: row.correctIndex,
    explanationAr: row.explanationAr,
  }));
}

function validateQuestionPayload(options: string[], correctIndex: number): void {
  if (options.length < 2) {
    throw new ApiError("INVALID_INPUT", 400, "A question requires at least two options.");
  }
  if (correctIndex < 0 || correctIndex >= options.length) {
    throw new ApiError("INVALID_INPUT", 400, "correctIndex is out of options range.");
  }
}

/** Creates an audited exam question (SUPER_ADMIN studio). */
export async function createExamQuestion(input: {
  examId: string;
  textAr: string;
  options: string[];
  correctIndex: number;
  explanationAr?: string | null;
  actor: ContentActor;
}): Promise<ExamQuestionDto> {
  const exam = await db.exam.findUnique({ where: { id: input.examId } });
  if (!exam) {
    throw new ApiError("NOT_FOUND", 404, `Unknown exam id: ${input.examId}`);
  }
  validateQuestionPayload(input.options, input.correctIndex);
  const row = await db.question.create({
    data: {
      examId: input.examId,
      textAr: input.textAr,
      optionsJson: JSON.stringify(input.options),
      correctIndex: input.correctIndex,
      explanationAr: input.explanationAr ?? null,
    },
  });
  await auditQuestion("EXAM_QUESTION_CREATED", input.actor, row.id, {
    examId: input.examId,
    examSlug: exam.slug,
    correctIndex: row.correctIndex,
  });
  return { ...row, options: input.options };
}

/** Updates an audited exam question; the question must belong to examId. */
export async function updateExamQuestion(input: {
  examId: string;
  questionId: string;
  textAr?: string;
  options?: string[];
  correctIndex?: number;
  explanationAr?: string | null;
  actor: ContentActor;
}): Promise<ExamQuestionDto> {
  const row = await db.question.findUnique({ where: { id: input.questionId } });
  if (!row || row.examId !== input.examId) {
    throw new ApiError("NOT_FOUND", 404, "Question not found inside the given exam.");
  }
  const options = input.options ?? (JSON.parse(row.optionsJson) as string[]);
  const correctIndex = input.correctIndex ?? row.correctIndex;
  validateQuestionPayload(options, correctIndex);
  const updated = await db.question.update({
    where: { id: input.questionId },
    data: {
      textAr: input.textAr,
      optionsJson: input.options === undefined ? undefined : JSON.stringify(input.options),
      correctIndex: input.correctIndex,
      explanationAr: input.explanationAr,
    },
  });
  await auditQuestion("EXAM_QUESTION_UPDATED", input.actor, updated.id, {
    examId: input.examId,
    correctIndex: updated.correctIndex,
  });
  return { ...updated, options };
}

/** Deletes an audited exam question; the question must belong to examId. */
export async function deleteExamQuestion(input: {
  examId: string;
  questionId: string;
  actor: ContentActor;
}): Promise<{ id: string }> {
  const row = await db.question.findUnique({ where: { id: input.questionId } });
  if (!row || row.examId !== input.examId) {
    throw new ApiError("NOT_FOUND", 404, "Question not found inside the given exam.");
  }
  await db.question.delete({ where: { id: input.questionId } });
  await auditQuestion("EXAM_QUESTION_DELETED", input.actor, row.id, { examId: input.examId });
  return { id: row.id };
}
