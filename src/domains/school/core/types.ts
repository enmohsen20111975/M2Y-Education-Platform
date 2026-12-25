import { z } from "zod";
import { lessonBlockSchema } from "@/domains/certifications/content-schema";

/**
 * Canonical school-domain contract (Wave W6 — Constitution §4/§8). The Zod
 * schemas below are the ONLY validation path for curriculum JSON files under
 * content/school/**. Types are inferred from the schemas — never duplicated.
 *
 * HARVEST-SCHOOL-MASTER: optional teacher-grade fields were added to the
 * lesson/question schemas (analogyAr, deepExplanationAr, blocks, trickWarningAr)
 * — 100% backward-compatible, every old file still validates unchanged.
 */

export const SCHOOL_SUBJECTS = ["math", "physics"] as const;
export type SchoolSubject = (typeof SCHOOL_SUBJECTS)[number];

export function isSchoolSubject(value: string): value is SchoolSubject {
  return (SCHOOL_SUBJECTS as readonly string[]).includes(value);
}

export const WorkedExampleSchema = z.object({
  problemAr: z.string().min(1),
  stepsAr: z.array(z.string().min(1)).min(1),
  finalAnswerAr: z.string().min(1),
});
export type WorkedExample = z.infer<typeof WorkedExampleSchema>;

export const LessonSchema = z.object({
  slug: z.string().min(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  objectivesAr: z.array(z.string().min(1)).min(1),
  /** KaTeX-ready formula strings (docs/04 — rendered with katex later). */
  formulasLatex: z.array(z.string().min(1)).min(1),
  workedExamples: z.array(WorkedExampleSchema).min(1),
  keyNotesAr: z.array(z.string().min(1)).min(1),
  /** «تشبيه مبسّط يقرّب الفكرة» — human-professor analogy (optional, rich). */
  analogyAr: z.string().min(1).optional(),
  /** Rich multi-paragraph professor narrative (optional, ≥2 paragraphs). */
  deepExplanationAr: z.array(z.string().min(1)).min(2).optional(),
  /** Optional full UX-1 pedagogical blocks (mind-map/diagram/exam-tip/...). */
  blocks: z.array(lessonBlockSchema).optional(),
});
export type Lesson = z.infer<typeof LessonSchema>;

export const PracticeQuestionSchema = z.object({
  id: z.string().min(1),
  promptAr: z.string().min(1),
  optionsAr: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanationStepsAr: z.array(z.string().min(1)).min(1),
  /** «مطب امتحان» — exam trap warning surfacing the classic pitfall (optional). */
  trickWarningAr: z.string().min(1).optional(),
});
export type PracticeQuestion = z.infer<typeof PracticeQuestionSchema>;

export const SchoolUnitSchema = z.object({
  slug: z.string().min(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  summaryAr: z.string().min(1),
  lessons: z.array(LessonSchema).min(1),
  practice: z.array(PracticeQuestionSchema).min(1),
});
export type SchoolUnit = z.infer<typeof SchoolUnitSchema>;

export const CurriculumFileSchema = z.object({
  subject: z.enum(SCHOOL_SUBJECTS),
  gradeLabelAr: z.string().min(1),
  units: z.array(SchoolUnitSchema).min(1),
});
export type CurriculumFile = z.infer<typeof CurriculumFileSchema>;

/** Deterministic grading result for one practice submission (server-side). */
export interface PracticeGradingResult {
  subject: SchoolSubject;
  unitSlug: string;
  total: number;
  answered: number;
  correct: number;
  scorePct: number;
  passed: boolean;
  perQuestion: Array<{
    id: string;
    chosenIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
    explanationStepsAr: readonly string[];
    /** Exam-trap warning when the source question carries one (optional). */
    trickWarningAr?: string;
  }>;
}

/** Content invariants enforced after Zod parse (Constitution §11 — fail fast). */
export interface CurriculumInvariants {
  minLessonsPerFile: number;
  minPracticePerFile: number;
}
export const CURRICULUM_INVARIANTS: CurriculumInvariants = {
  minLessonsPerFile: 2,
  minPracticePerFile: 5,
};
