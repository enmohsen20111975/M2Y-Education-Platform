/**
 * Mock-exam engine (Wave S3-EDGE) — pure, deterministic, zero side effects.
 * Same config + same seed → the exact same paper and the exact same grading,
 * forever. Selection spreads questions across units (round-robin over a
 * seeded shuffle) so the weak-topic analytics stay meaningful.
 */

// ─────────────────────────── Contracts ───────────────────────────

export const EXAM_MODES = ["full-mock", "quick-drill", "unit-focus"] as const;
export type ExamMode = (typeof EXAM_MODES)[number];

export const EXAM_GRADES = ["grade10", "grade11", "grade12"] as const;
export type ExamGrade = (typeof EXAM_GRADES)[number];

export const EXAM_SUBJECTS = ["math", "physics"] as const;
export type ExamSubject = (typeof EXAM_SUBJECTS)[number];

export interface ExamConfig {
  mode: ExamMode;
  grade: ExamGrade;
  subject: ExamSubject;
  /** unit-focus only. */
  unitSlug?: string;
}

export interface ExamQuestion {
  id: string;
  grade: ExamGrade;
  subject: ExamSubject;
  unitSlug: string;
  unitTitleAr: string;
  unitTitleEn: string;
  promptAr: string;
  optionsAr: readonly string[];
  correctIndex: number;
  explanationStepsAr: readonly string[];
  trickWarningAr?: string;
}

export interface ExamPaper {
  config: ExamConfig;
  seed: number;
  durationSeconds: number;
  questions: ExamQuestion[];
}

export interface ExamQuestionResult {
  id: string;
  chosenIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanationStepsAr: readonly string[];
  trickWarningAr?: string;
}

export interface ExamUnitBreakdown {
  unitSlug: string;
  unitTitleAr: string;
  unitTitleEn: string;
  correct: number;
  total: number;
  accuracyPct: number;
}

export interface ExamGrading {
  total: number;
  answered: number;
  correct: number;
  scorePct: number;
  passed: boolean;
  perQuestion: ExamQuestionResult[];
  /** Weakest units first — the actionable part of the report. */
  unitBreakdown: ExamUnitBreakdown[];
}

// ─────────────────────────── Mode constants ───────────────────────────

export const EXAM_MODE_RULES: Readonly<
  Record<ExamMode, { questions: number; durationSeconds: number }>
> = {
  "full-mock": { questions: 20, durationSeconds: 30 * 60 },
  "quick-drill": { questions: 10, durationSeconds: 10 * 60 },
  "unit-focus": { questions: 12, durationSeconds: 12 * 60 },
};

export const EXAM_PASS_THRESHOLD_PCT = 50;

// ─────────────────────────── Deterministic PRNG ───────────────────────────

/** mulberry32 — tiny, fast, well-distributed; pure given the seed. */
export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const a = copy[i] as T;
    const b = copy[j] as T;
    copy[i] = b;
    copy[j] = a;
  }
  return copy;
}

// ─────────────────────────── Paper builder ───────────────────────────

/**
 * Builds one exam paper from the given pool. Unit-focus draws only from the
 * chosen unit; full-mock and quick-drill round-robin across units (shuffled
 * once per paper) so every unit is represented in analytics.
 */
export function buildExamPaper(
  pool: readonly ExamQuestion[],
  config: ExamConfig,
  seed: number,
): ExamPaper {
  const rules = EXAM_MODE_RULES[config.mode];
  const random = mulberry32(seed);
  const wanted = rules.questions;

  const relevant =
    config.mode === "unit-focus" && config.unitSlug
      ? pool.filter((q) => q.grade === config.grade && q.subject === config.subject && q.unitSlug === config.unitSlug)
      : pool.filter((q) => q.grade === config.grade && q.subject === config.subject);

  const byUnit = new Map<string, ExamQuestion[]>();
  for (const question of relevant) {
    const list = byUnit.get(question.unitSlug) ?? [];
    list.push(question);
    byUnit.set(question.unitSlug, list);
  }

  const unitOrder = seededShuffle([...byUnit.keys()], random);
  const unitQueues = unitOrder.map((slug) => seededShuffle(byUnit.get(slug) ?? [], random));

  const selected: ExamQuestion[] = [];
  let exhausted = false;
  while (selected.length < wanted && !exhausted) {
    exhausted = true;
    for (const queue of unitQueues) {
      const next = queue.shift();
      if (next) {
        selected.push(next);
        exhausted = false;
        if (selected.length >= wanted) break;
      }
    }
  }

  return {
    config,
    seed,
    durationSeconds: rules.durationSeconds,
    questions: selected,
  };
}

// ─────────────────────────── Grading ───────────────────────────

/**
 * Grades one attempt deterministically: per-question correctness, score,
 * pass state and a per-unit breakdown sorted weakest-first (accuracy
 * ascending, ties keep stable insertion order).
 */
export function gradeExamAttempt(
  paper: ExamPaper,
  answers: Readonly<Record<string, number>>,
): ExamGrading {
  const perQuestion: ExamQuestionResult[] = [];
  const unitStats = new Map<string, { titleAr: string; titleEn: string; correct: number; total: number }>();
  let answered = 0;
  let correct = 0;

  for (const question of paper.questions) {
    const chosen = Object.prototype.hasOwnProperty.call(answers, question.id)
      ? answers[question.id]
      : null;
    const hasAnswer = chosen !== null && Number.isInteger(chosen);
    if (hasAnswer) answered += 1;
    const isCorrect = hasAnswer && chosen === question.correctIndex;
    if (isCorrect) correct += 1;
    perQuestion.push({
      id: question.id,
      chosenIndex: hasAnswer ? (chosen as number) : null,
      correctIndex: question.correctIndex,
      isCorrect,
      explanationStepsAr: question.explanationStepsAr,
      ...(question.trickWarningAr ? { trickWarningAr: question.trickWarningAr } : {}),
    });

    const stats = unitStats.get(question.unitSlug) ?? {
      titleAr: question.unitTitleAr,
      titleEn: question.unitTitleEn,
      correct: 0,
      total: 0,
    };
    stats.total += 1;
    if (isCorrect) stats.correct += 1;
    unitStats.set(question.unitSlug, stats);
  }

  const total = paper.questions.length;
  const scorePct = total === 0 ? 0 : (correct / total) * 100;
  const unitBreakdown: ExamUnitBreakdown[] = [...unitStats.entries()]
    .map(([unitSlug, stats]) => ({
      unitSlug,
      unitTitleAr: stats.titleAr,
      unitTitleEn: stats.titleEn,
      correct: stats.correct,
      total: stats.total,
      accuracyPct: stats.total === 0 ? 0 : (stats.correct / stats.total) * 100,
    }))
    .sort((a, b) => a.accuracyPct - b.accuracyPct);

  return {
    total,
    answered,
    correct,
    scorePct,
    passed: scorePct >= EXAM_PASS_THRESHOLD_PCT,
    perQuestion,
    unitBreakdown,
  };
}
