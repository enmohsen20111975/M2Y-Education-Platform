import type { LessonBlock, PillarContent } from "./content-schema";
import { loadCmrpContent } from "./cmrp-content";
import type { MultiCertModule } from "./multi-cert-schema";
import { getMultiCertPack } from "./multi-cert-content";
import {
  CONTENT_LANGUAGE_BADGES,
  contentLanguageMode,
  type CertificationLanguageProfile,
  type ContentLanguageBadgeSpec,
  type ContentLanguageMode,
} from "./language-profile-copy";

/**
 * Content-language transparency engine (Wave S1-Chrome). Measures the real
 * Arabic share of every certification pack's lesson bodies and derives the
 * documented badge mode shown on the catalog cards and certification pages.
 * The badge is computed from the actual on-disk content — never declared,
 * never faked — so buyers see exactly what language depth they are getting.
 *
 * Measurement: Arabic-script characters vs. total characters across lesson
 * body texts (blocks + per-lesson Arabic summaries), per pack. Badge copy and
 * thresholds live in the importable-everywhere leaf module
 * language-profile-copy.ts; this module owns the fs-based measurement.
 *
 * Thresholds:
 *   ratio >= 0.55 → "ar-primary"  (شرح عربي أساسي + مرجع إنجليزي)
 *   ratio >= 0.30 → "bilingual"   (مزيج عربي/إنجليزي متوازن)
 *   else          → "en-ref"      (مرجع إنجليزي بشرح عربي)
 */

// Re-exported so consumers keep a single import surface.
export { CONTENT_LANGUAGE_BADGES, contentLanguageMode };
export type { CertificationLanguageProfile, ContentLanguageBadgeSpec, ContentLanguageMode };

const ARABIC_CHAR = /[\u0600-\u06FF]/g;

function arabicCharCount(text: string): number {
  const matches = text.match(ARABIC_CHAR);
  return matches ? matches.length : 0;
}

/** Texts carried by a single lesson block (every string the learner reads). */
function blockTexts(block: LessonBlock): string[] {
  const texts: string[] = [];
  if ("text" in block && typeof block.text === "string") texts.push(block.text);
  if ("items" in block && Array.isArray(block.items)) texts.push(block.items.join(" "));
  if ("tip" in block && typeof block.tip === "string") texts.push(block.tip);
  if ("title" in block && typeof block.title === "string") texts.push(block.title);
  if ("note" in block && typeof block.note === "string") texts.push(block.note);
  if ("root" in block && typeof block.root === "string") texts.push(block.root);
  if ("caption" in block && typeof block.caption === "string") texts.push(block.caption);
  if ("commonMistake" in block && typeof block.commonMistake === "string") {
    texts.push(block.commonMistake);
  }
  if ("teacherNote" in block && typeof block.teacherNote === "string") {
    texts.push(block.teacherNote);
  }
  if ("result" in block && typeof block.result === "string") texts.push(block.result);
  if ("given" in block && Array.isArray(block.given)) texts.push(block.given.join(" "));
  if ("branches" in block && Array.isArray(block.branches)) {
    for (const branch of block.branches) {
      texts.push(branch.label);
      texts.push(branch.children.join(" "));
    }
  }
  if ("steps" in block && Array.isArray(block.steps)) {
    for (const step of block.steps) texts.push(`${step.label} ${step.detail}`);
  }
  if ("nodes" in block && Array.isArray(block.nodes)) {
    for (const node of block.nodes) texts.push(`${node.label} ${node.detail ?? ""}`);
  }
  if ("variables" in block && Array.isArray(block.variables)) {
    for (const variable of block.variables) texts.push(variable.meaning);
  }
  return texts;
}

/** Arabic share (0..1) over an arbitrary text corpus. */
export function measureArabicRatio(texts: readonly string[]): number {
  let arabic = 0;
  let total = 0;
  for (const text of texts) {
    arabic += arabicCharCount(text);
    total += text.length;
  }
  if (total === 0) return 0;
  return arabic / total;
}

/** Arabic share of one lesson body (blocks + the Arabic summary shown in lists). */
export function lessonArabicRatio(lesson: { summaryAr: string; blocks: readonly LessonBlock[] }): number {
  const texts = [lesson.summaryAr];
  for (const block of lesson.blocks) texts.push(...blockTexts(block));
  return measureArabicRatio(texts);
}

/** Arabic share across a whole multi-certification pack's lesson bodies. */
export function multiCertPackArabicRatio(modules: readonly MultiCertModule[]): number {
  const texts: string[] = [];
  for (const moduleEntry of modules) {
    texts.push(moduleEntry.summaryAr);
    for (const lesson of moduleEntry.lessons) {
      texts.push(lesson.summaryAr);
      for (const block of lesson.blocks) texts.push(...blockTexts(block));
    }
  }
  return measureArabicRatio(texts);
}

/** Arabic share across the CMRP pillar files (canonical legacy pack). */
export function cmrpPillarsArabicRatio(pillars: readonly PillarContent[]): number {
  const texts: string[] = [];
  for (const pillar of pillars) {
    texts.push(pillar.pillar.summaryAr);
    for (const lesson of pillar.lessons) {
      texts.push(lesson.summaryAr);
      for (const block of lesson.blocks) texts.push(...blockTexts(block));
    }
  }
  return measureArabicRatio(texts);
}

function profileFor(slug: string, ratio: number): CertificationLanguageProfile {
  const spec = CONTENT_LANGUAGE_BADGES[contentLanguageMode(ratio)];
  return {
    slug,
    ratioPercent: Math.round(ratio * 100),
    mode: spec.mode,
    labelAr: spec.labelAr,
    descriptionAr: spec.descriptionAr,
  };
}

/**
 * Computes the language profile for every registered certification from the
 * canonical loaders (both LRU-cached, so page renders repeat cheaply). A pack
 * that is not published yet yields null — the catalog hides the badge rather
 * than inventing one (no fake data rule).
 */
export function computeCertificationLanguageProfiles(
  slugs: readonly string[],
): Record<string, CertificationLanguageProfile | null> {
  const profiles: Record<string, CertificationLanguageProfile | null> = {};
  for (const slug of slugs) {
    try {
      if (slug === "cmrp") {
        const cmrp = loadCmrpContent();
        profiles[slug] = profileFor(slug, cmrpPillarsArabicRatio(cmrp.pillars));
        continue;
      }
      const result = getMultiCertPack(slug);
      if (result.status === "coming-soon") {
        profiles[slug] = null;
        continue;
      }
      profiles[slug] = profileFor(slug, multiCertPackArabicRatio(result.pack.modules));
    } catch {
      // Broken pack surfaces loudly through its own route; the catalog badge
      // never fakes a language profile for a pack that failed to load.
      profiles[slug] = null;
    }
  }
  return profiles;
}
