import {
  buildRemedialLinks,
  classifyMastery,
  MASTERY_LABELS,
  type MasteryLevel,
  type QuestionBankQuestionRecord,
  type RemedialLinks,
} from "./types";

/**
 * Pinpoint weakness diagnostic engine (Wave S4-CHROME). 100% deterministic,
 * pure functions over the aggregated bank: a balanced multi-unit test-set
 * builder that simulates real exam diversity, plus the Ministry-style
 * diagnostic report that grades every unit/lesson, classifies mastery
 * (Strong ≥80% / Needs Review 50–79% / Weakness <50%) and emits an actionable
 * remedial plan linking each hotspot to its exact lesson, cheat sheet and
 * Foundations bootcamp. No randomness, no fake data — every number derives
 * from the learner's real answers (unanswered counts against the score,
 * exactly like a real exam).
 */

/** Configurable countdown durations with a balanced question budget each. */
export const DIAGNOSTIC_DURATIONS = [
  { minutes: 15, questions: 12 },
  { minutes: 30, questions: 24 },
  { minutes: 45, questions: 36 },
] as const;

export type DiagnosticDuration = (typeof DIAGNOSTIC_DURATIONS)[number]["minutes"];

export function isDiagnosticDuration(value: number): value is DiagnosticDuration {
  return DIAGNOSTIC_DURATIONS.some((option) => option.minutes === value);
}

export function diagnosticQuestionBudget(minutes: DiagnosticDuration): number {
  return DIAGNOSTIC_DURATIONS.find((option) => option.minutes === minutes)?.questions ?? 0;
}

/**
 * Balanced multi-unit mix: deterministic round-robin across ALL units in
 * canonical order (subject/file/unit order), one question per unit per pass,
 * so every unit is represented before any unit gets a second question.
 */
export function buildDiagnosticSet(
  records: readonly QuestionBankQuestionRecord[],
  minutes: DiagnosticDuration,
): QuestionBankQuestionRecord[] {
  const budget = diagnosticQuestionBudget(minutes);
  const byUnit = new Map<string, QuestionBankQuestionRecord[]>();
  for (const record of records) {
    const key = `${record.subject}|${record.unitSlug}`;
    const bucket = byUnit.get(key);
    if (bucket) bucket.push(record);
    else byUnit.set(key, [record]);
  }
  const unitBuckets = [...byUnit.values()];
  const picked: QuestionBankQuestionRecord[] = [];
  const cursors = unitBuckets.map(() => 0);
  while (picked.length < budget && cursors.some((cursor, index) => cursor < unitBuckets[index].length)) {
    for (let index = 0; index < unitBuckets.length && picked.length < budget; index += 1) {
      const bucket = unitBuckets[index];
      const cursor = cursors[index];
      if (cursor < bucket.length) {
        picked.push(bucket[cursor]);
        cursors[index] = cursor + 1;
      }
    }
  }
  return picked;
}

/** Question id → chosen option index (same shape the school practice uses). */
export type DiagnosticAnswers = Record<string, number>;

export interface DiagnosticQuestionOutcome {
  id: string;
  chosenIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
}

export interface DiagnosticLessonReport {
  lessonSlug: string;
  lessonTitleAr: string;
  total: number;
  answered: number;
  correct: number;
  accuracyPct: number;
  mastery: MasteryLevel;
}

export interface DiagnosticUnitReport {
  subject: QuestionBankQuestionRecord["subject"];
  unitSlug: string;
  unitTitleAr: string;
  total: number;
  answered: number;
  correct: number;
  accuracyPct: number;
  mastery: MasteryLevel;
  lessons: DiagnosticLessonReport[];
}

/** One weakness-hotspot remediation step with its exact study links. */
export interface DiagnosticRemedialAction extends RemedialLinks {
  subject: QuestionBankQuestionRecord["subject"];
  unitSlug: string;
  unitTitleAr: string;
  accuracyPct: number;
  mastery: MasteryLevel;
  masteryLabelAr: string;
  weakestLessonTitleAr: string | null;
}

export interface DiagnosticReport {
  total: number;
  answered: number;
  correct: number;
  scorePct: number;
  units: DiagnosticUnitReport[];
  remedialPlan: DiagnosticRemedialAction[];
}

