/**
 * Arabic pedagogical companion layer for the engineering academy (S1-OPERA).
 * Loads content/engineering/academy/arabic-guides.json once, validates it
 * through the canonical Zod schemas, and serves typed guides by slug. The
 * JSON is the single source of truth for the deep Arabic layer: overview,
 * objectives, concepts (with <bdi> English terms), KaTeX equations with
 * Arabic variable definitions, and practical industrial notes & pitfalls.
 * Unknown/missing guides fail loudly (Constitution §11.6).
 */

import { z } from "zod";
import guidesJson from "../../../../content/engineering/academy/arabic-guides.json";

export const ARABIC_GUIDE_SCHEMA_VERSION = 1;

export const GuideVariableSchema = z.object({
  symbol: z.string().min(1),
  defAr: z.string().min(3),
});
export type GuideVariable = z.infer<typeof GuideVariableSchema>;

export const GuideEquationSchema = z.object({
  titleAr: z.string().min(4),
  /** KaTeX source — rendered exclusively through the shared KaTeX pipeline. */
  latex: z.string().min(5),
  definitionAr: z.string().min(20),
  variables: z.array(GuideVariableSchema).min(2),
});
export type GuideEquation = z.infer<typeof GuideEquationSchema>;

export const GuideConceptSchema = z.object({
  conceptAr: z.string().min(5),
  /** English term rendered inside <bdi dir="ltr"> by the UI layer. */
  termEn: z.string().min(3),
  intuitionAr: z.string().min(40),
});
export type GuideConcept = z.infer<typeof GuideConceptSchema>;

export const GuideNoteSchema = z.object({
  kind: z.enum(["application", "pitfall"]),
  textAr: z.string().min(30),
});
export type GuideNote = z.infer<typeof GuideNoteSchema>;

export const ArabicGuideSchema = z.object({
  slug: z.string().min(2),
  overviewAr: z.string().min(200),
  objectivesAr: z.array(z.string().min(25)).min(5),
  keyConceptsAr: z.array(GuideConceptSchema).min(5),
  equations: z.array(GuideEquationSchema).min(3),
  practicalNotesAr: z.array(GuideNoteSchema).min(4),
});
export type ArabicGuide = z.infer<typeof ArabicGuideSchema>;

const GuidesFileSchema = z.object({
  schemaVersion: z.number().int().min(1),
  badge: z.object({
    ar: z.string().min(10),
    en: z.string().min(10),
  }),
  guides: z.array(ArabicGuideSchema),
});

function loadGuides(): ReadonlyMap<string, ArabicGuide> {
  const parsed = GuidesFileSchema.safeParse(guidesJson);
  if (!parsed.success) {
    throw new Error(
      `Invalid arabic-guides.json: ${parsed.error.issues
        .map((issue) => `${issue.path.join(".")} — ${issue.message}`)
        .join("; ")}`,
    );
  }
  const file = parsed.data;
  if (file.schemaVersion !== ARABIC_GUIDE_SCHEMA_VERSION) {
    throw new Error(`arabic-guides.json schemaVersion ${file.schemaVersion} is not supported (expected ${ARABIC_GUIDE_SCHEMA_VERSION}).`);
  }
  const bySlug = new Map<string, ArabicGuide>();
  for (const guide of file.guides) {
    if (bySlug.has(guide.slug)) throw new Error(`arabic-guides.json: duplicate guide slug "${guide.slug}".`);
    bySlug.set(guide.slug, guide);
  }
  return bySlug;
}

const GUIDES: ReadonlyMap<string, ArabicGuide> = loadGuides();

/** Bilingual content-language badge shown on every academy surface. */
export const ARABIC_GUIDE_BADGE: Readonly<{ ar: string; en: string }> = (() => {
  // Re-parse just the badge through the same schema path (loud on drift).
  const parsed = GuidesFileSchema.pick({ badge: true }).safeParse(guidesJson);
  if (!parsed.success) throw new Error("arabic-guides.json badge is invalid.");
  return parsed.data.badge;
})();

/** The deep Arabic guide of one course; throws on unknown slug. */
export function getArabicGuide(slug: string): ArabicGuide {
  const guide = GUIDES.get(slug);
  if (!guide) throw new Error(`No Arabic guide registered for academy course "${slug}".`);
  return guide;
}

/** True when the slug has a validated Arabic guide (list-page badges). */
export function hasArabicGuide(slug: string): boolean {
  return GUIDES.has(slug);
}

/** All validated guide slugs (test + diagnostics). */
export function listArabicGuideSlugs(): string[] {
  return [...GUIDES.keys()];
}
