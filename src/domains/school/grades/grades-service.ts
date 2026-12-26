/**
 * Grade 10/11 packs service (Wave S3-EDGE). Loads the four authored JSON
 * packs under content/school/grades/**, validates them once through the
 * strict Zod envelope + invariants + KaTeX purity guard, and serves
 * deterministic stats and question sources through the shared bounded LRU
 * ContentCache (Constitution §8 — one canonical loader, no ad-hoc reads).
 */

import grade10MathJson from "../../../../content/school/grades/grade10-math.json";
import grade10PhysicsJson from "../../../../content/school/grades/grade10-physics.json";
import grade11MathJson from "../../../../content/school/grades/grade11-math.json";
import grade11PhysicsJson from "../../../../content/school/grades/grade11-physics.json";
import { ContentCache } from "@/core/cache/content-cache";
import type { SchoolSubject } from "@/domains/school/core/types";
import {
  assertPackInvariants,
  GradePackSchema,
  GRADE_LEVELS,
  type GradeLevel,
  type GradePack,
  type GradeQuestion,
} from "./grades-types";

const RAW_PACKS: ReadonlyArray<{ file: string; json: unknown }> = [
  { file: "grade10-math.json", json: grade10MathJson },
  { file: "grade10-physics.json", json: grade10PhysicsJson },
  { file: "grade11-math.json", json: grade11MathJson },
  { file: "grade11-physics.json", json: grade11PhysicsJson },
];

/** Validated once at module load — a broken pack fails loud at boot. */
const PACKS_BY_KEY = new Map<string, GradePack>();
for (const { file, json } of RAW_PACKS) {
  const parsed = GradePackSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `Invalid grade pack "${file}": ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")} — ${issue.message}`)
        .join("; ")}`,
    );
  }
  assertPackInvariants(parsed.data, file);
  PACKS_BY_KEY.set(`${parsed.data.grade}:${parsed.data.subject}`, parsed.data);
}

export function getGradePack(grade: GradeLevel, subject: SchoolSubject): GradePack {
  const pack = PACKS_BY_KEY.get(`${grade}:${subject}`);
  if (!pack) {
    throw new Error(`No grade pack loaded for ${grade}:${subject}`);
  }
  return pack;
}

export function isGradePackAvailable(grade: GradeLevel, subject: SchoolSubject): boolean {
  return PACKS_BY_KEY.has(`${grade}:${subject}`);
}

export interface GradePackSummary {
  grade: GradeLevel;
  subject: SchoolSubject;
  gradeLabelAr: string;
  gradeLabelEn: string;
  curriculumYear: string;
  unitCount: number;
  lessonCount: number;
  questionCount: number;
  units: Array<{
    slug: string;
    titleAr: string;
    titleEn: string;
    summaryAr: string;
    lessonCount: number;
    questionCount: number;
  }>;
}

function summarizePack(pack: GradePack): GradePackSummary {
  return {
    grade: pack.grade,
    subject: pack.subject,
    gradeLabelAr: pack.gradeLabelAr,
    gradeLabelEn: pack.gradeLabelEn,
    curriculumYear: pack.curriculumYear,
    unitCount: pack.units.length,
    lessonCount: pack.units.reduce((sum, unit) => sum + unit.lessons.length, 0),
    questionCount: pack.units.reduce((sum, unit) => sum + unit.practice.length, 0),
    units: pack.units.map((unit) => ({
      slug: unit.slug,
      titleAr: unit.titleAr,
      titleEn: unit.titleEn,
      summaryAr: unit.summaryAr,
      lessonCount: unit.lessons.length,
      questionCount: unit.practice.length,
    })),
  };
}

const summariesCache = new ContentCache<GradePackSummary[]>({
  name: "grade-pack-summaries",
  maxEntries: 2,
});

/** All four pack summaries (stable order: grade10 math, g10 physics, g11 math, g11 physics). */
export function listGradePackSummaries(): GradePackSummary[] {
  return summariesCache.getOrLoad("summaries", () =>
    GRADE_LEVELS.flatMap((grade) =>
      (["math", "physics"] as SchoolSubject[]).map((subject) => summarizePack(getGradePack(grade, subject))),
    ),
  );
}

export interface GradeQuestionSource {
  grade: GradeLevel;
  subject: SchoolSubject;
  unitSlug: string;
  unitTitleAr: string;
  unitTitleEn: string;
  question: GradeQuestion;
}

const questionSourceCache = new ContentCache<GradeQuestionSource[]>({
  name: "grade-question-sources",
  maxEntries: 2,
});

/**
 * Flat deterministic question source list (120 entries) consumed by the
 * mock-exam engine — grades 10/11 side of the pool.
 */
export function listGradeQuestionSources(): GradeQuestionSource[] {
  return questionSourceCache.getOrLoad("sources", () => {
    const sources: GradeQuestionSource[] = [];
    // Map insertion order = RAW_PACKS order (g10 math, g10 physics, g11 math, g11 physics).
    for (const pack of PACKS_BY_KEY.values()) {
      for (const unit of pack.units) {
        for (const question of unit.practice) {
          sources.push({
            grade: pack.grade,
            subject: pack.subject,
            unitSlug: unit.slug,
            unitTitleAr: unit.titleAr,
            unitTitleEn: unit.titleEn,
            question,
          });
        }
      }
    }
    return sources;
  });
}

export function gradePacksCacheStats() {
  return summariesCache.stats();
}

/** Observable totals for tests and the explorer header (no fake numbers). */
export function gradePacksTotals(): {
  packs: number;
  lessons: number;
  questions: number;
} {
  const summaries = listGradePackSummaries();
  return {
    packs: summaries.length,
    lessons: summaries.reduce((sum, s) => sum + s.lessonCount, 0),
    questions: summaries.reduce((sum, s) => sum + s.questionCount, 0),
  };
}
