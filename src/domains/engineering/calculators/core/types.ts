/**
 * Canonical engineering calculator contract (Wave W5 — Constitution §4/§8).
 * Single source of truth for calculator definitions consumed by runner.ts,
 * registry.ts and the /api/v1/engineering routes. No duplicated contract is
 * allowed anywhere else in the platform.
 */

export type Discipline =
  | "electrical"
  | "mechanical"
  | "hydraulic"
  | "civil"
  | "hvac"
  | "reliability";

export const DISCIPLINES = [
  "electrical",
  "mechanical",
  "hydraulic",
  "civil",
  "hvac",
  "reliability",
] as const;

export function isDiscipline(value: string): value is Discipline {
  return (DISCIPLINES as readonly string[]).includes(value);
}

/**
 * One numeric input exposed to the UI. Values are provided in `unit`, which is
 * the solver's canonical unit for that field (conversion UI can call
 * core/units.ts helpers — never a second conversion table).
 */
export interface CalculatorInputField {
  key: string;
  labelAr: string;
  labelEn: string;
  unit: string;
  min: number;
  max: number;
  defaultValue: number;
  /** Presentational UI step hint — never used for validation. */
  step?: number;
  descriptionAr?: string;
}

export interface CalculatorOutputField {
  key: string;
  labelAr: string;
  labelEn: string;
  unit: string;
  descriptionAr?: string;
}

/** KaTeX-ready equation (rendered with katex on the client later — docs/04). */
export interface CalculatorEquation {
  id: string;
  latex: string;
  descriptionAr?: string;
}

/**
 * Constitution §11.3: calculators are not considered correct without measured
 * reference examples. Every definition ships at least two textbook-verified
 * examples; tests/engineering enforces them through the generic runner.
 */
export interface CalculatorReferenceExample {
  titleAr: string;
  source: string;
  inputs: Record<string, number>;
  expectedOutputs: Record<string, { value: number; tolerance: number }>;
}

export interface CalculatorDefinition {
  slug: string;
  discipline: Discipline;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  inputFields: readonly CalculatorInputField[];
  outputFields: readonly CalculatorOutputField[];
  equations: readonly CalculatorEquation[];
  referenceExamples: readonly CalculatorReferenceExample[];
  /** Pure deterministic solver: same inputs → same outputs, no side effects. */
  solve: (inputs: Record<string, number>) => Record<string, number>;
}

export interface CalculatorRunResult {
  slug: string;
  discipline: Discipline;
  inputs: Record<string, number>;
  outputs: Record<string, number>;
  equations: readonly CalculatorEquation[];
  ranAt: string;
}

export type CalculatorRunErrorCode = "INVALID_INPUT" | "OUT_OF_RANGE" | "SOLVER_FAILED";

export interface CalculatorIssueDetail {
  field?: string;
  value?: number;
  min?: number;
  max?: number;
  reason: string;
}

export interface CalculatorRunError {
  code: CalculatorRunErrorCode;
  messageAr: string;
  details?: CalculatorIssueDetail[];
}

export type CalculatorRunOutcome =
  | { ok: true; result: CalculatorRunResult }
  | { ok: false; error: CalculatorRunError };
