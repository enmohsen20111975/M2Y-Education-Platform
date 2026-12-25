/**
 * Engineering equations service (P2-EQUATIONS-SCIENTIFIC): loads the five
 * harvested discipline packs through the canonical Zod schemas, caches them
 * with the shared LRU ContentCache, and exposes pure search/solve helpers.
 */

import { ContentCache } from "@/core/cache/content-cache";
import chemicalJson from "../../../../content/engineering/equations/chemical.json";
import civilJson from "../../../../content/engineering/equations/civil.json";
import electricalJson from "../../../../content/engineering/equations/electrical.json";
import mathematicsJson from "../../../../content/engineering/equations/mathematics.json";
import mechanicalJson from "../../../../content/engineering/equations/mechanical.json";
import { evaluateExpression, extractIdentifiers, MathParseError } from "./evaluator";
import { EquationPackSchema, type Discipline, type EquationPack, type EquationRecord } from "./types";

const RAW_PACKS: ReadonlyArray<{ file: string; json: unknown }> = [
  { file: "electrical.json", json: electricalJson },
  { file: "mechanical.json", json: mechanicalJson },
  { file: "civil.json", json: civilJson },
  { file: "chemical.json", json: chemicalJson },
  { file: "mathematics.json", json: mathematicsJson },
];

const cache = new ContentCache<EquationPack>({ name: "eng-equations-packs", maxEntries: 8 });

const PACKS: ReadonlyMap<Discipline, EquationPack> = new Map(
  RAW_PACKS.map(({ file, json }) => {
    const parsed = EquationPackSchema.safeParse(json);
    if (!parsed.success) {
      throw new Error(
        `Invalid equations pack "${file}": ${parsed.error.issues
          .map((issue) => `${issue.path.join(".")} — ${issue.message}`)
          .join("; ")}`,
      );
    }
    const pack = parsed.data;
    const ids = pack.equations.map((equation) => equation.id);
    if (new Set(ids).size !== ids.length) throw new Error(`${file}: duplicate equation ids`);
    if (pack.total !== pack.equations.length) throw new Error(`${file}: total mismatch`);
    return [pack.discipline, pack];
  }),
);

const cacheGetOrLoad = (discipline: Discipline): EquationPack => cache.getOrLoad(discipline, () => PACKS.get(discipline)!);

export function listEquationPacks(): Array<{ discipline: Discipline; total: number; categories: readonly string[] }> {
  return [...PACKS.values()].map((pack) => ({ discipline: pack.discipline, total: pack.total, categories: pack.categories }));
}

export function getEquationPack(discipline: Discipline): EquationPack {
  return cacheGetOrLoad(discipline);
}

export function getAllEquations(): EquationRecord[] {
  return [...PACKS.values()].flatMap((pack) => pack.equations);
}

export function getEquationById(id: string): EquationRecord | undefined {
  return getAllEquations().find((equation) => equation.id === id);
}

/** Whole-corpus search over names, categories, tags and descriptions. */
export function searchEquations(
  query: string,
  discipline?: Discipline,
  category?: string,
): EquationRecord[] {
  const needle = query.trim().toLowerCase();
  return getAllEquations().filter((equation) => {
    if (discipline && equation.discipline !== discipline) return false;
    if (category && equation.category !== category) return false;
    if (!needle) return true;
    return (
      equation.nameAr.toLowerCase().includes(needle) ||
      equation.nameEn.toLowerCase().includes(needle) ||
      equation.categoryAr.toLowerCase().includes(needle) ||
      equation.category.toLowerCase().includes(needle) ||
      equation.descriptionAr.toLowerCase().includes(needle) ||
      equation.tags.some((tag) => tag.toLowerCase().includes(needle))
    );
  });
}

export interface EquationSolveResult {
  value: number;
  unit: string;
  precision: number;
  outputSymbol: string;
  formatted: string;
}

/**
 * Solves one harvested equation with the given variable values (defaults fill
 * any missing variable). Pure — runs the safe recursive-descent evaluator.
 */
export function solveEquation(
  equation: EquationRecord,
  values: Record<string, number> = {},
): EquationSolveResult {
  const scope: Record<string, number> = {};
  for (const variable of equation.variables) {
    const provided = values[variable.symbol];
    const value = typeof provided === "number" && Number.isFinite(provided) ? provided : variable.defaultValue;
    if (variable.min !== undefined && value < variable.min) {
      throw new MathParseError(`«${variable.nameEn}» أقل من الحد الأدنى ${variable.min}`, -1);
    }
    if (variable.max !== undefined && value > variable.max) {
      throw new MathParseError(`«${variable.nameEn}» أكبر من الحد الأقصى ${variable.max}`, -1);
    }
    scope[variable.symbol] = value;
  }
  const value = evaluateExpression(equation.formula, scope);
  const factor = Math.pow(10, equation.output.precision);
  const rounded = Math.round(value * factor) / factor;
  return {
    value,
    unit: equation.output.unit,
    precision: equation.output.precision,
    outputSymbol: equation.output.symbol,
    formatted: rounded.toLocaleString("en-US", { maximumFractionDigits: equation.output.precision }),
  };
}

/** Variables actually referenced by the formula (UI shows only relevant inputs). */
export function usedVariables(equation: EquationRecord): EquationRecord["variables"] {
  const referenced = new Set(extractIdentifiers(equation.formula));
  return equation.variables.filter((variable) => referenced.has(variable.symbol));
}

export function getEquationsCacheStats() {
  return cache.stats();
}

export * from "./types";
export {
  evaluateExpression,
  extractIdentifiers,
  isMathFunction,
  MathParseError,
  splitAssignment,
  MATH_CONSTANTS,
} from "./evaluator";
