import mathEssaysJson from "../../../../content/school/essay-bank/math-essays.json";
import physicsEssaysJson from "../../../../content/school/essay-bank/physics-essays.json";
import { ContentCache, type ContentCacheStats } from "@/core/cache/content-cache";
import type { SchoolSubject } from "@/domains/school/core/types";
import {
  ESSAY_BANK_INVARIANTS,
  EssayBankFileSchema,
  filterEssayProblems,
  normalizeArabicQuery,
  type EssayBankFile,
  type EssayBankFilters,
  type EssayDifficulty,
  type EssayProblem,
  type EssayProblemRecord,
  type EssayUnit,
} from "./types";

/**
 * Canonical essay-bank service (Wave S2-CHROME). Loads the two modular JSON
 * packs under content/school/essay-bank/**, validates them once through the
 * canonical Zod schemas + scale invariants, and serves problems deterministi-
 * cally. All filtering results flow through the shared bounded LRU
 * ContentCache (Constitution §8) so heavy traffic never re-filters packs.
 */

const RAW_FILES: ReadonlyArray<{ file: string; json: unknown }> = [
  { file: "math-essays.json", json: mathEssaysJson },
  { file: "physics-essays.json", json: physicsEssaysJson },
];

function assertFileInvariants(bank: EssayBankFile, file: string): void {
  if (bank.units.length < ESSAY_BANK_INVARIANTS.minUnitsPerFile) {
    throw new Error(
      `${file}: needs at least ${ESSAY_BANK_INVARIANTS.minUnitsPerFile} units (found ${bank.units.length}).`,
    );
  }

  const problemIds = new Set<string>();
  for (const unit of bank.units) {
    if (unit.problems.length < ESSAY_BANK_INVARIANTS.minProblemsPerUnit) {
      throw new Error(
        `${file}: unit "${unit.slug}" needs at least ${ESSAY_BANK_INVARIANTS.minProblemsPerUnit} problems (found ${unit.problems.length}).`,
      );
    }
    for (const problem of unit.problems) {
      if (problemIds.has(problem.id)) {
        throw new Error(`${file}: duplicate problem id "${problem.id}".`);
      }
      problemIds.add(problem.id);
      if (problem.unitSlug !== unit.slug) {
        throw new Error(`${file}: problem "${problem.id}" declares unitSlug "${problem.unitSlug}" inside unit "${unit.slug}".`);
      }
    }
  }
}

