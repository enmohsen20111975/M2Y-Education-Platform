/**
 * Grade 10/11 curriculum packs contract (Wave S3-EDGE). The lesson and
 * question shapes are REUSED verbatim from the canonical school schemas
 * (Constitution §4 — zero duplication); this module adds only the pack-level
 * envelope, strict invariants, and a KaTeX purity guard that fails fast at
 * load time so no raw/unwrapped LaTeX or mixed-direction math can ever ship.
 */

import { z } from "zod";
import {
  LessonSchema,
  PracticeQuestionSchema,
  SCHOOL_SUBJECTS,
  type Lesson,
  type PracticeQuestion,
} from "@/domains/school/core/types";

export const GRADE_LEVELS = ["grade10", "grade11"] as const;
export type GradeLevel = (typeof GRADE_LEVELS)[number];

export function isGradeLevel(value: string): value is GradeLevel {
  return (GRADE_LEVELS as readonly string[]).includes(value);
}

export const GRADE_PACK_INVARIANTS = {
  /** Minimum deep lessons per pack (task spec: exactly 6 authored). */
  minLessonsPerPack: 6,
  /** Minimum graded MCQs per pack (task spec: exactly 30 authored). */
  minQuestionsPerPack: 30,
} as const;

const GradeUnitSchema = z.object({
  slug: z.string().min(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  summaryAr: z.string().min(1),
  lessons: z.array(LessonSchema).min(1),
  practice: z.array(PracticeQuestionSchema).min(1),
});

export const GradePackSchema = z.object({
  grade: z.enum(GRADE_LEVELS),
  subject: z.enum(SCHOOL_SUBJECTS),
  /** Egyptian curriculum year, e.g. "2025/2026" (docs/08 §4). */
  curriculumYear: z.string().regex(/^\d{4}\/\d{4}$/),
  gradeLabelAr: z.string().min(1),
  gradeLabelEn: z.string().min(1),
  units: z.array(GradeUnitSchema).min(1),
});

export type GradePack = z.infer<typeof GradePackSchema>;
export type GradeUnit = z.infer<typeof GradeUnitSchema>;
export type GradeLesson = Lesson;
export type GradeQuestion = PracticeQuestion;

// ─────────────────────────── KaTeX purity guard ───────────────────────────

const ARABIC_PATTERN = /[\u0600-\u06FF]/;

/** Strips every `$...$` segment, leaving only pure prose. */
function stripMathSegments(text: string): string {
  return text.replace(/\$[^$\n]*\$/g, "");
}

export interface PurityViolation {
  field: string;
  kind: "unpaired-dollar" | "raw-latex" | "arabic-in-math";
  sample: string;
}

/**
 * Pure checker for one learner-facing string: every `$` must be paired, no
 * LaTeX command may live outside `$...$`, and no Arabic letter may appear
 * inside a math segment (docs/08 §4 — zero mixed x/س glitches).
 */
export function checkKaTeXPurity(text: string, field: string): PurityViolation[] {
  const violations: PurityViolation[] = [];
  if ((text.match(/\$/g) ?? []).length % 2 !== 0) {
    violations.push({ field, kind: "unpaired-dollar", sample: text.slice(0, 80) });
  }
  const prose = stripMathSegments(text);
  if (/\\[a-zA-Z]+/.test(prose)) {
    violations.push({ field, kind: "raw-latex", sample: text.slice(0, 80) });
  }
  for (const segment of text.match(/\$[^$\n]*\$/g) ?? []) {
    if (ARABIC_PATTERN.test(segment)) {
      violations.push({ field, kind: "arabic-in-math", sample: segment.slice(0, 80) });
      break;
    }
  }
  return violations;
}

/** Collects every prose field of a pack and validates its purity. */
export function collectPackPurityViolations(pack: GradePack, file: string): PurityViolation[] {
  const violations: PurityViolation[] = [];
  const check = (text: string, field: string) => {
    if (text) violations.push(...checkKaTeXPurity(text, `${file}:${field}`));
  };
  check(pack.gradeLabelAr, "gradeLabelAr");
  for (const unit of pack.units) {
    check(unit.titleAr, `${unit.slug}.titleAr`);
    check(unit.summaryAr, `${unit.slug}.summaryAr`);
    for (const lesson of unit.lessons) {
      check(lesson.titleAr, `${unit.slug}/${lesson.slug}.titleAr`);
      check(lesson.analogyAr ?? "", `${unit.slug}/${lesson.slug}.analogyAr`);
      lesson.objectivesAr.forEach((text, i) => check(text, `${unit.slug}/${lesson.slug}.objectives[${i}]`));
      (lesson.deepExplanationAr ?? []).forEach((text, i) =>
        check(text, `${unit.slug}/${lesson.slug}.deep[${i}]`),
      );
      lesson.keyNotesAr.forEach((text, i) => check(text, `${unit.slug}/${lesson.slug}.notes[${i}]`));
      lesson.workedExamples.forEach((example, i) => {
        check(example.problemAr, `${unit.slug}/${lesson.slug}.we${i}.problem`);
        example.stepsAr.forEach((text, j) => check(text, `${unit.slug}/${lesson.slug}.we${i}.step[${j}]`));
        check(example.finalAnswerAr, `${unit.slug}/${lesson.slug}.we${i}.answer`);
      });
    }
    for (const question of unit.practice) {
      check(question.promptAr, `${unit.slug}/${question.id}.prompt`);
      question.optionsAr.forEach((text, i) => check(text, `${unit.slug}/${question.id}.option[${i}]`));
      question.explanationStepsAr.forEach((text, i) =>
        check(text, `${unit.slug}/${question.id}.step[${i}]`),
      );
      check(question.trickWarningAr ?? "", `${unit.slug}/${question.id}.trick`);
    }
  }
  return violations;
}

/** Pack-level structural invariants (fail fast, Constitution §11). */
export function assertPackInvariants(pack: GradePack, file: string): void {
  const lessonCount = pack.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
  const questionCount = pack.units.reduce((sum, unit) => sum + unit.practice.length, 0);
  if (lessonCount < GRADE_PACK_INVARIANTS.minLessonsPerPack) {
    throw new Error(
      `${file}: needs at least ${GRADE_PACK_INVARIANTS.minLessonsPerPack} lessons (found ${lessonCount}).`,
    );
  }
  if (questionCount < GRADE_PACK_INVARIANTS.minQuestionsPerPack) {
    throw new Error(
      `${file}: needs at least ${GRADE_PACK_INVARIANTS.minQuestionsPerPack} questions (found ${questionCount}).`,
    );
  }
  const questionIds = new Set<string>();
  for (const unit of pack.units) {
    for (const question of unit.practice) {
      if (questionIds.has(question.id)) {
        throw new Error(`${file}: duplicate question id "${question.id}".`);
      }
      questionIds.add(question.id);
    }
  }
  const purityViolations = collectPackPurityViolations(pack, file);
  if (purityViolations.length > 0) {
    const first = purityViolations[0];
    throw new Error(
      `${file}: KaTeX purity violation (${first.kind}) at ${first.field} — "${first.sample}".`,
    );
  }
}
