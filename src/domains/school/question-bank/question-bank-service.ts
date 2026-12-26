import algebraJson from "../../../../content/school/math/algebra.json";
import calculusJson from "../../../../content/school/math/calculus.json";
import geometryJson from "../../../../content/school/math/geometry.json";
import mechanicsMathJson from "../../../../content/school/math/mechanics-math.json";
import electricityJson from "../../../../content/school/physics/electricity.json";
import electromagnetismJson from "../../../../content/school/physics/electromagnetism.json";
import mechanicsJson from "../../../../content/school/physics/mechanics.json";
import modernPhysicsJson from "../../../../content/school/physics/modern-physics.json";
import { ContentCache, type ContentCacheStats } from "@/core/cache/content-cache";
import {
  CurriculumFileSchema,
  type CurriculumFile,
  type SchoolSubject,
  type SchoolUnit,
} from "@/domains/school/core/types";
import {
  QUESTION_BANK_SOURCES,
  filterQuestionBankQuestions,
  type QuestionBankFilters,
  type QuestionBankQuestionRecord,
} from "./types";

/**
 * Canonical question-bank service (Wave S4-CHROME). Aggregates EVERY graded
 * MCQ across the eight canonical curriculum packs — the exact same files the
 * core curriculum-service validates and the school API serves — into one
 * flattened, metadata-rich bank: subject + unit + lesson attribution + topic
 * titles. All heavy views flow through the shared bounded LRU ContentCache
 * (Constitution §8). Zero duplicated data: the validated Zod parse is the
 * only question payload; the raw lesson-level practice copies (same files,
 * same ids) are used exclusively to derive the id → lesson attribution map.
 */

const RAW_FILES: ReadonlyArray<{ file: string; json: unknown }> = [
  { file: "math/algebra.json", json: algebraJson },
  { file: "math/calculus.json", json: calculusJson },
  { file: "math/geometry.json", json: geometryJson },
  { file: "math/mechanics-math.json", json: mechanicsMathJson },
  { file: "physics/electricity.json", json: electricityJson },
  { file: "physics/electromagnetism.json", json: electromagnetismJson },
  { file: "physics/mechanics.json", json: mechanicsJson },
  { file: "physics/modern-physics.json", json: modernPhysicsJson },
];

const EXPECTED_SOURCE_COUNT = QUESTION_BANK_SOURCES.length;
if (RAW_FILES.length !== EXPECTED_SOURCE_COUNT) {
  throw new Error(`Question-bank must aggregate exactly ${EXPECTED_SOURCE_COUNT} canonical files.`);
}

/** Validated curriculum file + derived lesson attribution map for one pack. */
interface AggregatedPack {
  subject: SchoolSubject;
  curriculum: CurriculumFile;
  lessonOfQuestion: Map<string, { lessonSlug: string; lessonTitleAr: string }>;
}

