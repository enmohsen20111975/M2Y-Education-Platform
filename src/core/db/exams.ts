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

// ─────────────────────────── W4 additive helpers ───────────────────────────

export interface ExamMetaDto {
  id: string;
  productId: string;
  slug: string;
  titleAr: string;
  titleEn: string | null;
  durationMin: number | null;
  passScore: number;
  isPublished: boolean;
}

/** Lightweight exam metadata lookup used for dashboard title mapping. */
export async function getExamsByIds(ids: readonly string[]): Promise<ExamMetaDto[]> {
  if (ids.length === 0) return [];
  const rows = await db.exam.findMany({
    where: { id: { in: [...ids] } },
    select: {
      id: true,
      productId: true,
      slug: true,
      titleAr: true,
      titleEn: true,
      durationMin: true,
      passScore: true,
      isPublished: true,
    },
  });
  return rows;
}

export interface ExamAttemptWithAnswersDto extends ExamAttemptDto {
  /** Parsed answers map (questionId -> chosen option index). */
  answers: Record<string, number>;
}

/**
 * Lists a user's attempts including the stored answers map so per-pillar
 * analytics can be re-derived from the canonical persisted record.
 */
export async function listUserExamAttemptsWithAnswers(
  userId: string,
  examId?: string,
): Promise<ExamAttemptWithAnswersDto[]> {
  const rows = await db.examAttempt.findMany({
    where: { userId, ...(examId ? { examId } : {}) },
    orderBy: { startedAt: "desc" },
  });
  return rows.map((row) => {
    let answers: Record<string, number> = {};
    if (row.answersJson) {
      try {
        const parsed = JSON.parse(row.answersJson) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          answers = parsed as Record<string, number>;
        }
      } catch {
        answers = {};
      }
    }
    return { ...toAttemptDto(row), answers };
  });
}

/** Upserts an exam by its canonical (productSlug, slug) unique pair. */
export async function upsertExamBySlug(input: {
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
  const row = await db.exam.upsert({
    where: { productId_slug: { productId: product.id, slug: input.slug } },
    update: {
      titleAr: input.titleAr,
      titleEn: input.titleEn ?? null,
      durationMin: input.durationMin ?? null,
      passScore: input.passScore ?? 60,
      isPublished: input.isPublished ?? false,
    },
    create: {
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

export interface ExamQuestionSyncInput {
  textAr: string;
  options: string[];
  correctIndex: number;
  explanationAr?: string | null;
}

export interface ExamQuestionSyncResult {
  created: number;
  updated: number;
  removed: number;
  total: number;
}

/**
 * Idempotently syncs an exam's question bank against the canonical content
 * list. Questions are matched by textAr (globally unique per content schema):
 * missing ones are created, drifted ones are updated in place (only when the
 * row actually changed — no write churn on repeated seeds), and rows no
 * longer present in content are removed. Question IDs stay stable across
 * idempotent re-runs so persisted attempt answer maps remain meaningful.
 */
export async function syncExamQuestions(input: {
  examId: string;
  questions: readonly ExamQuestionSyncInput[];
}): Promise<ExamQuestionSyncResult> {
  const exam = await db.exam.findUnique({ where: { id: input.examId } });
  if (!exam) {
    throw new ApiError("NOT_FOUND", 404, `Unknown exam id: ${input.examId}`);
  }
  const seenTexts = new Set<string>();
  for (const question of input.questions) {
    if (question.options.length < 2) {
      throw new ApiError("INVALID_INPUT", 400, "A question requires at least two options.");
    }
    if (question.correctIndex < 0 || question.correctIndex >= question.options.length) {
      throw new ApiError("INVALID_INPUT", 400, "correctIndex is out of options range.");
    }
    if (seenTexts.has(question.textAr)) {
      throw new ApiError("INVALID_INPUT", 400, "Duplicate question text within sync payload.");
    }
    seenTexts.add(question.textAr);
  }

  const existing = await db.question.findMany({ where: { examId: input.examId } });
  const byText = new Map(existing.map((row) => [row.textAr, row]));

  let created = 0;
  let updated = 0;
  for (const question of input.questions) {
    const current = byText.get(question.textAr);
    const optionsJson = JSON.stringify(question.options);
    if (!current) {
      await db.question.create({
        data: {
          examId: input.examId,
          textAr: question.textAr,
          optionsJson,
          correctIndex: question.correctIndex,
          explanationAr: question.explanationAr ?? null,
        },
      });
      created += 1;
      continue;
    }
    const unchanged =
      current.optionsJson === optionsJson &&
      current.correctIndex === question.correctIndex &&
      current.explanationAr === (question.explanationAr ?? null);
    if (!unchanged) {
      await db.question.update({
        where: { id: current.id },
        data: { optionsJson, correctIndex: question.correctIndex, explanationAr: question.explanationAr ?? null },
      });
      updated += 1;
    }
  }

  let removed = 0;
  for (const row of existing) {
    if (!seenTexts.has(row.textAr)) {
      await db.question.delete({ where: { id: row.id } });
      removed += 1;
    }
  }

  const total = await db.question.count({ where: { examId: input.examId } });
  return { created, updated, removed, total };
}
