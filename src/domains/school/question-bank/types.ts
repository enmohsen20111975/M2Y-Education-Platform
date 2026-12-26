import { PracticeQuestionSchema, SCHOOL_SUBJECTS, type SchoolSubject } from "@/domains/school/core/types";
import { matchesSearchQuery, normalizeArabicQuery } from "@/domains/school/essay-bank/types";

/**
 * Canonical question-bank contract (Wave S4-CHROME — Constitution §4/§8).
 * The bank does NOT introduce a second copy of the curriculum data: every
 * question is aggregated from the canonical validated curriculum packs
 * (content/school/{math,physics}/*.json through CurriculumFileSchema), then
 * flattened into serve-time records enriched with subject/unit/lesson/topic
 * metadata. Types are inferred or derived — never duplicated.
 */

export { PracticeQuestionSchema, SCHOOL_SUBJECTS };
export type { SchoolSubject };

/** Canonical content files aggregated by the bank (same packs as core). */
export const QUESTION_BANK_SOURCES = [
  "content/school/math/algebra.json",
  "content/school/math/calculus.json",
  "content/school/math/geometry.json",
  "content/school/math/mechanics-math.json",
  "content/school/physics/electricity.json",
  "content/school/physics/electromagnetism.json",
  "content/school/physics/mechanics.json",
  "content/school/physics/modern-physics.json",
] as const;

/** Flattened serve-time record: canonical question + full navigation metadata. */
export interface QuestionBankQuestionRecord {
  id: string;
  subject: SchoolSubject;
  unitSlug: string;
  unitTitleAr: string;
  unitTitleEn: string;
  /** Exact lesson this question belongs to (derived from the lesson-level
   *  practice copies in the same canonical files; null when the question is
   *  unit-level only — never a guessed value, Constitution §11.6). */
  lessonSlug: string | null;
  lessonTitleAr: string | null;
  promptAr: string;
  optionsAr: string[];
  correctIndex: number;
  explanationStepsAr: string[];
  trickWarningAr?: string;
}

/** Filtering contract shared by the domain service and the client UI. */
export interface QuestionBankFilters {
  subject?: SchoolSubject | null;
  unitSlug?: string | null;
  lessonSlug?: string | null;
  query?: string | null;
}

/**
 * Single canonical filter over flattened bank records — one implementation
 * shared by the service (cached server path) and the client workbench
 * (instant path), reusing the essay-bank Arabic query normalizer
 * (Constitution §4: one implementation per responsibility).
 */
export function filterQuestionBankQuestions(
  records: readonly QuestionBankQuestionRecord[],
  filters: QuestionBankFilters,
): QuestionBankQuestionRecord[] {
  const normalizedQuery = filters.query ? normalizeArabicQuery(filters.query) : "";
  return records.filter((record) => {
    if (filters.subject && record.subject !== filters.subject) return false;
    if (filters.unitSlug && record.unitSlug !== filters.unitSlug) return false;
    if (filters.lessonSlug && record.lessonSlug !== filters.lessonSlug) return false;
    if (normalizedQuery) {
      const haystacks = [record.promptAr, record.unitTitleAr, record.lessonTitleAr ?? "", record.explanationStepsAr.join(" ")];
      if (!haystacks.some((haystack) => matchesSearchQuery(haystack, normalizedQuery))) return false;
    }
    return true;
  });
}

// ─────────────────────── Mastery classification (pinpoint diagnostics) ───────────────────────

/** Owner-mandated thresholds: Strong ≥80%, Needs Review 50–79%, Weakness <50%. */
export const MASTERY_THRESHOLDS = { strongMinPct: 80, reviewMinPct: 50 } as const;

export type MasteryLevel = "strong" | "needs-review" | "weakness-hotspot";

export const MASTERY_LABELS: Record<MasteryLevel, { ar: string; en: string }> = {
  strong: { ar: "قوي", en: "Strong" },
  "needs-review": { ar: "يحتاج مراجعة", en: "Needs Review" },
  "weakness-hotspot": { ar: "نقطة ضعف", en: "Weakness Hotspot" },
};

/** Deterministic boundary-safe classification (50% → needs-review). */
export function classifyMastery(accuracyPct: number): MasteryLevel {
  if (accuracyPct >= MASTERY_THRESHOLDS.strongMinPct) return "strong";
  if (accuracyPct >= MASTERY_THRESHOLDS.reviewMinPct) return "needs-review";
  return "weakness-hotspot";
}

// ─────────────────────── Diagnostic remedial links (canonical hrefs) ───────────────────────

/** One remedial action: the exact study surface that fixes this weakness. */
export interface RemedialLinks {
  /** The exact unit/lesson study page: /school/<subject>/<unitSlug>. */
  lessonHref: string;
  /** Visual cheat-sheet studio for exam-night revision. */
  cheatsheetHref: string;
  /** Foundations bootcamp (cumulative remediation). */
  foundationsHref: string;
  /** Targeted practice pre-filtered on this unit. */
  practiceHref: string;
}

export function buildRemedialLinks(subject: SchoolSubject, unitSlug: string): RemedialLinks {
  return {
    lessonHref: `/school/${subject}/${unitSlug}`,
    cheatsheetHref: "/school/cheatsheets",
    foundationsHref: "/school/foundations",
    practiceHref: `/school/question-bank?subject=${subject}&unit=${unitSlug}`,
  };
}