const PACKS: AggregatedPack[] = RAW_FILES.map(({ file, json }) => {
  const parsed = CurriculumFileSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `Invalid question-bank source "${file}": ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")} — ${issue.message}`)
        .join("; ")}`,
    );
  }
  const curriculum = parsed.data;
  const lessonOfQuestion = new Map<string, { lessonSlug: string; lessonTitleAr: string }>();
  for (const unit of curriculum.units) {
    // The raw JSON carries lesson-level copies of unit questions (same ids);
    // they are the deterministic source of lesson attribution for the bank.
    const rawUnit = (json as { units: Array<{ slug: string; lessons: Array<{ slug: string; titleAr: string; practice?: Array<{ id: string }> }> }> }).units
      .find((raw) => raw.slug === unit.slug);
    for (const rawLesson of rawUnit?.lessons ?? []) {
      for (const rawQuestion of rawLesson.practice ?? []) {
        if (!lessonOfQuestion.has(rawQuestion.id)) {
          lessonOfQuestion.set(rawQuestion.id, { lessonSlug: rawLesson.slug, lessonTitleAr: rawLesson.titleAr });
        }
      }
    }
  }
  return { subject: curriculum.subject, curriculum, lessonOfQuestion };
});

/** Flatten one canonical unit's practice into enriched bank records. */
function flattenUnit(subject: SchoolSubject, unit: SchoolUnit, pack: AggregatedPack): QuestionBankQuestionRecord[] {
  return unit.practice.map((question) => {
    const attribution = pack.lessonOfQuestion.get(question.id) ?? null;
    return {
      id: question.id,
      subject,
      unitSlug: unit.slug,
      unitTitleAr: unit.titleAr,
      unitTitleEn: unit.titleEn,
      lessonSlug: attribution?.lessonSlug ?? null,
      lessonTitleAr: attribution?.lessonTitleAr ?? null,
      promptAr: question.promptAr,
      optionsAr: [...question.optionsAr],
      correctIndex: question.correctIndex,
      explanationStepsAr: [...question.explanationStepsAr],
      ...(question.trickWarningAr ? { trickWarningAr: question.trickWarningAr } : {}),
    };
  });
}

/** Cached flattened cross-subject bank (module-level base view). */
const allQuestionsCache = new ContentCache<QuestionBankQuestionRecord[]>({
  name: "question-bank-all",
  maxEntries: 4,
});

function getAllQuestions(): QuestionBankQuestionRecord[] {
  return allQuestionsCache.getOrLoad("all", () =>
    PACKS.flatMap((pack) => pack.curriculum.units.flatMap((unit) => flattenUnit(pack.subject, unit, pack))),
  );
}

/** Canonical cache key for a filter combination (Arabic-query normalized). */
function canonicalFilterKey(filters: QuestionBankFilters): string {
  return [
    filters.subject ?? "any",
    filters.unitSlug ?? "any",
    filters.lessonSlug ?? "any",
    filters.query ? filters.query.trim() : "",
  ].join("|");
}

/** Cached filtered lookups: identical filter combinations hit the LRU. */
const filteredCache = new ContentCache<QuestionBankQuestionRecord[]>({
  name: "question-bank-filtered",
  maxEntries: 64,
});

export function listQuestionBankQuestions(filters: QuestionBankFilters = {}): QuestionBankQuestionRecord[] {
  const key = canonicalFilterKey(filters);
  return filteredCache.getOrLoad(key, () => filterQuestionBankQuestions(getAllQuestions(), filters));
}

/** Unit-level options for the UI filter dropdowns (derived, never hardcoded). */
export interface QuestionBankUnitOption {
  subject: SchoolSubject;
  slug: string;
  titleAr: string;
  titleEn: string;
  questionCount: number;
  lessonCount: number;
}

export interface QuestionBankOverview {
  totalQuestions: number;
  totalUnits: number;
  totalLessons: number;
  attributedQuestions: number;
  trickWarningCount: number;
  subjects: Array<{
    subject: SchoolSubject;
    unitCount: number;
    questionCount: number;
  }>;
  units: QuestionBankUnitOption[];
}

export function getQuestionBankOverview(): QuestionBankOverview {
  const questions = getAllQuestions();
  const units: QuestionBankUnitOption[] = [];
  for (const pack of PACKS) {
    for (const unit of pack.curriculum.units) {
      const unitQuestions = questions.filter((q) => q.subject === pack.subject && q.unitSlug === unit.slug);
      units.push({
        subject: pack.subject,
        slug: unit.slug,
        titleAr: unit.titleAr,
        titleEn: unit.titleEn,
        questionCount: unitQuestions.length,
        lessonCount: unit.lessons.length,
      });
    }
  }
  return {
    totalQuestions: questions.length,
    totalUnits: units.length,
    totalLessons: units.reduce((sum, unit) => sum + unit.lessonCount, 0),
    attributedQuestions: questions.filter((q) => q.lessonSlug !== null).length,
    trickWarningCount: questions.filter((q) => q.trickWarningAr).length,
    subjects: ([...new Set(PACKS.map((pack) => pack.subject))] as SchoolSubject[]).map((subject) => ({
      subject,
      unitCount: units.filter((unit) => unit.subject === subject).length,
      questionCount: questions.filter((q) => q.subject === subject).length,
    })),
    units,
  };
}

export function questionBankCacheStats(): { all: ContentCacheStats; filtered: ContentCacheStats } {
  return { all: allQuestionsCache.stats(), filtered: filteredCache.stats() };
}

/** Test helper surface re-export (single canonical reset path). */
export { resetAllContentCachesForTests } from "@/core/cache/content-cache";
