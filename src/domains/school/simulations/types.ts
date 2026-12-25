/**
 * Typed models for the school simulations & infographics lab (Wave
 * SCHOOL-SIMS-ARMY) — the metadata shape follows the staged reference
 * `simulations.ts` registry (id/lessonId/titles/type/category) extended with
 * interactive params, pure compute outputs, KaTeX formulas and Arabic
 * takeaways; infographic chart models are ported from `infographics.ts`.
 */

export type SimSubject = "physics" | "math";
export type SimCategory = "experiment" | "calculator" | "visualization";

export interface SimulationParam {
  key: string;
  labelAr: string;
  min: number;
  max: number;
  step: number;
  default: number;
  unit: string;
}

export interface SimChoice {
  key: string;
  labelAr: string;
  /** Default numeric value the choice maps to (e.g. metal work function id). */
  options: readonly string[];
  default: string;
}

export interface SimReadout {
  labelAr: string;
  valueAr: string;
  highlight?: boolean;
}

/** What a compute function returns for a parameter snapshot. */
export interface SimState {
  values: Record<string, number>;
  choice?: string;
}

/** Visualization renderer kinds supported by the lab SVG layer. */
export type SimVizKind =
  | "resistors"
  | "kirchhoff"
  | "faraday"
  | "rlc"
  | "photoelectric"
  | "gates"
  | "tangent"
  | "riemann"
  | "argand"
  | "vectors";

export interface InteractiveSimulation {
  /** Reference-registry style id, e.g. `sim-physics-electricity-1`. */
  id: string;
  lessonId: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  subject: SimSubject;
  category: SimCategory;
  /** KaTeX string rendered by the shared MathText component. */
  formulaLatex: string;
  params: readonly SimulationParam[];
  choices?: readonly SimChoice[];
  viz: SimVizKind;
  /** Educational takeaway shown under the interactive result. */
  takeawayAr: string;
}

// ---------------------------------------------------------------------------
// Infographic models (ported from the staged infographics.ts)
// ---------------------------------------------------------------------------

export interface ComparisonItem {
  labelAr: string;
  value1: number;
  value2: number;
  label1: string;
  label2: string;
}

export interface ProcessStep {
  step: number;
  titleAr: string;
  descriptionAr: string;
}

export interface CircleSegment {
  labelAr: string;
  value: number;
  color: string;
  descriptionAr?: string;
}

export interface TimelineEvent {
  yearAr: string;
  titleAr: string;
  descriptionAr: string;
}

export type InfographicKind = "comparison" | "process" | "circle" | "timeline";

export interface Infographic {
  id: string;
  titleAr: string;
  /** Which simulation chapter it supports (traceability). */
  relatedSimId?: string;
  kind: InfographicKind;
  comparison?: { items: readonly ComparisonItem[]; showValues: boolean };
  process?: { steps: readonly ProcessStep[] };
  circle?: { segments: readonly CircleSegment[] };
  timeline?: { events: readonly TimelineEvent[] };
}
