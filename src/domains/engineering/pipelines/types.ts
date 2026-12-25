/**
 * Multi-step engineering pipeline contract (ENG-PIPELINES-AND-ACADEMY —
 * Constitution §4/§8). A pipeline is a chained sequence of engineering
 * calculation steps where the outputs of step N auto-feed the inputs of
 * step N+1 (declared via `fromPreviousStep` on the input field). Harvested
 * and modernized from the staged engineering reference corpus.
 */

export type PipelineDomain = "electrical" | "civil" | "hvac";
export type PipelineDifficulty = "beginner" | "intermediate" | "advanced";
export type CheckStatus = "pass" | "warn" | "fail";

export interface PipelineInputOption {
  value: string | number;
  label: string;
  labelAr: string;
}

export interface PipelineInputField {
  /** Field key consumed by `calculate` (snake_case or camelCase — stable). */
  name: string;
  labelAr: string;
  labelEn: string;
  unit: string;
  type: "number" | "select";
  options?: readonly PipelineInputOption[];
  min?: number;
  max?: number;
  default?: number | string;
  required: boolean;
  helpAr: string;
  /** Output key from a prior step that auto-fills this input. */
  fromPreviousStep?: string;
}

export interface PipelineOutputField {
  name: string;
  labelAr: string;
  labelEn: string;
  unit: string;
  precision: number;
  /** Compliance booleans become pass/fail engineering checks automatically. */
  isCompliance?: boolean;
}

/**
 * Deterministic engineering check derived from a step's outputs.
 * pass → requirement met; warn → acceptable with noted margin; fail → violates.
 */
export interface EngineeringCheck {
  key: string;
  labelAr: string;
  status: CheckStatus;
  detailAr: string;
  standardRef: string;
}

export interface PipelineStep {
  stepNumber: number;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  standardRef: string;
  /** Formula strings rendered for the report (KaTeX/plain hybrid allowed). */
  formulaDisplay: readonly string[];
  inputs: readonly PipelineInputField[];
  outputs: readonly PipelineOutputField[];
  /** Pure deterministic solver: same inputs → same outputs, no side effects. */
  calculate: (inputs: Record<string, number | string>) => Record<string, number | string | boolean>;
  /** Optional richer checks beyond the isCompliance outputs (adds `warn`). */
  evaluate?: (outputs: Record<string, number | string | boolean>) => readonly EngineeringCheck[];
}

export interface EngineeringPipeline {
  id: string;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  domain: PipelineDomain;
  difficulty: PipelineDifficulty;
  estimatedTimeAr: string;
  icon: string;
  steps: readonly PipelineStep[];
}

// ─────────────────────────── Run results ───────────────────────────

export interface StepRunResult {
  stepNumber: number;
  nameAr: string;
  nameEn: string;
  standardRef: string;
  /** Inputs actually used (auto-fed values resolved and frozen). */
  resolvedInputs: Record<string, number | string>;
  /** Auto-fed keys with their source step number. */
  autoFed: Record<string, number>;
  outputs: Record<string, number | string | boolean>;
  checks: readonly EngineeringCheck[];
  status: CheckStatus;
}

export type PipelineRunErrorCode = "INVALID_INPUT" | "OUT_OF_RANGE" | "STEP_FAILED";

export interface PipelineRunIssue {
  stepNumber?: number;
  field?: string;
  reasonAr: string;
}

export interface PipelineRunResult {
  pipelineId: string;
  ranAt: string;
  steps: readonly StepRunResult[];
  outputs: Record<string, number | string | boolean>;
  checks: readonly EngineeringCheck[];
  /** Aggregated: fail if any step failed a check, else warn, else pass. */
  status: CheckStatus;
}
