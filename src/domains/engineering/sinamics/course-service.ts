/**
 * SINAMICS MasterClass course service (Wave S3-BRAVE) — loads the bilingual
 * curriculum pack from `content/engineering/sinamics/course.json`, validates
 * it once through the canonical Zod schema, and exposes typed accessors for
 * the 4-tab route (curriculum, inverter lab, motor lab, PID lab).
 *
 * Zero I/O at request time — the pack is bundled statically (Constitution §8:
 * one canonical content source per concept).
 */
import { z } from "zod";
import courseJson from "../../../../content/engineering/sinamics/course.json";
import type { SinamicsCourse } from "./types";

const CourseTermSchema = z.object({ term: z.string().min(1), glossAr: z.string().min(1) });

const CourseFormulaSchema = z.object({
  latex: z.string().min(1),
  captionAr: z.string().min(1),
  captionEn: z.string().min(1),
});

const CourseLessonSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  durationMin: z.number().int().positive(),
  contentEn: z.string().min(80),
  contentAr: z.string().min(80),
  keyTerms: z.array(CourseTermSchema).min(1),
  formulas: z.array(CourseFormulaSchema).min(1),
  fieldTipAr: z.string().min(20),
  fieldTipEn: z.string().min(20),
});

const CourseModuleSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  summaryAr: z.string().min(1),
  summaryEn: z.string().min(1),
  labTab: z.enum(["inverter", "motor", "pid"]).optional(),
  lessons: z.array(CourseLessonSchema).min(1),
});

const CourseParameterSchema = z.object({
  code: z.string().regex(/^P\d{4}$/),
  nameAr: z.string().min(1),
  nameEn: z.string().min(1),
  range: z.string().min(1),
  defaultValue: z.string().min(1),
  unit: z.string(),
  descriptionAr: z.string().min(20),
  descriptionEn: z.string().min(20),
});

const CourseFaultSchema = z.object({
  code: z.string().regex(/^[FfAa]\d{4,5}$/),
  nameAr: z.string().min(1),
  nameEn: z.string().min(1),
  causeAr: z.string().min(10),
  causeEn: z.string().min(10),
  remedyAr: z.string().min(10),
  remedyEn: z.string().min(10),
});

const CourseQuizItemSchema = z.object({
  id: z.number().int().positive(),
  questionAr: z.string().min(10),
  questionEn: z.string().min(10),
  optionsAr: z.array(z.string().min(1)).min(2),
  optionsEn: z.array(z.string().min(1)).min(2),
  correctIndex: z.number().int().nonnegative(),
  explanationAr: z.string().min(20),
});

export const SinamicsCourseSchema = z.object({
  id: z.string().min(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  subtitleAr: z.string().min(1),
  subtitleEn: z.string().min(1),
  level: z.enum(["intermediate"]),
  durationHours: z.number().positive(),
  positioningAr: z.array(z.string().min(1)).min(1),
  positioningEn: z.array(z.string().min(1)).min(1),
  modules: z.array(CourseModuleSchema).min(1),
  parameters: z.array(CourseParameterSchema).min(1),
  faults: z.array(CourseFaultSchema).min(1),
  quiz: z.array(CourseQuizItemSchema).min(1),
});

function loadCourse(): SinamicsCourse {
  const parsed = SinamicsCourseSchema.safeParse(courseJson);
  if (!parsed.success) {
    throw new Error(`SINAMICS course pack failed schema validation: ${parsed.error.issues[0]?.message ?? "unknown"}`);
  }
  return parsed.data as SinamicsCourse;
}

const COURSE: SinamicsCourse = loadCourse();

export function getCourse(): SinamicsCourse {
  return COURSE;
}

export function listModules(): SinamicsCourse["modules"] {
  return [...COURSE.modules].sort((a, b) => a.order - b.order);
}

export function courseLessonCount(): number {
  return COURSE.modules.reduce((acc, m) => acc + m.lessons.length, 0);
}

export function listParameters(): SinamicsCourse["parameters"] {
  return COURSE.parameters;
}

export function findParameter(code: string): SinamicsCourse["parameters"][number] | undefined {
  return COURSE.parameters.find((p) => p.code.toLowerCase() === code.toLowerCase());
}

export function listFaults(): SinamicsCourse["faults"] {
  return COURSE.faults;
}

export function listQuiz(): SinamicsCourse["quiz"] {
  return COURSE.quiz;
}

export function totalDurationMin(): number {
  return COURSE.modules.reduce(
    (acc, m) => acc + m.lessons.reduce((lessonAcc, lesson) => lessonAcc + lesson.durationMin, 0),
    0,
  );
}

/**
 * Integrity probe used by the wave tests: every lesson carries a paired lab
 * hint or not, quiz indices are in range, and AR/EN content is non-trivially
 * paired everywhere.
 */
export function courseIntegrityReport(): {
  modules: number;
  lessons: number;
  parameters: number;
  faults: number;
  quiz: number;
  quizAnswersValid: boolean;
  arEnParityValid: boolean;
} {
  const lessons = courseLessonCount();
  const quizAnswersValid = COURSE.quiz.every((q) => q.correctIndex >= 0 && q.correctIndex < q.optionsAr.length && q.correctIndex < q.optionsEn.length);
  const arEnParityValid =
    COURSE.modules.every((m) => m.titleAr.length > 0 && m.titleEn.length > 0 && m.lessons.every((l) => l.titleAr.length > 0 && l.titleEn.length > 0 && l.contentAr.length >= l.contentEn.length * 0.5 && l.contentEn.length >= l.contentAr.length * 0.5)) &&
    COURSE.parameters.every((p) => p.nameAr.length > 0 && p.nameEn.length > 0) &&
    COURSE.faults.every((f) => f.nameAr.length > 0 && f.nameEn.length > 0) &&
    COURSE.quiz.every((q) => q.optionsAr.length === q.optionsEn.length);
  return {
    modules: COURSE.modules.length,
    lessons,
    parameters: COURSE.parameters.length,
    faults: COURSE.faults.length,
    quiz: COURSE.quiz.length,
    quizAnswersValid,
    arEnParityValid,
  };
}
