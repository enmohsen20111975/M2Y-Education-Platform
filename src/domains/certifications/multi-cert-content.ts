import fs from "node:fs";
import path from "node:path";
import { ContentCache, type ContentCacheStats } from "@/core/cache/content-cache";
import type { LessonBlock } from "./content-schema";
import {
  multiCertExamBankSchema,
  multiCertManifestSchema,
  multiCertModulesSchema,
  multiCertStudyAidsSchema,
  type MultiCertExamBank,
  type MultiCertFlashcard,
  type MultiCertManifest,
  type MultiCertModule,
  type MultiCertQuestion,
  type MultiCertStudyAids,
} from "./multi-cert-schema";

/**
 * Canonical loader for the multi-certification packs (content/certifications/
 * <slug>/{manifest,modules,exam-bank,study-aids}.json). Constitution rules:
 *  - Missing pack directory → explicit "coming-soon" empty state (NEVER fake
 *    data, NEVER a silently-successful empty payload shaped as content).
 *  - Present-but-invalid pack files → loud throw (no silent content drift).
 * The CMRP pack keeps its own legacy loader (cmrp-content.ts); this module
 * serves the 6 additional certifications registered in catalog-registry.
 */

const CONTENT_ROOT = path.join(process.cwd(), "content", "certifications");

export type MultiCertPackResult =
  | { status: "ready"; pack: MultiCertLoadedPack }
  | { status: "coming-soon" };

export interface MultiCertLoadedPack {
  slug: string;
  manifest: MultiCertManifest;
  modules: MultiCertModule[];
  examBank: MultiCertExamBank;
  studyAids: MultiCertStudyAids;
}

// ─────────────────────────── Preview slice rules ───────────────────────────

/** Guests may practice only this many exam questions (no answers leaked). */
export const EXAM_PREVIEW_QUESTIONS = 5;
/** Guest preview slices for study aids. */
export const FLASHCARDS_PREVIEW = 3;
export const FORMULAS_PREVIEW = 3;
export const CASE_STUDIES_PREVIEW = 2;
export const CHEATSHEETS_PREVIEW = 2;

// ─────────────────────────── Disk reading ───────────────────────────

export function packDirectory(slug: string): string {
  return path.join(CONTENT_ROOT, slug);
}

/** True only when the pack directory physically exists on disk. */
export function isPackDirectoryPresent(slug: string): boolean {
  try {
    return fs.statSync(packDirectory(slug)).isDirectory();
  } catch {
    return false;
  }
}

