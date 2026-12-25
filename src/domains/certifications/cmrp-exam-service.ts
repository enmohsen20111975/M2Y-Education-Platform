import type { UserRole } from "@prisma/client";
import { ApiError } from "@/core/auth/errors";
import { evaluateProductAccess } from "@/core/db/access";
import {
  getExamWithQuestions,
  listExamsByProduct,
  listUserExamAttemptsWithAnswers,
  recordExamAttempt,
  type ExamQuestionDto,
} from "@/core/db/exams";
import {
  buildPillarBreakdown,
  buildQuizReview,
  sanitizeAnswerPayload,
  type PillarBreakdownEntry,
  type QuizAnswerMap,
} from "@/lib/quiz-helpers";
import { loadCmrpContent } from "./cmrp-content";
import { CMRP_PRODUCT_SLUG } from "./cmrp-service";

/**
 * Canonical CMRP practice-exam service. Server-side rules (Constitution §9):
 *  - correct answers / explanations are NEVER sent before submission;
 *  - scoring & persistence happen exclusively through the exam DAL
 *    (recordExamAttempt grades from DB questions — client answers untrusted);
 *  - product access is re-verified on every call via the canonical access rule.
 */

export const CMRP_EXAM_SLUG = "cmrp-practice-exam" as const;

// ─────────────────────────── Payload types ───────────────────────────

export interface CmrpExamQuestionView {
  id: string;
  textAr: string;
  options: string[];
  pillarIndex: number;
  pillarTitleAr: string;
}

export interface CmrpExamAttemptSummary {
  id: string;
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
  submittedAt: string | null;
  breakdown: PillarBreakdownEntry[];
}

export interface CmrpExamPayload {
  exam: {
    id: string;
    slug: string;
    titleAr: string;
    titleEn: string | null;
    durationMin: number | null;
    passScore: number;
    questionCount: number;
  };
  questions: CmrpExamQuestionView[];
  attempts: CmrpExamAttemptSummary[];
}

export interface CmrpExamSubmitPayload {
  attempt: {
    id: string;
    score: number;
    total: number;
    percentage: number;
    passed: boolean;
  };
  breakdown: PillarBreakdownEntry[];
  review: Array<{
    questionId: string;
    pillarIndex: number;
    pillarTitleAr: string;
    textAr: string;
    options: string[];
    chosenIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
    explanationAr: string | null;
    reference: string;
  }>;
}

// ─────────────────────────── Internal helpers ───────────────────────────

interface QuestionMeta {
  pillarIndex: number;
  pillarTitleAr: string;
  reference: string;
}

function buildQuestionMetaMap(): Map<string, QuestionMeta> {
  const content = loadCmrpContent();
  const map = new Map<string, QuestionMeta>();
  for (const pillar of content.pillars) {
    for (const question of pillar.questions) {
      map.set(question.textAr, {
        pillarIndex: pillar.pillar.index,
        pillarTitleAr: pillar.pillar.titleAr,
        reference: question.reference,
      });
    }
  }
  return map;
}

function withPillars(questions: ExamQuestionDto[]): Array<ExamQuestionDto & { pillarIndex: number }> {
  const metaMap = buildQuestionMetaMap();
  return questions.map((question) => {
    const meta = metaMap.get(question.textAr);
    if (!meta) {
      throw new ApiError(
        "CONFLICT",
        409,
        "Exam question is missing from canonical content: run npm run db:seed:cmrp to resync.",
      );
    }
    return { ...question, pillarIndex: meta.pillarIndex };
  });
}

async function requireCmrpExamAccess(userId: string | null, role: UserRole | null) {
  const decision = await evaluateProductAccess(userId, role, CMRP_PRODUCT_SLUG);
  if (!decision.hasAccess) {
    if (!userId) {
      throw new ApiError("UNAUTHENTICATED", 401, "Authentication required to take the CMRP practice exam.");
    }
    throw new ApiError("FORBIDDEN", 403, "CMRP practice exam requires a verified subscription.");
  }
  return decision;
}

async function getCmrpExamId(): Promise<string> {
  const exams = await listExamsByProduct(CMRP_PRODUCT_SLUG);
  const exam = exams.find((row) => row.slug === CMRP_EXAM_SLUG);
  if (!exam) {
    throw new ApiError("NOT_FOUND", 404, `CMRP exam "${CMRP_EXAM_SLUG}" is not seeded. Run: npm run db:seed:cmrp`);
  }
  return exam.id;
}

