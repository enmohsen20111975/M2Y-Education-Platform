import { CERTIFICATION_SLUGS, getCatalogEntry } from "@/domains/certifications/catalog-registry";
import { loadCmrpContent } from "@/domains/certifications/cmrp-content";
import {
  getMultiCertPack,
  isPackDirectoryPresent,
} from "@/domains/certifications/multi-cert-content";
import {
  curriculumStatusCounts,
  EGYPTIAN_CURRICULUM_REGISTRY,
  type CurriculumChangelogEntry,
} from "@/lib/curriculum-version";

/**
 * S3-DRAGON read-only data snapshot for the /admin Curriculum & Quality
 * panel. Computed server-side from the canonical sources of truth — the
 * curriculum version registry (src/lib/curriculum-version.ts) and the
 * certification pack loaders — and passed to the client panel as props.
 * Strictly read-only: no DB access, no mutations, zero migrations.
 */

export interface CurriculumPackCount {
  slug: string;
  titleAr: string;
  titleEn: string;
  modules: number;
  lessons: number;
  workedExamples: number;
  examTips: number;
  glossaryTerms: number;
}

export interface CurriculumQualitySnapshot {
  academicYear: string;
  authority: { ar: string; en: string };
  lastVerifiedAt: string;
  verifiedBy: { ar: string; en: string };
  maintenanceNote: { ar: string; en: string };
  changelog: CurriculumChangelogEntry[];
  statusCounts: { updated: number; streamlined: number; totalOverrides: number };
  packs: CurriculumPackCount[];
}

function countBilingualGlossaryTerms(blocks: Array<Record<string, unknown>>): number {
  const latin = /[A-Za-z]/;
  const arabic = /[\u0600-\u06FF]/;
  let terms = 0;
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    if (block.type !== "heading" || !String(block.text ?? "").includes("المصطلحات")) continue;
    const next = blocks.slice(i + 1).find((b) => b.type === "list") as { items?: string[] } | undefined;
    if (!next?.items) continue;
    terms += next.items.filter((item) => latin.test(item) && arabic.test(item)).length;
  }
  return terms;
}

interface BlockLike {
  type: string;
  items?: unknown;
  lessons?: Array<{ blocks: Array<Record<string, unknown>> }>;
}

function countBlocks(blocks: Array<Record<string, unknown>>): { worked: number; tips: number } {
  return {
    worked: blocks.filter((b) => b.type === "worked-example").length,
    tips: blocks.filter((b) => b.type === "exam-tip").length,
  };
}

/** Counts one multi-cert pack through its canonical loader (loud on drift). */
function countMultiCertPack(slug: string): CurriculumPackCount {
  const entry = getCatalogEntry(slug);
  if (!isPackDirectoryPresent(slug) || !entry) {
    throw new Error(`[curriculum-quality] certification pack missing: ${slug}`);
  }
  const result = getMultiCertPack(slug);
  if (result.status !== "ready") {
    throw new Error(`[curriculum-quality] certification pack not ready: ${slug}`);
  }
  const modules = result.pack.modules as unknown as Array<BlockLike & { lessons: BlockLike["lessons"] }>;
  let lessons = 0;
  let worked = 0;
  let tips = 0;
  let glossary = 0;
  for (const moduleEntry of modules) {
    for (const lesson of moduleEntry.lessons ?? []) {
      lessons += 1;
      const counts = countBlocks(lesson.blocks);
      worked += counts.worked;
      tips += counts.tips;
      glossary += countBilingualGlossaryTerms(lesson.blocks);
    }
  }
  return {
    slug,
    titleAr: entry.titleAr,
    titleEn: entry.titleEn,
    modules: modules.length,
    lessons,
    workedExamples: worked,
    examTips: tips,
    glossaryTerms: glossary,
  };
}

function countCmrpPack(): CurriculumPackCount {
  const entry = getCatalogEntry("cmrp");
  if (!entry) throw new Error("[curriculum-quality] cmrp catalog entry missing");
  const content = loadCmrpContent();
  let lessons = 0;
  let worked = 0;
  let tips = 0;
  let glossary = 0;
  for (const pillar of content.pillars) {
    lessons += pillar.lessons.length;
    for (const lesson of pillar.lessons) {
      const counts = countBlocks(lesson.blocks as unknown as Array<Record<string, unknown>>);
      worked += counts.worked;
      tips += counts.tips;
      glossary += countBilingualGlossaryTerms(lesson.blocks as unknown as Array<Record<string, unknown>>);
    }
  }
  return {
    slug: "cmrp",
    titleAr: entry.titleAr,
    titleEn: entry.titleEn,
    modules: content.pillars.length,
    lessons,
    workedExamples: worked,
    examTips: tips,
    glossaryTerms: glossary,
  };
}

/** Builds the full read-only snapshot (throws loudly on any content drift). */
export function buildCurriculumQualitySnapshot(): CurriculumQualitySnapshot {
  const cmrp = countCmrpPack();
  const packs: CurriculumPackCount[] = [cmrp];
  for (const slug of CERTIFICATION_SLUGS) {
    if (slug === "cmrp") continue;
    packs.push(countMultiCertPack(slug));
  }
  return {
    academicYear: EGYPTIAN_CURRICULUM_REGISTRY.academicYear,
    authority: EGYPTIAN_CURRICULUM_REGISTRY.authority,
    lastVerifiedAt: EGYPTIAN_CURRICULUM_REGISTRY.lastVerifiedAt,
    verifiedBy: EGYPTIAN_CURRICULUM_REGISTRY.verifiedBy,
    maintenanceNote: EGYPTIAN_CURRICULUM_REGISTRY.maintenanceNote,
    changelog: [...EGYPTIAN_CURRICULUM_REGISTRY.changelog],
    statusCounts: curriculumStatusCounts(),
    packs,
  };
}
