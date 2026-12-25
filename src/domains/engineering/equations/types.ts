/**
 * Engineering equations encyclopedia contract (P2-EQUATIONS-SCIENTIFIC).
 * The Zod schemas are the only validation path for the harvested packs under
 * content/engineering/equations/*.json — types are inferred, never duplicated.
 */

import { z } from "zod";

export const DISCIPLINES = ["electrical", "mechanical", "civil", "chemical", "mathematics"] as const;
export type Discipline = (typeof DISCIPLINES)[number];

export const EquationVariableSchema = z.object({
  symbol: z.string().min(1),
  nameEn: z.string().min(1),
  unit: z.string(),
  defaultValue: z.number(),
  min: z.number().optional(),
  max: z.number().optional(),
});
export type EquationVariable = z.infer<typeof EquationVariableSchema>;

export const EquationRecordSchema = z.object({
  id: z.string().min(1),
  nameAr: z.string().min(1),
  nameEn: z.string().min(1),
  discipline: z.enum(DISCIPLINES),
  category: z.string().min(1),
  categoryAr: z.string().min(1),
  latex: z.string().min(1),
  descriptionAr: z.string().min(1),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  tags: z.array(z.string().min(1)),
  variables: z.array(EquationVariableSchema).min(1),
  /** Safe single-assignment RHS — solved through the recursive-descent evaluator. */
  formula: z.string().min(1),
  output: z.object({
    symbol: z.string().min(1),
    unit: z.string(),
    precision: z.number().int().min(0).max(8),
  }),
  /** Value produced by solving with the default inputs (harvest-time sanity). */
  defaultResult: z.number(),
});
export type EquationRecord = z.infer<typeof EquationRecordSchema>;

export const EquationPackSchema = z.object({
  discipline: z.enum(DISCIPLINES),
  total: z.number().int().min(1),
  categories: z.array(z.string().min(1)),
  equations: z.array(EquationRecordSchema).min(1),
});
export type EquationPack = z.infer<typeof EquationPackSchema>;
