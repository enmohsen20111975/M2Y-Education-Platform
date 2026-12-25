import { z } from "zod";

/**
 * Client-safe flashcard schema and metadata (no node:fs imports — this module
 * is bundled into the browser client component). The server loader lives in
 * flashcards-content.ts and validates flashcards.json through this schema.
 */

const flashcardSchema = z.object({
  id: z.string().regex(/^fc-p\d+-[a-z0-9-]+$/, "flashcard id must match fc-p<index>-<slug>"),
  pillarIndex: z.number().int().min(1).max(5),
  category: z.enum(["kpi", "concept"]),
  termAr: z.string().min(1),
  termEn: z.string().min(1),
  definitionAr: z.string().min(1),
  formula: z.string().optional(),
  benchmark: z.string().optional(),
});

export const flashcardsFileSchema = z.object({
  cards: z.array(flashcardSchema).min(1),
});

export type Flashcard = z.infer<typeof flashcardSchema>;

/** Pillar metadata shared by the flashcards UI (mirrors the pillar files). */
export const CMRP_PILLAR_LABELS: ReadonlyArray<{ index: number; labelAr: string; labelEn: string }> = [
  { index: 1, labelAr: "إدارة الأعمال", labelEn: "Business & Management" },
  { index: 2, labelAr: "اعتمادية عمليات التصنيع", labelEn: "Manufacturing Process Reliability" },
  { index: 3, labelAr: "اعتمادية المعدات", labelEn: "Equipment Reliability" },
  { index: 4, labelAr: "التنظيم والقيادة", labelEn: "Organization & Leadership" },
  { index: 5, labelAr: "إدارة الأعمال اليومية", labelEn: "Work Management" },
];
