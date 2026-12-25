import { z } from "zod";

/**
 * Canonical content schema for certification course JSON files
 * (content/certifications/**). The files under content/ are the single source
 * of truth for lesson bodies & question banks (documented architecture: DB
 * stores catalog/progress/access; content files store bodies). Every seed run
 * validates content against this schema before touching the database.
 */

// ─────────────────────────── Lesson blocks ───────────────────────────

export const headingBlockSchema = z.object({
  type: z.literal("heading"),
  text: z.string().min(1),
  level: z.union([z.literal(2), z.literal(3)]),
});

export const paragraphBlockSchema = z.object({
  type: z.literal("paragraph"),
  text: z.string().min(1),
});

export const listBlockSchema = z.object({
  type: z.literal("list"),
  items: z.array(z.string().min(1)).min(2),
  ordered: z.boolean().optional(),
});

export const calloutBlockSchema = z.object({
  type: z.literal("callout"),
  variant: z.enum(["info", "warning", "tip"]),
  title: z.string().optional(),
  text: z.string().min(1),
});

export const keyPointsBlockSchema = z.object({
  type: z.literal("key-points"),
  items: z.array(z.string().min(1)).min(3),
});

// ─── Teacher-grade pedagogical blocks (UX-1, additive & backward-compatible) ───

export const formulaVariableSchema = z.object({
  symbol: z.string().min(1),
  meaning: z.string().min(1),
  unit: z.string().min(1).optional(),
});

export const formulaBlockSchema = z.object({
  type: z.literal("formula"),
  title: z.string().min(1).optional(),
  latex: z.string().min(1),
  variables: z.array(formulaVariableSchema).optional(),
  note: z.string().min(1).optional(),
});

export const workedExampleStepSchema = z.object({
  label: z.string().min(1),
  detail: z.string().min(1),
  math: z.string().min(1).optional(),
});

export const workedExampleBlockSchema = z.object({
  type: z.literal("worked-example"),
  title: z.string().min(1),
  given: z.array(z.string().min(1)).min(1),
  steps: z.array(workedExampleStepSchema).min(1),
  result: z.string().min(1),
  teacherNote: z.string().min(1).optional(),
});

export const mindMapBranchSchema = z.object({
  label: z.string().min(1),
  color: z.enum(["emerald", "blue", "amber", "violet", "rose"]).optional(),
  children: z.array(z.string().min(1)),
});

export const mindMapBlockSchema = z.object({
  type: z.literal("mind-map"),
  title: z.string().min(1),
  root: z.string().min(1),
  branches: z.array(mindMapBranchSchema).min(1),
});

export const diagramNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  detail: z.string().min(1).optional(),
});

export const diagramBlockSchema = z.object({
  type: z.literal("diagram"),
  title: z.string().min(1),
  caption: z.string().min(1).optional(),
  variant: z.enum(["flow", "comparison", "hierarchy", "cycle"]),
  nodes: z.array(diagramNodeSchema).min(2),
});

export const examTipBlockSchema = z.object({
  type: z.literal("exam-tip"),
  title: z.string().min(1).optional(),
  tip: z.string().min(1),
  commonMistake: z.string().min(1).optional(),
});

export const lessonBlockSchema = z.discriminatedUnion("type", [
  headingBlockSchema,
  paragraphBlockSchema,
  listBlockSchema,
  calloutBlockSchema,
  keyPointsBlockSchema,
  formulaBlockSchema,
  workedExampleBlockSchema,
  mindMapBlockSchema,
  diagramBlockSchema,
  examTipBlockSchema,
]);

export type LessonBlock = z.infer<typeof lessonBlockSchema>;

// Convenience aliases for the UX-1 pedagogical block payloads.
export type FormulaBlockContent = z.infer<typeof formulaBlockSchema>;
export type WorkedExampleBlockContent = z.infer<typeof workedExampleBlockSchema>;
export type MindMapBlockContent = z.infer<typeof mindMapBlockSchema>;
export type DiagramBlockContent = z.infer<typeof diagramBlockSchema>;
export type ExamTipBlockContent = z.infer<typeof examTipBlockSchema>;

// ─────────────────────────── Lessons ───────────────────────────

export const lessonContentSchema = z.object({
  slug: z
    .string()
    .min(3)
    .regex(/^[a-z0-9-]+$/, "lesson slug must be kebab-case"),
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  estimatedMinutes: z.number().int().min(5).max(240),
  summaryAr: z.string().min(1),
  blocks: z.array(lessonBlockSchema).min(3),
});

