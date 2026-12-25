import { db } from "./client";
import { ApiError } from "@/core/auth/errors";
import type { CanonicalProductSlug } from "./products";

/**
 * Canonical exam DAL: exams → questions → attempts. Exams are bound to a
 * product via productId; grading is performed server-side only — client
 * answers are never trusted (Constitution §9).
 */

export interface ExamDto {
  id: string;
  productId: string;
  slug: string;
  titleAr: string;
  titleEn: string | null;
  durationMin: number | null;
  passScore: number;
  isPublished: boolean;
}

export interface ExamQuestionDto {
  id: string;
  examId: string;
  textAr: string;
  options: string[];
  correctIndex: number;
  explanationAr: string | null;
}

export async function createExam(input: {
  productSlug: CanonicalProductSlug;
  slug: string;
  titleAr: string;
  titleEn?: string | null;
  durationMin?: number | null;
  passScore?: number;
  isPublished?: boolean;
}): Promise<ExamDto> {
  const product = await db.product.findUnique({ where: { slug: input.productSlug } });
  if (!product) {
    throw new ApiError("NOT_FOUND", 404, `Unknown product slug: ${input.productSlug}`);
  }
  const row = await db.exam.create({
    data: {
      productId: product.id,
      slug: input.slug,
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      durationMin: input.durationMin ?? null,
      passScore: input.passScore ?? 60,
      isPublished: input.isPublished ?? false,
    },
  });
  return row;
}

export async function listExamsByProduct(
  productSlug: CanonicalProductSlug,
  options?: { publishedOnly?: boolean },
): Promise<ExamDto[]> {
  return db.exam.findMany({
    where: {
      product: { slug: productSlug },
      ...(options?.publishedOnly ? { isPublished: true } : {}),
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function addQuestion(input: {
  examId: string;
  textAr: string;
  options: string[];
  correctIndex: number;
  explanationAr?: string | null;
}): Promise<ExamQuestionDto> {
  const exam = await db.exam.findUnique({ where: { id: input.examId } });
  if (!exam) {
    throw new ApiError("NOT_FOUND", 404, `Unknown exam id: ${input.examId}`);
  }
  if (input.options.length < 2) {
    throw new ApiError("INVALID_INPUT", 400, "A question requires at least two options.");
  }
  if (input.correctIndex < 0 || input.correctIndex >= input.options.length) {
    throw new ApiError("INVALID_INPUT", 400, "correctIndex is out of options range.");
  }
  const row = await db.question.create({
    data: {
      examId: input.examId,
      textAr: input.textAr,
      optionsJson: JSON.stringify(input.options),
      correctIndex: input.correctIndex,
      explanationAr: input.explanationAr ?? null,
    },
  });
  return { ...row, options: input.options };
}

export async function getExamWithQuestions(
  examId: string,
): Promise<{ exam: ExamDto; questions: ExamQuestionDto[] } | null> {
  const exam = await db.exam.findUnique({ where: { id: examId } });
  if (!exam) return null;
  const rows = await db.question.findMany({ where: { examId }, orderBy: { id: "asc" } });
  return {
    exam,
    questions: rows.map((row) => ({
      id: row.id,
      examId: row.examId,
      textAr: row.textAr,
      options: JSON.parse(row.optionsJson) as string[],
      correctIndex: row.correctIndex,
      explanationAr: row.explanationAr,
    })),
  };
}

export interface ExamAttemptDto {
  id: string;
  examId: string;
  userId: string;
  score: number;
  total: number;
  passed: boolean;
  startedAt: Date;
  submittedAt: Date | null;
}

function toAttemptDto(row: {
  id: string;
  examId: string;
  userId: string;
  score: number;
  total: number;
  passed: boolean;
  startedAt: Date;
  submittedAt: Date | null;
}): ExamAttemptDto {
  return {
    id: row.id,
    examId: row.examId,
    userId: row.userId,
    score: row.score,
    total: row.total,
    passed: row.passed,
    startedAt: row.startedAt,
    submittedAt: row.submittedAt,
  };
}

/**
 * Records and grades an attempt server-side: answers is a map of questionId →
 * chosen option index. Score and pass flag are computed from DB questions.
 */
export async function recordExamAttempt(input: {
  examId: string;
  userId: string;
  answers: Record<string, number>;
}): Promise<ExamAttemptDto> {
  const exam = await db.exam.findUnique({ where: { id: input.examId } });
  if (!exam) {
    throw new ApiError("NOT_FOUND", 404, `Unknown exam id: ${input.examId}`);
  }
  const questions = await db.question.findMany({ where: { examId: input.examId } });
  if (questions.length === 0) {
    throw new ApiError("CONFLICT", 409, "Cannot submit an attempt for an exam without questions.");
  }
  let score = 0;
  for (const question of questions) {
    const chosen = input.answers[question.id];
    if (typeof chosen === "number" && chosen === question.correctIndex) {
      score += 1;
    }
  }
  const passed = (score / questions.length) * 100 >= exam.passScore;
  const row = await db.examAttempt.create({
    data: {
      examId: input.examId,
      userId: input.userId,
      score,
      total: questions.length,
      passed,
      answersJson: JSON.stringify(input.answers),
      submittedAt: new Date(),
    },
  });
  return toAttemptDto(row);
}

export async function listUserExamAttempts(
  userId: string,
  examId?: string,
): Promise<ExamAttemptDto[]> {
  const rows = await db.examAttempt.findMany({
    where: { userId, ...(examId ? { examId } : {}) },
    orderBy: { startedAt: "desc" },
  });
  return rows.map(toAttemptDto);
}
