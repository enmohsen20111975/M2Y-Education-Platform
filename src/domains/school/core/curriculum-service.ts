import algebraJson from "../../../../content/school/math/algebra.json";
import calculusJson from "../../../../content/school/math/calculus.json";
import geometryJson from "../../../../content/school/math/geometry.json";
import mechanicsMathJson from "../../../../content/school/math/mechanics-math.json";
import electricityJson from "../../../../content/school/physics/electricity.json";
import electromagnetismJson from "../../../../content/school/physics/electromagnetism.json";
import mechanicsJson from "../../../../content/school/physics/mechanics.json";
import modernPhysicsJson from "../../../../content/school/physics/modern-physics.json";
import {
  CURRICULUM_INVARIANTS,
  CurriculumFileSchema,
  SCHOOL_SUBJECTS,
  type CurriculumFile,
  type PracticeGradingResult,
  type SchoolSubject,
  type SchoolUnit,
} from "./types";
import { ContentCache, type ContentCacheStats } from "@/core/cache/content-cache";

/**
 * Canonical school curriculum service (Wave W6 + HARVEST-SCHOOL-MASTER). Loads the eight modular JSON
 * files under content/school/**, validates them once through the canonical
 * Zod schemas, and serves units/lessons/practice deterministically. Grading
 * is server-side only (never trusted from the client).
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

function assertFileInvariants(curriculum: CurriculumFile, file: string): void {
  const lessonCount = curriculum.units.reduce((sum, unit) => sum + unit.lessons.length, 0);
  const practiceCount = curriculum.units.reduce((sum, unit) => sum + unit.practice.length, 0);
  if (lessonCount < CURRICULUM_INVARIANTS.minLessonsPerFile) {
    throw new Error(
      `${file}: needs at least ${CURRICULUM_INVARIANTS.minLessonsPerFile} lessons (found ${lessonCount}).`,
    );
  }
  if (practiceCount < CURRICULUM_INVARIANTS.minPracticePerFile) {
    throw new Error(
      `${file}: needs at least ${CURRICULUM_INVARIANTS.minPracticePerFile} practice questions (found ${practiceCount}).`,
    );
  }

  const unitSlugs = new Set<string>();
  const lessonSlugs = new Set<string>();
  const questionIds = new Set<string>();
  for (const unit of curriculum.units) {
    if (unitSlugs.has(unit.slug)) {
      throw new Error(`${file}: duplicate unit slug "${unit.slug}".`);
    }
    unitSlugs.add(unit.slug);
    for (const lesson of unit.lessons) {
      if (lessonSlugs.has(lesson.slug)) {
        throw new Error(`${file}: duplicate lesson slug "${lesson.slug}".`);
      }
      lessonSlugs.add(lesson.slug);
    }
    for (const question of unit.practice) {
      if (questionIds.has(question.id)) {
        throw new Error(`${file}: duplicate practice id "${question.id}".`);
      }
      questionIds.add(question.id);
    }
  }
}

/** All validated files per subject (three modular files per school subject). */
const FILES_BY_SUBJECT = new Map<SchoolSubject, CurriculumFile[]>();
for (const { file, json } of RAW_FILES) {
  const parsed = CurriculumFileSchema.safeParse(json);
  if (!parsed.success) {
    throw new Error(
      `Invalid curriculum file "${file}": ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")} — ${issue.message}`)
        .join("; ")}`,
    );
  }
  assertFileInvariants(parsed.data, file);
  const subject = parsed.data.subject;
  const subjectFiles = FILES_BY_SUBJECT.get(subject) ?? [];
  FILES_BY_SUBJECT.set(subject, subjectFiles);
  subjectFiles.push(parsed.data);
}

/**
 * Merged canonical view per subject: units from all modular files of the
 * subject, with cross-file unit-slug uniqueness enforced (fail fast). The
 * merge runs once per subject through the shared bounded LRU ContentCache
 * (Wave W9) — heavy concurrent traffic never re-merges or re-reads files.
 */
const curriculumCache = new ContentCache<CurriculumFile>({
  name: "school-curriculum",
  maxEntries: 4,
});

function mergeSubjectFiles(subject: SchoolSubject): CurriculumFile {
  const files = FILES_BY_SUBJECT.get(subject);
  if (!files || files.length === 0) {
    throw new Error(`No curriculum loaded for subject: ${subject}`);
  }
  const unitSlugs = new Set<string>();
  for (const file of files) {
    for (const unit of file.units) {
      if (unitSlugs.has(unit.slug)) {
        throw new Error(`Duplicate unit slug "${unit.slug}" across ${subject} curriculum files.`);
      }
      unitSlugs.add(unit.slug);
    }
  }
  return {
    subject,
    gradeLabelAr: files[0].gradeLabelAr,
    units: files.flatMap((file) => file.units),
  };
}

export function getSubjectCurriculum(subject: SchoolSubject): CurriculumFile {
  return curriculumCache.getOrLoad(`subject:${subject}`, () => mergeSubjectFiles(subject));
}

/** Observable cache diagnostics (bounded size / TTL / hit rate) for tests & ops. */
export function curriculumCacheStats(): ContentCacheStats {
  return curriculumCache.stats();
}

export function getUnit(subject: SchoolSubject, unitSlug: string): SchoolUnit | null {
  return (
    getSubjectCurriculum(subject).units.find((unit) => unit.slug === unitSlug) ?? null
  );
}

export interface SubjectOverview {
  subject: SchoolSubject;
  gradeLabelAr: string;
  unitCount: number;
  lessonCount: number;
  practiceCount: number;
  previewUnits: Array<{ slug: string; titleAr: string; lessonCount: number }>;
}

/** Free overview used by /api/v1/school/curriculum (lead-magnet preview). */
export function getSchoolOverview(): {
  subjects: SubjectOverview[];
  totalUnits: number;
  totalLessons: number;
  totalPractice: number;
} {
  const subjects: SubjectOverview[] = [];
  for (const subject of SCHOOL_SUBJECTS) {
    const curriculum = getSubjectCurriculum(subject);
    subjects.push({
      subject: curriculum.subject,
      gradeLabelAr: curriculum.gradeLabelAr,
      unitCount: curriculum.units.length,
      lessonCount: curriculum.units.reduce((sum, unit) => sum + unit.lessons.length, 0),
      practiceCount: curriculum.units.reduce((sum, unit) => sum + unit.practice.length, 0),
      previewUnits: curriculum.units.map((unit) => ({
        slug: unit.slug,
        titleAr: unit.titleAr,
        lessonCount: unit.lessons.length,
      })),
    });
  }
  return {
    subjects,
    totalUnits: subjects.reduce((sum, subject) => sum + subject.unitCount, 0),
    totalLessons: subjects.reduce((sum, subject) => sum + subject.lessonCount, 0),
    totalPractice: subjects.reduce((sum, subject) => sum + subject.practiceCount, 0),
  };
}

export interface GradeSubmissionInput {
  subject: SchoolSubject;
  unitSlug: string;
  /** questionId → chosen option index (partial submissions are allowed). */
  answers: Record<string, number>;
}

/** Grades one practice unit deterministically — server-side source of truth. */
export function gradePracticeSubmission(input: GradeSubmissionInput): PracticeGradingResult | null {
  const unit = getUnit(input.subject, input.unitSlug);
  if (!unit) return null;

  let answered = 0;
  let correct = 0;
  const perQuestion = unit.practice.map((question) => {
    const chosenIndex = Object.prototype.hasOwnProperty.call(input.answers, question.id)
      ? input.answers[question.id]
      : null;
    const hasAnswer = chosenIndex !== null;
    const isCorrect = hasAnswer && chosenIndex === question.correctIndex;
    if (hasAnswer) answered += 1;
    if (isCorrect) correct += 1;
    return {
      id: question.id,
      chosenIndex,
      correctIndex: question.correctIndex,
      isCorrect,
      explanationStepsAr: question.explanationStepsAr,
      ...(question.trickWarningAr ? { trickWarningAr: question.trickWarningAr } : {}),
    };
  });

  const total = unit.practice.length;
  const scorePct = total === 0 ? 0 : (correct / total) * 100;
  return {
    subject: input.subject,
    unitSlug: input.unitSlug,
    total,
    answered,
    correct,
    scorePct,
    passed: scorePct >= 60,
    perQuestion,
  };
}
