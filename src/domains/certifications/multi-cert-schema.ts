import { z } from "zod";
import { lessonBlockSchema } from "./content-schema";

/**
 * Canonical JSON contracts for the multi-certification packs
 * (content/certifications/<slug>/{manifest,modules,exam-bank,study-aids}.json).
 * Wave CERT-ALL-CORE (schema) and Wave CERT-ALL-CONTENT (authoring) share this
 * exact contract — content files are the single source of truth for lesson
 * bodies, question banks and study aids, exactly like the CMRP pillar files.
 * Reuses lessonBlockSchema from the canonical content-schema (no duplication).
 */

// ─────────────────────────── Shared atoms ───────────────────────────

export const certTrackSchema = z.enum(["reliability", "management"]);
export type CertTrack = z.infer<typeof certTrackSchema>;

export const kebabSlugSchema = z
  .string()
  .min(2)
  .regex(/^[a-z0-9-]+$/, "slug must be kebab-case");

export const badgeColorSchema = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "badgeColor must be a #RRGGBB hex color");

// ─────────────────────────── manifest.json ───────────────────────────

export const multiCertManifestSchema = z.object({
  slug: kebabSlugSchema,
  code: z.string().min(2).max(24),
  track: certTrackSchema,
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  issuingBody: z.string().min(2),
  badgeColor: badgeColorSchema,
  summaryAr: z.string().min(1),
  summaryEn: z.string().min(1),
  targetAudienceAr: z.string().min(1),
  examInfo: z.object({
    questionsCount: z.number().int().min(1),
    durationMin: z.number().int().min(5).max(600),
    passScore: z.number().int().min(1).max(100),
    formatAr: z.string().min(1),
  }),
  pricing: z.object({
    displayPriceAr: z.string().min(1),
    displayPriceEn: z.string().min(1),
    productSlug: z.literal("CERTIFICATIONS"),
  }),
  freePreviewLessons: z.number().int().min(1),
});

export type MultiCertManifest = z.infer<typeof multiCertManifestSchema>;

// ─────────────────────────── modules.json ───────────────────────────

export const multiCertLessonSchema = z.object({
  slug: kebabSlugSchema,
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  estimatedMinutes: z.number().int().min(5).max(240),
  summaryAr: z.string().min(1),
  blocks: z.array(lessonBlockSchema).min(3),
});

export type MultiCertLesson = z.infer<typeof multiCertLessonSchema>;

export const multiCertModuleSchema = z.object({
  index: z.number().int().min(1),
  slug: kebabSlugSchema,
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  weightPercent: z.number().min(0).max(100).optional(),
  summaryAr: z.string().min(1),
  lessons: z.array(multiCertLessonSchema).min(1),
});

export type MultiCertModule = z.infer<typeof multiCertModuleSchema>;

export const multiCertModulesSchema = z.object({
  modules: z.array(multiCertModuleSchema).min(1),
});

export type MultiCertModules = z.infer<typeof multiCertModulesSchema>;

// ─────────────────────────── exam-bank.json ───────────────────────────

export const multiCertDifficultySchema = z.enum(["foundation", "exam", "hard"]);
export type MultiCertDifficulty = z.infer<typeof multiCertDifficultySchema>;

export const multiCertQuestionSchema = z.object({
  id: z.string().min(2),
  moduleSlug: kebabSlugSchema,
  difficulty: multiCertDifficultySchema,
  textAr: z.string().min(1),
  options: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanationAr: z.string().min(1),
  reference: z.string().min(1),
});

export type MultiCertQuestion = z.infer<typeof multiCertQuestionSchema>;

export const multiCertExamBankSchema = z.object({
  questions: z.array(multiCertQuestionSchema).min(1),
});

export type MultiCertExamBank = z.infer<typeof multiCertExamBankSchema>;

// ─────────────────────────── study-aids.json ───────────────────────────

export const multiCertFlashcardSchema = z.object({
  id: z.string().min(2),
  moduleSlug: kebabSlugSchema,
  frontAr: z.string().min(1),
  backAr: z.string().min(1),
  termEn: z.string().min(1).optional(),
});

export type MultiCertFlashcard = z.infer<typeof multiCertFlashcardSchema>;

export const multiCertFormulaVariableSchema = z.object({
  symbol: z.string().min(1),
  meaning: z.string().min(1),
  unit: z.string().min(1).optional(),
});

export const multiCertFormulaSchema = z.object({
  id: z.string().min(2),
  titleAr: z.string().min(1),
  latex: z.string().min(1),
  variables: z.array(multiCertFormulaVariableSchema).min(1),
  applicationAr: z.string().min(1),
});

export type MultiCertFormula = z.infer<typeof multiCertFormulaSchema>;

export const multiCertCaseStudySchema = z.object({
  id: z.string().min(2),
  titleAr: z.string().min(1),
  scenarioAr: z.string().min(1),
  challengeAr: z.string().min(1),
  solutionStepsAr: z.array(z.string().min(1)).min(1),
  keyTakeawayAr: z.string().min(1),
});

export type MultiCertCaseStudy = z.infer<typeof multiCertCaseStudySchema>;

export const multiCertCheatsheetSchema = z.object({
  id: z.string().min(2),
  titleAr: z.string().min(1),
  pointsAr: z.array(z.string().min(1)).min(1),
});

export type MultiCertCheatsheet = z.infer<typeof multiCertCheatsheetSchema>;

export const multiCertStudyAidsSchema = z.object({
  flashcards: z.array(multiCertFlashcardSchema),
  formulas: z.array(multiCertFormulaSchema),
  caseStudies: z.array(multiCertCaseStudySchema),
  cheatsheets: z.array(multiCertCheatsheetSchema),
});

export type MultiCertStudyAids = z.infer<typeof multiCertStudyAidsSchema>;

// ─────────────────────────── Whole pack ───────────────────────────

export const multiCertPackSchema = z.object({
  manifest: multiCertManifestSchema,
  modules: multiCertModulesSchema,
  examBank: multiCertExamBankSchema,
  studyAids: multiCertStudyAidsSchema,
});

export type MultiCertPack = z.infer<typeof multiCertPackSchema>;
