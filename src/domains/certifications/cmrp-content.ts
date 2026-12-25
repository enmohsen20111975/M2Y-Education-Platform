import fs from "node:fs";
import path from "node:path";
import { ContentCache, type ContentCacheStats } from "@/core/cache/content-cache";
import {
  manifestSchema,
  pillarContentSchema,
  validateContentInvariants,
  type CmrpManifest,
  type PillarContent,
} from "./content-schema";

/**
 * Canonical loader for the CMRP content files (content/certifications/cmrp).
 * Content files are the documented single source of truth for lesson bodies
 * and the question bank; the database stores catalog rows (Course/Module/
 * Lesson/Exam/Question) and learner state (progress/attempts/access).
 * Loading validates every file through the canonical content schema — an
 * invalid file stops the seed/API loudly instead of serving broken content.
 * Validated packs live in the shared bounded LRU ContentCache so heavy
 * concurrent traffic never repeats the disk reads (Wave W9).
 */

const CONTENT_DIR = path.join(process.cwd(), "content", "certifications", "cmrp");

export interface CmrpContentLoaded {
  manifest: CmrpManifest;
  /** Pillars sorted by index (1..5). */
  pillars: PillarContent[];
}

const contentCache = new ContentCache<CmrpContentLoaded>({
  name: "cmrp-content",
  maxEntries: 2,
});

function readJsonFile(filePath: string, label: string): unknown {
  if (!fs.existsSync(filePath)) {
    throw new Error(`[cmrp-content] missing required content file: ${label} (${filePath})`);
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new Error(
      `[cmrp-content] failed to parse ${label}: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

function loadCmrpContentLoaded(): CmrpContentLoaded {
  const manifest = manifestSchema.parse(readJsonFile(path.join(CONTENT_DIR, "manifest.json"), "manifest.json"));

  const pillarFiles = fs
    .readdirSync(CONTENT_DIR)
    .filter((name) => /^pillar-\d+-[\w-]+\.json$/.test(name))
    .sort();
  if (pillarFiles.length === 0) {
    throw new Error("[cmrp-content] no pillar-*.json files found in content/certifications/cmrp");
  }

  const pillars = pillarFiles.map((fileName) =>
    pillarContentSchema.parse(readJsonFile(path.join(CONTENT_DIR, fileName), fileName)),
  );
  pillars.sort((a, b) => a.pillar.index - b.pillar.index);
  validateContentInvariants(pillars, { minLessonsPerPillar: 2, minQuestionsPerPillar: 6 });

  return { manifest, pillars };
}

/** Loads and validates all CMRP content (served through the ContentCache). */
export function loadCmrpContent(): CmrpContentLoaded {
  return contentCache.getOrLoad("cmrp", loadCmrpContentLoaded);
}

/** Test-only escape hatch so validation changes are picked up. */
export function resetCmrpContentCacheForTests(): void {
  contentCache.clear();
}

/** Observable cache diagnostics (bounded size / TTL / hit rate) for tests & ops. */
export function cmrpContentCacheStats(): ContentCacheStats {
  return contentCache.stats();
}

// ─────────────────────────── Derived lookups ───────────────────────────

export interface FlatLessonRef {
  pillarIndex: number;
  lessonIndex: number; // 1-based position within the pillar
  content: CmrpContentLoaded["pillars"][number]["lessons"][number];
}

/** All lessons in canonical order (pillar index asc, then file order). */
export function listFlatLessons(content: CmrpContentLoaded = loadCmrpContent()): FlatLessonRef[] {
  return content.pillars.flatMap((pillar) =>
    pillar.lessons.map((lesson, zeroIndex) => ({
      pillarIndex: pillar.pillar.index,
      lessonIndex: zeroIndex + 1,
      content: lesson,
    })),
  );
}

export interface FlatQuestionRef {
  pillarIndex: number;
  questionIndex: number; // 1-based position within the pillar
  content: CmrpContentLoaded["pillars"][number]["questions"][number];
}

/** All questions in canonical order — the practice exam source. */
export function listFlatQuestions(content: CmrpContentLoaded = loadCmrpContent()): FlatQuestionRef[] {
  return content.pillars.flatMap((pillar) =>
    pillar.questions.map((question, zeroIndex) => ({
      pillarIndex: pillar.pillar.index,
      questionIndex: zeroIndex + 1,
      content: question,
    })),
  );
}

/** Manifest pricing accessor for the billing workflow. */
export function getCmrpPricing(content: CmrpContentLoaded = loadCmrpContent()): CmrpManifest["pricing"] {
  return content.manifest.pricing;
}