export type LessonContent = z.infer<typeof lessonContentSchema>;

// ─────────────────────────── Questions ───────────────────────────

export const questionContentSchema = z.object({
  textAr: z.string().min(1),
  options: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  explanationAr: z.string().min(1),
  reference: z.string().min(1),
});

export type QuestionContent = z.infer<typeof questionContentSchema>;

// ─────────────────────────── Pillar file ───────────────────────────

export const pillarContentSchema = z.object({
  pillar: z.object({
    index: z.number().int().min(1).max(5),
    slug: z.string().min(3).regex(/^[a-z0-9-]+$/),
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    summaryAr: z.string().min(1),
    summaryEn: z.string().min(1),
  }),
  lessons: z.array(lessonContentSchema).min(1),
  questions: z.array(questionContentSchema).min(1),
});

export type PillarContent = z.infer<typeof pillarContentSchema>;

// ─────────────────────────── Manifest ───────────────────────────

export const paymentMethodSchema = z.object({
  id: z.string().min(2),
  labelAr: z.string().min(1),
  labelEn: z.string().min(1),
  instructionsAr: z.string().min(1),
  instructionsEn: z.string().min(1),
});

export const manifestSchema = z.object({
  course: z.object({
    slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    descriptionAr: z.string().min(1),
    descriptionEn: z.string().min(1),
  }),
  exam: z.object({
    slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
    titleAr: z.string().min(1),
    titleEn: z.string().min(1),
    durationMin: z.number().int().min(5).max(600),
    passScore: z.number().int().min(1).max(100),
  }),
  pricing: z.object({
    productSlug: z.literal("CERTIFICATIONS"),
    amountCents: z.number().int().positive(),
    currency: z.string().length(3),
    subscriptionDays: z.number().int().positive(),
    displayPriceAr: z.string().min(1),
    displayPriceEn: z.string().min(1),
    paymentMethods: z.array(paymentMethodSchema).min(1),
  }),
  freePreviewLessons: z.number().int().min(1),
});

export type CmrpManifest = z.infer<typeof manifestSchema>;

// ─────────────────────────── Cross-file invariants ───────────────────────────

export interface ContentValidationOptions {
  /** Minimum lessons/questions required per pillar (CMRP: 2 / 6). */
  minLessonsPerPillar?: number;
  minQuestionsPerPillar?: number;
}

/**
 * Validates cross-file invariants that per-file schemas cannot express:
 * pillar indexes are unique, slugs & question texts are globally unique
 * (seed idempotency keys), and per-pillar minimum counts hold.
 * Throws an Error listing every violation — no silent content drift.
 */
export function validateContentInvariants(
  pillars: readonly PillarContent[],
  options?: ContentValidationOptions,
): void {
  const minLessons = options?.minLessonsPerPillar ?? 1;
  const minQuestions = options?.minQuestionsPerPillar ?? 1;
  const errors: string[] = [];

  const lessonSlugs = new Set<string>();
  const questionTexts = new Set<string>();

  const indexes = pillars.map((pillar) => pillar.pillar.index);
  if (new Set(indexes).size !== indexes.length) {
    errors.push("duplicate pillar indexes");
  }
  const pillarSlugs = new Set<string>();
  for (const pillar of pillars) {
    if (pillarSlugs.has(pillar.pillar.slug)) {
      errors.push(`duplicate pillar slug: ${pillar.pillar.slug}`);
    }
    pillarSlugs.add(pillar.pillar.slug);
    if (pillar.lessons.length < minLessons) {
      errors.push(
        `pillar ${pillar.pillar.index} (${pillar.pillar.slug}) has ${pillar.lessons.length} lessons; minimum ${minLessons}`,
      );
    }
    if (pillar.questions.length < minQuestions) {
      errors.push(
        `pillar ${pillar.pillar.index} (${pillar.pillar.slug}) has ${pillar.questions.length} questions; minimum ${minQuestions}`,
      );
    }
    for (const lesson of pillar.lessons) {
      if (lessonSlugs.has(lesson.slug)) {
        errors.push(`duplicate lesson slug: ${lesson.slug}`);
      }
      lessonSlugs.add(lesson.slug);
    }
    for (const question of pillar.questions) {
      if (questionTexts.has(question.textAr)) {
        errors.push(`duplicate question text: ${question.textAr.slice(0, 40)}...`);
      }
      questionTexts.add(question.textAr);
    }
  }

  if (errors.length > 0) {
    throw new Error(`CMRP content invariants violated:\n- ${errors.join("\n- ")}`);
  }
}
