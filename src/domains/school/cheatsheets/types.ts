/**
 * Visual infographic cheat-sheet contract (S2-OPERA wave). The Zod schemas
 * below are the ONLY validation path for the 8 Thanaweya Amma math & physics
 * unit cheat sheets — types are inferred, never duplicated (Constitution
 * §4.2). Every sheet carries honest human teacher-style Arabic content per
 * docs/08: a real "exam-night summary", KaTeX formulas WITH an SVG-safe plain
 * rendering for the poster exporter, a decision flow ("متى تستخدم أي قانون؟"),
 * exactly 5 exam traps, and MCQ shortcuts. No AI features, no fake promises.
 */

import { z } from "zod";

export const CHEATSHEET_SUBJECTS = ["math", "physics"] as const;
export type CheatsheetSubject = (typeof CHEATSHEET_SUBJECTS)[number];

/** Egyptian Thanaweya Amma curriculum edition these sheets are reviewed for. */
export const CHEATSHEET_CURRICULUM_YEAR = "2025/2026";

export const CheatsheetFormulaSchema = z.object({
  id: z.string().min(2),
  /** KaTeX source for the on-page table (rendered via the shared pipeline). */
  latex: z.string().min(3),
  /** SVG-safe Unicode rendering for the pure-SVG poster (no backslashes). */
  plain: z.string().min(3),
  meaningAr: z.string().min(8),
  unitSi: z.string().min(1),
});
export type CheatsheetFormula = z.infer<typeof CheatsheetFormulaSchema>;

export const CheatsheetDecisionSchema = z.object({
  conditionAr: z.string().min(10),
  useAr: z.string().min(6),
  noteAr: z.string().min(8),
});
export type CheatsheetDecision = z.infer<typeof CheatsheetDecisionSchema>;

export const CheatsheetTrapSchema = z.object({
  textAr: z.string().min(20),
});
export type CheatsheetTrap = z.infer<typeof CheatsheetTrapSchema>;

export const CheatsheetShortcutSchema = z.object({
  textAr: z.string().min(15),
});
export type CheatsheetShortcut = z.infer<typeof CheatsheetShortcutSchema>;

export const CheatsheetSchema = z.object({
  id: z.string().min(3),
  subject: z.enum(CHEATSHEET_SUBJECTS),
  titleAr: z.string().min(5),
  titleEn: z.string().min(5),
  curriculumYear: z.string().regex(/^\d{4}\/\d{4}$/),
  /** "زتونة الوحدة ليلة الامتحان" — human exam-night summary (deep). */
  summaryAr: z.string().min(300),
  formulas: z.array(CheatsheetFormulaSchema).min(8).max(12),
  /** "متى تستخدم أي قانون؟" — condition → formula decision ladder. */
  decisionFlow: z.array(CheatsheetDecisionSchema).min(4).max(6),
  traps: z.array(CheatsheetTrapSchema).length(5),
  shortcuts: z.array(CheatsheetShortcutSchema).min(3).max(4),
});
export type Cheatsheet = z.infer<typeof CheatsheetSchema>;

/** Static AR/EN labels of the two subjects (filter pills + badges). */
export const CHEATSHEET_SUBJECT_LABELS: Readonly<
  Record<CheatsheetSubject, Readonly<{ ar: string; en: string }>>
> = {
  math: { ar: "الرياضيات البحتة", en: "Pure Mathematics" },
  physics: { ar: "الفيزياء", en: "Physics" },
};
