/**
 * Canonical quiz analysis helpers (Constitution §4: one source of truth for
 * quiz scoring & breakdown logic).
 *
 * Persistence-time grading stays in the canonical exam DAL
 * (src/core/db/exams.ts → recordExamAttempt). This module is the shared pure
 * analysis engine used by the CMRP exam service (per-pillar breakdown, review
 * payloads) and by the QuizRunner UI — it never trusts client-side scoring as
 * the persisted truth; it only re-derives analytics from DB-graded answers.
 */

export interface QuizQuestionLike {
  id: string;
  /** The single correct option index (never exposed to unauthenticated UI). */
  correctIndex: number;
  /** Optional pillar tag used for per-pillar breakdowns (e.g. SMRP pillar). */
  pillarIndex?: number;
}

export type QuizAnswerMap = Record<string, number>;

export interface QuestionGrade {
  questionId: string;
  pillarIndex: number | null;
  chosenIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
}

export interface QuizScore {
  score: number;
  total: number;
  percentage: number;
  passed: boolean;
}

export interface PillarBreakdownEntry {
  pillarIndex: number;
  total: number;
  correct: number;
  percentage: number;
}

export interface QuizReviewRow extends QuestionGrade {
  /** Optional display fields supplied by the caller (service enriches). */
  text?: string;
  options?: string[];
  explanation?: string | null;
  pillarLabel?: string;
  /** Vetted source reference for the question (content-authored). */
  reference?: string | null;
}

// ─────────────────────────── Pure grading primitives ───────────────────────────

/** Single-answer correctness. Unanswered (undefined/NaN) is always incorrect. */
export function isAnswerCorrect(chosenIndex: number | undefined | null, correctIndex: number): boolean {
  return typeof chosenIndex === "number" && Number.isInteger(chosenIndex) && chosenIndex === correctIndex;
}

/**
 * Grades a full answer map against the canonical questions. Scores derive from
 * the question set (the DB canonical source), never from answer-map length.
 */
export function gradeAnswers(
  questions: readonly QuizQuestionLike[],
  answers: QuizAnswerMap,
): QuestionGrade[] {
  return questions.map((question) => {
    const chosen = answers[question.id];
    return {
      questionId: question.id,
      pillarIndex: typeof question.pillarIndex === "number" ? question.pillarIndex : null,
      chosenIndex: typeof chosen === "number" ? chosen : null,
      correctIndex: question.correctIndex,
      isCorrect: isAnswerCorrect(chosen, question.correctIndex),
    };
  });
}

/** Percentage (0-100, rounded to 1 decimal) from raw counts. */
export function percentageOf(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 1000) / 10;
}

export function isPassedScore(correct: number, total: number, passScore: number): boolean {
  if (total <= 0) return false;
  return (correct / total) * 100 >= passScore;
}

/** Aggregated score over a question set. */
export function computeQuizScore(
  questions: readonly QuizQuestionLike[],
  answers: QuizAnswerMap,
  passScore: number,
): QuizScore {
  const grades = gradeAnswers(questions, answers);
  const score = grades.filter((grade) => grade.isCorrect).length;
  const total = questions.length;
  return {
    score,
    total,
    percentage: percentageOf(score, total),
    passed: isPassedScore(score, total, passScore),
  };
}

// ─────────────────────────── Per-pillar analytics ───────────────────────────

/**
 * Builds the per-pillar performance breakdown, sorted by pillar index.
 * Questions without a pillar are grouped under pillarIndex 0 ("general").
 */
export function buildPillarBreakdown(
  questions: readonly QuizQuestionLike[],
  answers: QuizAnswerMap,
): PillarBreakdownEntry[] {
  const grades = gradeAnswers(questions, answers);
  const byPillar = new Map<number, { total: number; correct: number }>();
  for (const grade of grades) {
    const pillar = grade.pillarIndex ?? 0;
    const entry = byPillar.get(pillar) ?? { total: 0, correct: 0 };
    entry.total += 1;
    if (grade.isCorrect) entry.correct += 1;
    byPillar.set(pillar, entry);
  }
  return [...byPillar.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([pillarIndex, entry]) => ({
      pillarIndex,
      total: entry.total,
      correct: entry.correct,
      percentage: percentageOf(entry.correct, entry.total),
    }));
}

/**
 * Builds the review rows (chosen vs correct + explanation) for a submitted
 * attempt, preserving the canonical question order. Caller may enrich rows
 * with display fields (text/options/explanation/pillarLabel).
 */
export function buildQuizReview(
  questions: readonly QuizQuestionLike[],
  answers: QuizAnswerMap,
): QuizReviewRow[] {
  return gradeAnswers(questions, answers).map((grade) => ({
    ...grade,
  }));
}

// ─────────────────────────── Presentation helpers ───────────────────────────

/** Formats remaining seconds as mm:ss (quiz timer display). */
export function formatTimeRemaining(totalSeconds: number): string {
  const safe = Math.max(Math.floor(totalSeconds), 0);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** True when the countdown reached zero (timer-driven auto-submit). */
export function isTimerExpired(totalSeconds: number): boolean {
  return Math.max(Math.floor(totalSeconds), 0) <= 0;
}

/** Progress percent for the answer palette (answered / total). */
export function answeredProgress(answeredCount: number, totalQuestions: number): number {
  if (totalQuestions <= 0) return 0;
  return Math.round((Math.min(answeredCount, totalQuestions) / totalQuestions) * 100);
}

/**
 * Validates a client answer payload shape before it reaches the DAL:
 * every key must reference a known question and every value must be an
 * integer option index within range. Returns the sanitized map or an error.
 */
export function sanitizeAnswerPayload(
  questions: readonly QuizQuestionLike[],
  raw: unknown,
): { ok: true; answers: QuizAnswerMap } | { ok: false; error: string } {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "answers must be an object of questionId -> optionIndex." };
  }
  const byId = new Map(questions.map((question) => [question.id, question]));
  const answers: QuizAnswerMap = {};
  for (const [questionId, chosen] of Object.entries(raw as Record<string, unknown>)) {
    const question = byId.get(questionId);
    if (!question) return { ok: false, error: `Unknown question id: ${questionId}` };
    if (typeof chosen !== "number" || !Number.isInteger(chosen) || chosen < 0) {
      return { ok: false, error: `Answer for question ${questionId} must be a non-negative integer.` };
    }
    // NOTE: option-count checks happen at the service layer (options length).
    answers[questionId] = chosen;
  }
  return { ok: true, answers };
}
