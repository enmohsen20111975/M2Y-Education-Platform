import type { UserRole } from "@prisma/client";
import { ApiError } from "@/core/auth/errors";
import { sliceExamQuestions } from "@/domains/certifications/multi-cert-content";
import {
  buildPillarBreakdown,
  computeQuizScore,
  gradeAnswers,
  sanitizeAnswerPayload,
  type PillarBreakdownEntry,
  type QuizAnswerMap,
} from "@/lib/quiz-helpers";
import type { MultiCertExamGetPayload, MultiCertExamSubmitPayload } from "./payload-types";
import { requireCatalogEntry, requirePack, resolveAccess } from "./pack-context";

/**
 * Multi-certification practice-exam service. Server-side rules (Constitution
 * §9): correct answers / explanations are NEVER included in the GET payload;
 * grading happens exclusively here through the canonical quiz engine (client
 * answers untrusted). Guests receive and may grade only the documented
 * preview subset — beyond-preview submissions are always a 402 upgrade prompt.
 */

export async function buildMultiCertExam(
  userId: string | null,
  role: UserRole | null,
  slug: string,
): Promise<MultiCertExamGetPayload> {
  const entry = requireCatalogEntry(slug);
  const pack = requirePack(slug);
  const access = await resolveAccess(userId, role);
  const served = sliceExamQuestions(pack, access.hasAccess);
  const moduleBySlug = new Map(pack.modules.map((module) => [module.slug, module]));
  return {
    certification: { slug: entry.slug, code: entry.code, titleAr: entry.titleAr, badgeColor: entry.badgeColor },
    exam: {
      officialQuestionsCount: pack.manifest.examInfo.questionsCount,
      bankQuestionsCount: pack.examBank.questions.length,
      servedQuestionsCount: served.length,
      durationMin: pack.manifest.examInfo.durationMin,
      passScore: pack.manifest.examInfo.passScore,
      formatAr: pack.manifest.examInfo.formatAr,
    },
    mode: access.hasAccess ? "full" : "preview",
    access,
    questions: served.map((question) => ({
      id: question.id,
      textAr: question.textAr,
      options: question.options,
      moduleLabel: moduleBySlug.get(question.moduleSlug)?.titleAr ?? question.moduleSlug,
      difficulty: question.difficulty,
    })),
  };
}

export async function gradeMultiCertExamSubmission(
  userId: string | null,
  role: UserRole | null,
  slug: string,
  rawAnswers: unknown,
): Promise<MultiCertExamSubmitPayload> {
  const pack = requirePack(slug);
  const access = await resolveAccess(userId, role);

  const allQuestions = pack.examBank.questions;
  const byId = new Map(allQuestions.map((question) => [question.id, question]));
  const moduleBySlug = new Map(pack.modules.map((module) => [module.slug, module]));
  const sanitized = sanitizeAnswerPayload(
    allQuestions.map((question) => ({
      id: question.id,
      correctIndex: question.correctIndex,
      pillarIndex: moduleBySlug.get(question.moduleSlug)?.index ?? 0,
    })),
    rawAnswers,
  );
  if (!sanitized.ok) {
    throw new ApiError("INVALID_INPUT", 400, sanitized.error);
  }
  for (const [questionId, chosen] of Object.entries(sanitized.answers)) {
    const question = byId.get(questionId);
    if (question && chosen >= question.options.length) {
      throw new ApiError("INVALID_INPUT", 400, `Answer for ${questionId} is out of options range.`);
    }
  }

  const served = sliceExamQuestions(pack, access.hasAccess);
  if (!access.hasAccess) {
    const servedIds = new Set(served.map((question) => question.id));
    const outside = Object.keys(sanitized.answers).filter((id) => !servedIds.has(id));
    if (outside.length > 0) {
      // Beyond-preview grading is always an upgrade prompt (402), even for
      // guests — the preview subset is exactly what anonymous users may grade.
      throw new ApiError(
        "FORBIDDEN",
        402,
        "تصحيح أسئلة البنك الكامل يتطلب اشتراك CERTIFICATIONS فعّالاً — المعاينة المجانية تقتصر على أسئلة المعاينة.",
      );
    }
  }

  const quizLike = served.map((question) => ({
    id: question.id,
    correctIndex: question.correctIndex,
    pillarIndex: moduleBySlug.get(question.moduleSlug)?.index ?? 0,
  }));
  const answers: QuizAnswerMap = Object.fromEntries(
    Object.entries(sanitized.answers).filter(([id]) => quizLike.some((question) => question.id === id)),
  );

  const attempt = computeQuizScore(quizLike, answers, pack.manifest.examInfo.passScore);
  const breakdown: PillarBreakdownEntry[] = buildPillarBreakdown(quizLike, answers);
  const pillarLabels: Record<number, string> = {};
  for (const moduleEntry of pack.modules) {
    pillarLabels[moduleEntry.index] = moduleEntry.titleAr;
  }

  const grades = gradeAnswers(quizLike, answers);
  const review = grades.map((grade) => {
    const question = byId.get(grade.questionId);
    const owningModule = question ? moduleBySlug.get(question.moduleSlug) : undefined;
    return {
      questionId: grade.questionId,
      textAr: question?.textAr ?? "",
      options: question?.options ?? [],
      chosenIndex: grade.chosenIndex,
      correctIndex: grade.correctIndex,
      isCorrect: grade.isCorrect,
      explanationAr: question?.explanationAr ?? "",
      reference: question?.reference ?? "",
      moduleLabel: owningModule?.titleAr ?? "",
    };
  });

  return { attempt, passScore: pack.manifest.examInfo.passScore, breakdown, pillarLabels, review };
}