function toSummary(
  attempt: { id: string; score: number; total: number; passed: boolean; submittedAt: Date | null },
  answers: QuizAnswerMap,
  questions: Array<ExamQuestionDto & { pillarIndex: number }>,
): CmrpExamAttemptSummary {
  return {
    id: attempt.id,
    score: attempt.score,
    total: attempt.total,
    percentage: attempt.total === 0 ? 0 : Math.round((attempt.score / attempt.total) * 1000) / 10,
    passed: attempt.passed,
    submittedAt: attempt.submittedAt ? attempt.submittedAt.toISOString() : null,
    breakdown: buildPillarBreakdown(questions, answers),
  };
}

// ─────────────────────────── Public API ───────────────────────────

export async function getCmrpExamForUser(
  userId: string | null,
  role: UserRole | null,
): Promise<CmrpExamPayload> {
  await requireCmrpExamAccess(userId, role);
  const examId = await getCmrpExamId();
  const examWithQuestions = await getExamWithQuestions(examId);
  if (!examWithQuestions) {
    throw new ApiError("NOT_FOUND", 404, "CMRP exam not found.");
  }
  const questions = withPillars(examWithQuestions.questions);
  const metaMap = buildQuestionMetaMap();

  const attempts = userId
    ? (await listUserExamAttemptsWithAnswers(userId, examId)).slice(0, 10)
        .map((attempt) => toSummary(attempt, attempt.answers, questions))
    : [];

  return {
    exam: {
      id: examWithQuestions.exam.id,
      slug: examWithQuestions.exam.slug,
      titleAr: examWithQuestions.exam.titleAr,
      titleEn: examWithQuestions.exam.titleEn,
      durationMin: examWithQuestions.exam.durationMin,
      passScore: examWithQuestions.exam.passScore,
      questionCount: questions.length,
    },
    questions: questions.map((question) => ({
      id: question.id,
      textAr: question.textAr,
      options: question.options,
      pillarIndex: question.pillarIndex,
      pillarTitleAr: metaMap.get(question.textAr)?.pillarTitleAr ?? "",
    })),
    attempts,
  };
}

export async function submitCmrpExam(
  userId: string,
  role: UserRole | null,
  rawAnswers: unknown,
): Promise<CmrpExamSubmitPayload> {
  await requireCmrpExamAccess(userId, role);
  const examId = await getCmrpExamId();
  const examWithQuestions = await getExamWithQuestions(examId);
  if (!examWithQuestions) {
    throw new ApiError("NOT_FOUND", 404, "CMRP exam not found.");
  }
  const questions = withPillars(examWithQuestions.questions);
  const metaMap = buildQuestionMetaMap();

  const sanitized = sanitizeAnswerPayload(questions, rawAnswers);
  if (!sanitized.ok) {
    throw new ApiError("INVALID_INPUT", 400, sanitized.error);
  }
  for (const question of questions) {
    const chosen = sanitized.answers[question.id];
    if (chosen !== undefined && chosen >= question.options.length) {
      throw new ApiError("INVALID_INPUT", 400, `Answer for question ${question.id} is out of options range.`);
    }
  }

  // Canonical server-side grading + persistence (client answers are never trusted).
  const attempt = await recordExamAttempt({ examId, userId, answers: sanitized.answers });

  const breakdown = buildPillarBreakdown(questions, sanitized.answers);
  const review = buildQuizReview(questions, sanitized.answers).map((row) => {
    const question = questions.find((item) => item.id === row.questionId);
    const meta = question ? metaMap.get(question.textAr) : undefined;
    return {
      questionId: row.questionId,
      pillarIndex: row.pillarIndex ?? 0,
      pillarTitleAr: meta?.pillarTitleAr ?? "",
      textAr: question?.textAr ?? "",
      options: question?.options ?? [],
      chosenIndex: row.chosenIndex,
      correctIndex: row.correctIndex,
      isCorrect: row.isCorrect,
      explanationAr: question?.explanationAr ?? null,
      reference: meta?.reference ?? "",
    };
  });

  return {
    attempt: toSummary(attempt, sanitized.answers, questions),
    breakdown,
    review,
  };
}
