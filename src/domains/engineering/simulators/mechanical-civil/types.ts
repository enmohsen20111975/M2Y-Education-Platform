/**
 * Shared contract for the 13-in-1 Mechanical / Civil / Fluid & Thermal / AC
 * Electrical simulator workbench (Wave S3-BRAVE).
 *
 * Ported & type-hardened from `staging-sources/s3-sims-harvest/eng-sims/*.jsx`.
 * Every engine in this domain is a PURE deterministic function: same inputs →
 * same outputs, no pseudo-random sampling, no `eval`, no wall-clock reads
 * (Constitution §11.6 — no silent fakes; docs/08 §1 — honest deterministic
 * engines only).
 */

/** Engineering discipline filter used by the workbench UI. */
export type Discipline = "mechanical" | "civil" | "fluid-thermal" | "ac-electrical";

export const DISCIPLINES: readonly Discipline[] = [
  "mechanical",
  "civil",
  "fluid-thermal",
  "ac-electrical",
];

/** Bilingual string pair — AR copy is the primary learner language. */
export interface BilingualText {
  ar: string;
  en: string;
}

/** Severity shown next to the live readouts. */
export type SimStatus = "ok" | "warning" | "failure";

/** One live numeric readout card (rendered with <bdi dir="ltr"> in the UI). */
export interface SimReadout {
  key: string;
  label: BilingualText;
  value: number;
  unit: string;
  /** Digits after the decimal point (default 1). */
  digits?: number;
}

/** One interactive slider parameter declared by the registry. */
export interface ParamSpec {
  key: string;
  label: BilingualText;
  min: number;
  max: number;
  step: number;
  /** Registry default — the workbench resets to these values. */
  default: number;
  unit: string;
}

/** Practical Arabic-first field note (real plant / site observation, docs/08 §2.1). */
export interface FieldNote {
  title: BilingualText;
  body: BilingualText;
}

/** Engine result: numbers for readouts + a plot-ready payload per simulator. */
export interface SimRunResult {
  status: SimStatus;
  readouts: readonly SimReadout[];
  /**
   * Simulator-specific geometry/series payload consumed by its SVG panel.
   * Keys are documented on each engine function.
   */
  data: Record<string, number | readonly number[] | readonly (readonly number[])[]>;
}

/** Uniform simulator definition stored in the registry. */
export interface SimDefinition {
  id: string;
  discipline: Discipline;
  name: BilingualText;
  tagline: BilingualText;
  /** Governing equation rendered as KaTeX display math. */
  formulaLatex: string;
  params: readonly ParamSpec[];
  note: FieldNote;
  /** Deterministic adapter over the typed engine (values come from sliders). */
  run: (values: Record<string, number>) => SimRunResult;
}

// ─────────────────────────── payload helpers ───────────────────────────

export function num(
  data: Record<string, number | readonly number[] | readonly (readonly number[])[]>,
  key: string,
): number {
  const value = data[key];
  return typeof value === "number" ? value : 0;
}

export function series(
  data: Record<string, number | readonly number[] | readonly (readonly number[])[]>,
  key: string,
): readonly number[] {
  const value = data[key];
  return Array.isArray(value) && (value.length === 0 || typeof value[0] === "number")
    ? (value as readonly number[])
    : [];
}

export function matrix(
  data: Record<string, number | readonly number[] | readonly (readonly number[])[]>,
  key: string,
): readonly (readonly number[])[] {
  const value = data[key];
  return Array.isArray(value) && Array.isArray(value[0]) ? (value as readonly (readonly number[])[]) : [];
}

/** Rounds to `digits` places without float drift (deterministic output). */
export function round(value: number, digits = 1): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