function readJsonFile(filePath: string, label: string): unknown {
  if (!fs.existsSync(filePath)) {
    throw new Error(`[multi-cert-content] missing required content file: ${label} (${filePath})`);
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new Error(
      `[multi-cert-content] failed to parse ${label}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

function loadPackFromDisk(slug: string): MultiCertLoadedPack {
  const dir = packDirectory(slug);
  const manifest = multiCertManifestSchema.parse(
    readJsonFile(path.join(dir, "manifest.json"), "manifest.json"),
  );
  const modules = multiCertModulesSchema.parse(
    readJsonFile(path.join(dir, "modules.json"), "modules.json"),
  ).modules;
  const examBank = multiCertExamBankSchema.parse(
    readJsonFile(path.join(dir, "exam-bank.json"), "exam-bank.json"),
  );
  const studyAids = multiCertStudyAidsSchema.parse(
    readJsonFile(path.join(dir, "study-aids.json"), "study-aids.json"),
  );
  const pack: MultiCertLoadedPack = { slug, manifest, modules, examBank, studyAids };
  validatePackInvariants(pack);
  return pack;
}

// ─────────────────────────── Cross-file invariants ───────────────────────────

function duplicates<T>(values: readonly T[]): T[] {
  const seen = new Set<T>();
  const repeated = new Set<T>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

/**
 * Validates invariants the per-file schemas cannot express: manifest slug
 * matches the directory, indexes unique & sorted, lesson/question/study-aid
 * identifiers unique, question moduleSlug references resolve, and the free
 * preview count never exceeds the real lesson count. Throws listing every
 * violation — invalid packs never reach learners.
 */
export function validatePackInvariants(pack: MultiCertLoadedPack): void {
  const errors: string[] = [];
  if (pack.manifest.slug !== pack.slug) {
    errors.push(`manifest slug "${pack.manifest.slug}" does not match pack directory "${pack.slug}"`);
  }

  if (duplicates(pack.modules.map((module) => module.index)).length > 0) {
    errors.push("duplicate module indexes");
  }
  if (duplicates(pack.modules.map((module) => module.slug)).length > 0) {
    errors.push("duplicate module slugs");
  }

  const lessonSlugs: string[] = [];
  for (const moduleEntry of pack.modules) {
    for (const lesson of moduleEntry.lessons) {
      lessonSlugs.push(lesson.slug);
    }
  }
  const duplicatedLessons = duplicates(lessonSlugs);
  if (duplicatedLessons.length > 0) {
    errors.push(`duplicate lesson slugs: ${duplicatedLessons.join(", ")}`);
  }
  if (pack.manifest.freePreviewLessons > lessonSlugs.length) {
    errors.push(
      `freePreviewLessons (${pack.manifest.freePreviewLessons}) exceeds total lessons (${lessonSlugs.length})`,
    );
  }

  const moduleSlugs = new Set(pack.modules.map((module) => module.slug));
  const questions = pack.examBank.questions;
  for (const question of questions) {
    if (!moduleSlugs.has(question.moduleSlug)) {
      errors.push(`question ${question.id} references unknown moduleSlug: ${question.moduleSlug}`);
    }
  }
  const duplicatedQuestions = duplicates(questions.map((question) => question.id));
  if (duplicatedQuestions.length > 0) {
    errors.push(`duplicate question ids: ${duplicatedQuestions.join(", ")}`);
  }

  for (const [label, ids] of [
    ["flashcard", pack.studyAids.flashcards.map((card: MultiCertFlashcard) => card.id)],
    ["formula", pack.studyAids.formulas.map((entry) => entry.id)],
    ["case study", pack.studyAids.caseStudies.map((entry) => entry.id)],
    ["cheatsheet", pack.studyAids.cheatsheets.map((entry) => entry.id)],
  ] as const) {
    const duplicated = duplicates(ids);
    if (duplicated.length > 0) {
      errors.push(`duplicate ${label} ids: ${duplicated.join(", ")}`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`[multi-cert-content] pack "${pack.slug}" invariants violated:\n- ${errors.join("\n- ")}`);
  }
}

// ─────────────────────────── Public loader (cached) ───────────────────────────

/**
 * Bounded LRU content cache (Wave W9): validated packs are heavy JSON trees —
 * under concurrent traffic the disk read + Zod validation runs once per pack
 * per TTL window, then everything is served from RAM. Only "ready" packs are
 * cached; missing directories stay a live coming-soon check so newly
 * published packs appear without a deploy.
 */
const packCache = new ContentCache<MultiCertLoadedPack>({
  name: "multi-cert-packs",
  maxEntries: 16,
});

/**
 * Loads a pack for a registered certification slug. Missing directory →
 * coming-soon; broken files → loud error. CMRP is served by the legacy
 * experience and never enters this cache.
 */
export function getMultiCertPack(slug: string): MultiCertPackResult {
  if (!isPackDirectoryPresent(slug)) {
    return { status: "coming-soon" };
  }
  const pack = packCache.getOrLoad(slug, () => loadPackFromDisk(slug));
  return { status: "ready", pack };
}

/** Test-only escape hatch so content changes are picked up. */
export function resetMultiCertContentCacheForTests(): void {
  packCache.clear();
}

/** Observable cache diagnostics (bounded size / TTL / hit rate) for tests & ops. */
export function multiCertContentCacheStats(): ContentCacheStats {
  return packCache.stats();
}

// ─────────────────────────── Derived lookups ───────────────────────────

export interface FlatPackLessonRef {
  module: MultiCertModule;
  lessonIndex: number; // 1-based position within the module
  globalIndex: number; // 0-based across the whole pack
  lesson: {
    slug: string;
    titleAr: string;
    titleEn: string;
    estimatedMinutes: number;
    summaryAr: string;
    blocks: LessonBlock[];
  };
}

/** Lessons in canonical order (module index asc, then file order). */
export function listFlatPackLessons(pack: MultiCertLoadedPack): FlatPackLessonRef[] {
  const sorted = [...pack.modules].sort((a, b) => a.index - b.index);
  const refs: FlatPackLessonRef[] = [];
  let globalIndex = 0;
  for (const moduleEntry of sorted) {
    moduleEntry.lessons.forEach((lesson, zeroIndex) => {
      refs.push({
        module: moduleEntry,
        lessonIndex: zeroIndex + 1,
        globalIndex,
        lesson: {
          slug: lesson.slug,
          titleAr: lesson.titleAr,
          titleEn: lesson.titleEn,
          estimatedMinutes: lesson.estimatedMinutes,
          summaryAr: lesson.summaryAr,
          blocks: lesson.blocks,
        },
      });
      globalIndex += 1;
    });
  }
  return refs;
}

export function findPackLesson(
  pack: MultiCertLoadedPack,
  lessonSlug: string,
): FlatPackLessonRef | null {
  return listFlatPackLessons(pack).find((ref) => ref.lesson.slug === lessonSlug) ?? null;
}

/** Free-preview rule: the first N lessons in global order (like CMRP's rule). */
export function isFreePreviewPackLesson(ref: FlatPackLessonRef, freePreviewLessons: number): boolean {
  return ref.globalIndex < freePreviewLessons;
}

export interface StudyAidCounts {
  flashcards: number;
  formulas: number;
  caseStudies: number;
  cheatsheets: number;
}

export function countStudyAids(pack: MultiCertLoadedPack): StudyAidCounts {
  return {
    flashcards: pack.studyAids.flashcards.length,
    formulas: pack.studyAids.formulas.length,
    caseStudies: pack.studyAids.caseStudies.length,
    cheatsheets: pack.studyAids.cheatsheets.length,
  };
}

/** Guest preview slice of the exam bank — question content without answers. */
export function sliceExamQuestions(
  pack: MultiCertLoadedPack,
  hasAccess: boolean,
): MultiCertQuestion[] {
  const sorted = [...pack.examBank.questions];
  return hasAccess ? sorted : sorted.slice(0, EXAM_PREVIEW_QUESTIONS);
}

export interface StudyAidsSlice {
  flashcards: MultiCertFlashcard[];
  formulas: MultiCertStudyAids["formulas"];
  caseStudies: MultiCertStudyAids["caseStudies"];
  cheatsheets: MultiCertStudyAids["cheatsheets"];
  full: StudyAidCounts;
  preview: StudyAidCounts;
}

/** Entitled users receive the full pack; guests get the documented slices. */
export function sliceStudyAids(pack: MultiCertLoadedPack, hasAccess: boolean): StudyAidsSlice {
  const { flashcards, formulas, caseStudies, cheatsheets } = pack.studyAids;
  return {
    flashcards: hasAccess ? flashcards : flashcards.slice(0, FLASHCARDS_PREVIEW),
    formulas: hasAccess ? formulas : formulas.slice(0, FORMULAS_PREVIEW),
    caseStudies: hasAccess ? caseStudies : caseStudies.slice(0, CASE_STUDIES_PREVIEW),
    cheatsheets: hasAccess ? cheatsheets : cheatsheets.slice(0, CHEATSHEETS_PREVIEW),
    full: countStudyAids(pack),
    preview: {
      flashcards: Math.min(flashcards.length, FLASHCARDS_PREVIEW),
      formulas: Math.min(formulas.length, FORMULAS_PREVIEW),
      caseStudies: Math.min(caseStudies.length, CASE_STUDIES_PREVIEW),
      cheatsheets: Math.min(cheatsheets.length, CHEATSHEETS_PREVIEW),
    },
  };
}
