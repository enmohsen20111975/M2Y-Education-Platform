import { z } from "zod";
import { SCHOOL_SUBJECTS, type SchoolSubject } from "@/domains/school/core/types";
import type { Locale } from "@/lib/i18n";

/**
 * Canonical essay-bank contract (Wave S2-CHROME — Constitution §4/§8). These
 * Zod schemas are the ONLY validation path for the JSON packs under
 * content/school/essay-bank/**. Types are inferred from the schemas — never
 * duplicated. Pure helpers (Arabic query normalization, mark labels) live
 * here too so the client UI and the service share one implementation.
 */

export const ESSAY_DIFFICULTIES = ["standard", "exam-level", "higher-order"] as const;
export type EssayDifficulty = (typeof ESSAY_DIFFICULTIES)[number];

export function isEssayDifficulty(value: string): value is EssayDifficulty {
  return (ESSAY_DIFFICULTIES as readonly string[]).includes(value);
}

/** One Ministry-style rubric step with its exact mark allocation. */
export const EssayStepSchema = z.object({
  labelAr: z.string().min(1),
  textAr: z.string().min(1),
  marks: z.number().int().min(1),
});
export type EssayStep = z.infer<typeof EssayStepSchema>;

/**
 * One essay problem. Invariant enforced by refinement: the rubric marks must
 * sum EXACTLY to `totalMarks` (self-grading depends on this identity).
 */
export const EssayProblemSchema = z
  .object({
    id: z.string().min(1),
    subject: z.enum(SCHOOL_SUBJECTS),
    unitSlug: z.string().min(1),
    difficulty: z.enum(ESSAY_DIFFICULTIES),
    titleAr: z.string().min(1),
    statementAr: z.string().min(1),
    totalMarks: z.number().int().min(2),
    essayStepsAr: z.array(EssayStepSchema).min(3),
    answerAr: z.string().min(1),
    mcqShortcutAr: z.string().min(1),
    commonMistakeAr: z.string().min(1),
    keywordsAr: z.array(z.string().min(1)).min(2),
  })
  .refine(
    (problem) => problem.essayStepsAr.reduce((sum, step) => sum + step.marks, 0) === problem.totalMarks,
    { message: "essayStepsAr marks must sum exactly to totalMarks" },
  );
export type EssayProblem = z.infer<typeof EssayProblemSchema>;

export const EssayUnitSchema = z.object({
  slug: z.string().min(1),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  summaryAr: z.string().min(1),
  problems: z.array(EssayProblemSchema).min(6),
});
export type EssayUnit = z.infer<typeof EssayUnitSchema>;

export const EssayBankFileSchema = z.object({
  subject: z.enum(SCHOOL_SUBJECTS),
  gradeLabelAr: z.string().min(1),
  curriculumYear: z.string().min(1),
  units: z.array(EssayUnitSchema).min(4),
});
export type EssayBankFile = z.infer<typeof EssayBankFileSchema>;

/** Flattened serve-time record: problem + its unit/subject context attached. */
export interface EssayProblemRecord extends EssayProblem {
  unitTitleAr: string;
  unitTitleEn: string;
}

/** Filtering contract shared by the service (cached) and the client UI. */
export interface EssayBankFilters {
  subject?: SchoolSubject | null;
  unitSlug?: string | null;
  difficulty?: EssayDifficulty | null;
  query?: string | null;
}

// ─────────────────────────── Pure content helpers ───────────────────────────

const ARABIC_DIACRITICS_TATWEEL = /[\u064B-\u0652\u0670\u0640]/g;

/**
 * Normalizes Arabic text for deterministic search: strips harakat/tatweel,
 * folds alef/ya/ta-marbuta variants, lowercases Latin fragments. One canonical
 * implementation used by BOTH the domain service and the client filter.
 */
export function normalizeArabicQuery(text: string): string {
  return text
    .replace(ARABIC_DIACRITICS_TATWEEL, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .toLowerCase()
    .trim();
}

/** True when `candidate` contains every whitespace-separated search token. */
export function matchesSearchQuery(candidate: string, normalizedQuery: string): boolean {
  const haystack = normalizeArabicQuery(candidate);
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  return tokens.length === 0 || tokens.every((token) => haystack.includes(token));
}

/**
 * Single canonical filter over flattened essay records — used by the domain
 * service (cached server path) and the client workbench (instant path) so
 * there is exactly ONE filtering implementation (Constitution §4).
 */
export function filterEssayProblems(
  records: readonly EssayProblemRecord[],
  filters: EssayBankFilters,
): EssayProblemRecord[] {
  const normalizedQuery = filters.query ? normalizeArabicQuery(filters.query) : "";
  return records.filter((record) => {
    if (filters.subject && record.subject !== filters.subject) return false;
    if (filters.unitSlug && record.unitSlug !== filters.unitSlug) return false;
    if (filters.difficulty && record.difficulty !== filters.difficulty) return false;
    if (normalizedQuery) {
      const haystacks = [record.titleAr, record.statementAr, record.answerAr, record.keywordsAr.join(" ")];
      if (!haystacks.some((haystack) => matchesSearchQuery(haystack, normalizedQuery))) return false;
    }
    return true;
  });
}

// ─────────────────────────── Scale invariants ───────────────────────────

/** Content invariants enforced by the service after Zod parse (fail fast). */
export interface EssayBankInvariants {
  minProblemsPerUnit: number;
  minUnitsPerFile: number;
  requiredUnitSlugs: readonly string[];
}

export const ESSAY_BANK_INVARIANTS: EssayBankInvariants = {
  minProblemsPerUnit: 6,
  minUnitsPerFile: 4,
  requiredUnitSlugs: [
    "calculus",
    "algebra",
    "solid-geometry",
    "statics-dynamics",
    "current-electricity",
    "electromagnetism-induction",
    "ac-circuits",
    "modern-physics",
  ],
};

// ─────────────────────────── Display helpers (AR/EN parity) ───────────────────────────

/** Grammar-aware Arabic/English mark label ("درجة واحدة" / "3 درجات"). */
export function essayMarksLabel(marks: number, locale: Locale): string {
  if (locale === "en") return marks === 1 ? "1 mark" : `${marks} marks`;
  if (marks === 1) return "درجة واحدة";
  if (marks === 2) return "درجتان";
  return `${marks} درجات`;
}

/** Difficulty display labels with structural AR/EN parity. */
export const ESSAY_DIFFICULTY_LABELS: Record<EssayDifficulty, { ar: string; en: string }> = {
  standard: { ar: "مستوى قياسي", en: "Standard" },
  "exam-level": { ar: "مستوى امتحاني", en: "Exam-level" },
  "higher-order": { ar: "مستويات عليا", en: "Higher-order" },
};

export function essayDifficultyLabel(difficulty: EssayDifficulty, locale: Locale): string {
  return ESSAY_DIFFICULTY_LABELS[difficulty][locale];
}