/** Validated packs per subject, parsed exactly once at module load (fail fast). */
const BANKS_BY_SUBJECT = new Map<SchoolSubject, EssayBankFile>();
const UNIT_BY_SLUG = new Map<string, EssayUnit>();
for (const { file, json } of RAW_FILES) {
  const parsed = EssayBankFileSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `Invalid essay-bank file "${file}": ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")} — ${issue.message}`)
        .join("; ")}`,
    );
  }
  assertFileInvariants(parsed.data, file);
  const subject = parsed.data.subject;
  if (BANKS_BY_SUBJECT.has(subject)) {
    throw new Error(`Duplicate essay-bank subject "${subject}" across files.`);
  }
  BANKS_BY_SUBJECT.set(subject, parsed.data);
  for (const unit of parsed.data.units) {
    if (UNIT_BY_SLUG.has(unit.slug)) {
      throw new Error(`Duplicate unit slug "${unit.slug}" across essay-bank files.`);
    }
    UNIT_BY_SLUG.set(unit.slug, unit);
  }
}

/** Coverage guard: every required Thanaweya unit must exist exactly once. */
for (const requiredSlug of ESSAY_BANK_INVARIANTS.requiredUnitSlugs) {
  if (!UNIT_BY_SLUG.has(requiredSlug)) {
    throw new Error(`Essay-bank is missing required unit "${requiredSlug}".`);
  }
}

function flattenProblem(bank: EssayBankFile, unit: EssayUnit, problem: EssayProblem): EssayProblemRecord {
  return { ...problem, unitTitleAr: unit.titleAr, unitTitleEn: unit.titleEn };
}

/** Cached flattened cross-subject problem list (module-level base view). */
const allRecordsCache = new ContentCache<EssayProblemRecord[]>({
  name: "essay-bank-all",
  maxEntries: 4,
});

function getAllRecords(): EssayProblemRecord[] {
  return allRecordsCache.getOrLoad("all", () =>
    [...BANKS_BY_SUBJECT.values()].flatMap((bank) =>
      bank.units.flatMap((unit) => unit.problems.map((problem) => flattenProblem(bank, unit, problem))),
    ),
  );
}

function filterRecords(records: EssayProblemRecord[], filters: EssayBankFilters): EssayProblemRecord[] {
  return filterEssayProblems(records, filters);
}

function canonicalFilterKey(filters: EssayBankFilters): string {
  return [
    filters.subject ?? "any",
    filters.unitSlug ?? "any",
    filters.difficulty ?? "any",
    filters.query ? normalizeArabicQuery(filters.query) : "",
  ].join("|");
}

/** Cached filtered lookups: identical filter combinations hit the LRU. */
const filteredCache = new ContentCache<EssayProblemRecord[]>({
  name: "essay-bank-filtered",
  maxEntries: 32,
});

export function listEssayProblems(filters: EssayBankFilters = {}): EssayProblemRecord[] {
  const key = canonicalFilterKey(filters);
  return filteredCache.getOrLoad(key, () => filterRecords(getAllRecords(), filters));
}

/** Deterministic single-problem lookup by globally unique id. */
export function getEssayProblemById(id: string): EssayProblemRecord | null {
  return getAllRecords().find((record) => record.id === id) ?? null;
}

export interface EssayUnitSummary {
  slug: string;
  titleAr: string;
  titleEn: string;
  problemCount: number;
  standardCount: number;
  examLevelCount: number;
  higherOrderCount: number;
}

export interface EssaySubjectOverview {
  subject: SchoolSubject;
  gradeLabelAr: string;
  curriculumYear: string;
  unitCount: number;
  problemCount: number;
  totalMarksPool: number;
  standardCount: number;
  examLevelCount: number;
  higherOrderCount: number;
  units: EssayUnitSummary[];
}

export interface EssayBankOverview {
  curriculumYear: string;
  totalProblems: number;
  totalMarksPool: number;
  standardCount: number;
  examLevelCount: number;
  higherOrderCount: number;
  subjects: EssaySubjectOverview[];
}

function difficultyCounts(problems: ReadonlyArray<{ difficulty: EssayDifficulty }>): {
  standardCount: number;
  examLevelCount: number;
  higherOrderCount: number;
} {
  let standardCount = 0;
  let examLevelCount = 0;
  let higherOrderCount = 0;
  for (const problem of problems) {
    if (problem.difficulty === "standard") standardCount += 1;
    else if (problem.difficulty === "exam-level") examLevelCount += 1;
    else higherOrderCount += 1;
  }
  return { standardCount, examLevelCount, higherOrderCount };
}

function unitSummary(unit: EssayUnit): EssayUnitSummary {
  const problems: EssayProblemRecord[] = unit.problems.map((problem) => ({
    ...problem,
    unitTitleAr: unit.titleAr,
    unitTitleEn: unit.titleEn,
  }));
  const counts = difficultyCounts(problems);
  return {
    slug: unit.slug,
    titleAr: unit.titleAr,
    titleEn: unit.titleEn,
    problemCount: unit.problems.length,
    ...counts,
  };
}

/** Aggregated overview for the page header (counts from real content only). */
export function getEssayBankOverview(): EssayBankOverview {
  const subjects: EssaySubjectOverview[] = [];
  for (const [subject, bank] of BANKS_BY_SUBJECT) {
    const problems = bank.units.flatMap((unit) => unit.problems);
    subjects.push({
      subject,
      gradeLabelAr: bank.gradeLabelAr,
      curriculumYear: bank.curriculumYear,
      unitCount: bank.units.length,
      problemCount: problems.length,
      totalMarksPool: problems.reduce((sum, problem) => sum + problem.totalMarks, 0),
      ...difficultyCounts(problems),
      units: bank.units.map(unitSummary),
    });
  }
  const totals = difficultyCounts(subjects.flatMap((entry) => listEssayProblems({ subject: entry.subject })));
  return {
    curriculumYear: subjects[0]?.curriculumYear ?? "",
    totalProblems: subjects.reduce((sum, subject) => sum + subject.problemCount, 0),
    totalMarksPool: subjects.reduce((sum, subject) => sum + subject.totalMarksPool, 0),
    ...totals,
    subjects,
  };
}

/** Observable cache diagnostics for tests & ops. */
export function essayBankCacheStats(): { all: ContentCacheStats; filtered: ContentCacheStats } {
  return { all: allRecordsCache.stats(), filtered: filteredCache.stats() };
}

/** Test helper surface re-export (single canonical reset path). */
export { resetAllContentCachesForTests } from "@/core/cache/content-cache";

export type { EssayDifficulty };