/** Deterministic per-question grading (client-side, same code as any server). */
export function gradeDiagnosticAnswers(
  questions: readonly QuestionBankQuestionRecord[],
  answers: DiagnosticAnswers,
): DiagnosticQuestionOutcome[] {
  return questions.map((question) => {
    const chosen = answers[question.id];
    const chosenIndex = typeof chosen === "number" && Number.isInteger(chosen) && chosen >= 0 && chosen < question.optionsAr.length ? chosen : null;
    return {
      id: question.id,
      chosenIndex,
      correctIndex: question.correctIndex,
      isCorrect: chosenIndex === question.correctIndex,
    };
  });
}

function accuracyPct(correct: number, total: number): number {
  return total === 0 ? 0 : Math.round((correct / total) * 1000) / 10;
}

/**
 * The pinpoint weakness report. Accuracy divides by the unit's FULL question
 * count in the test set (unanswered = incorrect, like a real exam), every
 * unit is classified, and every non-strong unit produces a remedial action
 * sorted weakest-first with direct links to the exact lesson page,
 * cheat-sheet studio, Foundations bootcamp and pre-filtered practice.
 */
export function buildDiagnosticReport(
  questions: readonly QuestionBankQuestionRecord[],
  answers: DiagnosticAnswers,
): DiagnosticReport {
  const outcomes = gradeDiagnosticAnswers(questions, answers);
  const outcomeById = new Map(outcomes.map((outcome) => [outcome.id, outcome]));

  const byUnit = new Map<string, { record: QuestionBankQuestionRecord; outcome: DiagnosticQuestionOutcome }[]>();
  for (const question of questions) {
    const key = `${question.subject}|${question.unitSlug}`;
    const bucket = byUnit.get(key);
    const entry = { record: question, outcome: outcomeById.get(question.id)! };
    if (bucket) bucket.push(entry);
    else byUnit.set(key, [entry]);
  }

  const units: DiagnosticUnitReport[] = [];
  for (const [, entries] of byUnit) {
    const first = entries[0].record;
    const correct = entries.filter((entry) => entry.outcome.isCorrect).length;
    const answered = entries.filter((entry) => entry.outcome.chosenIndex !== null).length;

    const byLesson = new Map<string, { titleAr: string; total: number; correct: number }>();
    for (const { record, outcome } of entries) {
      if (!record.lessonSlug) continue;
      const bucket = byLesson.get(record.lessonSlug);
      const target = bucket ?? { titleAr: record.lessonTitleAr ?? record.lessonSlug, total: 0, correct: 0 };
      target.total += 1;
      if (outcome.isCorrect) target.correct += 1;
      byLesson.set(record.lessonSlug, target);
    }
    const lessons: DiagnosticLessonReport[] = [...byLesson.entries()]
      .map(([lessonSlug, stat]) => {
        const lessonPct = accuracyPct(stat.correct, stat.total);
        return {
          lessonSlug,
          lessonTitleAr: stat.titleAr,
          total: stat.total,
          answered: 0,
          correct: stat.correct,
          accuracyPct: lessonPct,
          mastery: classifyMastery(lessonPct),
        };
      })
      .sort((a, b) => a.accuracyPct - b.accuracyPct || a.lessonSlug.localeCompare(b.lessonSlug));

    const pct = accuracyPct(correct, entries.length);
    units.push({
      subject: first.subject,
      unitSlug: first.unitSlug,
      unitTitleAr: first.unitTitleAr,
      total: entries.length,
      answered,
      correct,
      accuracyPct: pct,
      mastery: classifyMastery(pct),
      lessons,
    });
  }

  units.sort((a, b) => a.accuracyPct - b.accuracyPct || a.unitTitleAr.localeCompare(b.unitTitleAr));

  const remedialPlan: DiagnosticRemedialAction[] = units
    .filter((unit) => unit.mastery !== "strong")
    .map((unit) => {
      const weakestLesson = unit.lessons.find((lesson) => lesson.mastery === "weakness-hotspot") ?? null;
      return {
        ...buildRemedialLinks(unit.subject, unit.unitSlug),
        subject: unit.subject,
        unitSlug: unit.unitSlug,
        unitTitleAr: unit.unitTitleAr,
        accuracyPct: unit.accuracyPct,
        mastery: unit.mastery,
        masteryLabelAr: MASTERY_LABELS[unit.mastery].ar,
        weakestLessonTitleAr: weakestLesson?.lessonTitleAr ?? null,
      };
    });

  const total = questions.length;
  const correct = outcomes.filter((outcome) => outcome.isCorrect).length;
  return {
    total,
    answered: outcomes.filter((outcome) => outcome.chosenIndex !== null).length,
    correct,
    scorePct: accuracyPct(correct, total),
    units,
    remedialPlan,
  };
}
