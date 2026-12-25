/**
 * Pure pipeline runner (ENG-PIPELINES-AND-ACADEMY — Constitution §3: no React,
 * no fetch, no side effects). Executes each step's `calculate`, auto-feeds
 * declared `fromPreviousStep` inputs from earlier step outputs, derives
 * engineering checks (compliance outputs + optional `evaluate`), and
 * aggregates pass/warn/fail.
 */

import type {
  CheckStatus,
  EngineeringCheck,
  EngineeringPipeline,
  PipelineRunIssue,
  PipelineRunResult,
  PipelineStep,
  StepRunResult,
} from "./types";

export type PipelineInputValue = number | string;
export type PipelineInputBundle = Record<string, PipelineInputValue>;

const round = (value: number, precision: number): number => {
  const factor = Math.pow(10, precision);
  return Math.round(value * factor) / factor;
};

/** Compliance booleans + optional `evaluate` → the step's engineering checks. */
function deriveChecks(
  step: PipelineStep,
  outputs: Record<string, number | string | boolean>,
): EngineeringCheck[] {
  const checks: EngineeringCheck[] = [];
  for (const output of step.outputs) {
    if (output.isCompliance && typeof outputs[output.name] === "boolean") {
      const passed = Boolean(outputs[output.name]);
      checks.push({
        key: output.name,
        labelAr: output.labelAr,
        status: passed ? "pass" : "fail",
        detailAr: passed
          ? `${output.labelAr}: مستوفى وفق ${step.standardRef}`
          : `${output.labelAr}: غير مستوفى وفق ${step.standardRef}`,
        standardRef: step.standardRef,
      });
    }
  }
  if (step.evaluate) {
    checks.push(...step.evaluate(outputs));
  }
  return checks;
}

const aggregateStatus = (checks: readonly EngineeringCheck[]): CheckStatus => {
  if (checks.some((check) => check.status === "fail")) return "fail";
  if (checks.some((check) => check.status === "warn")) return "warn";
  return "pass";
};

/**
 * Validates one input bundle against the step's declared fields: required
 * presence, numeric range, and select membership. Returns Arabic issues.
 */
export function validateStepInputs(
  step: PipelineStep,
  inputs: PipelineInputBundle,
): PipelineRunIssue[] {
  const issues: PipelineRunIssue[] = [];
  for (const field of step.inputs) {
    const hasValue = Object.prototype.hasOwnProperty.call(inputs, field.name);
    if (field.required && !hasValue) {
      issues.push({ stepNumber: step.stepNumber, field: field.name, reasonAr: `«${field.labelAr}» مطلوب ولا يمكن تركه فارغاً` });
      continue;
    }
    if (!hasValue) continue;
    const value = inputs[field.name];
    if (field.type === "number") {
      const numeric = Number(value);
      if (!Number.isFinite(numeric)) {
        issues.push({ stepNumber: step.stepNumber, field: field.name, reasonAr: `«${field.labelAr}» يجب أن يكون رقماً صالحاً` });
      } else if (field.min !== undefined && numeric < field.min) {
        issues.push({ stepNumber: step.stepNumber, field: field.name, reasonAr: `«${field.labelAr}» أقل من الحد الأدنى ${field.min}` });
      } else if (field.max !== undefined && numeric > field.max) {
        issues.push({ stepNumber: step.stepNumber, field: field.name, reasonAr: `«${field.labelAr}» أكبر من الحد الأقصى ${field.max}` });
      }
    } else if (field.type === "select" && field.options) {
      const matches = field.options.some((option) => String(option.value) === String(value));
      if (!matches) {
        issues.push({ stepNumber: step.stepNumber, field: field.name, reasonAr: `«${field.labelAr}»: قيمة غير موجودة في الخيارات المسموحة` });
      }
    }
  }
  return issues;
}

/**
 * Resolves the step's final inputs: explicit values win, then auto-feed from
 * prior outputs, then declared defaults. Missing required inputs are reported.
 */
interface PriorStepContext {
  outputs: Record<string, { value: PipelineInputValue | boolean; step: number }>;
  inputs: Record<string, { value: PipelineInputValue; step: number }>;
}

function resolveStepInputs(
  step: PipelineStep,
  prior: PriorStepContext,
  overrides: PipelineInputBundle,
): { inputs: PipelineInputBundle; autoFed: Record<string, number>; issues: PipelineRunIssue[] } {
  const inputs: PipelineInputBundle = {};
  const autoFed: Record<string, number> = {};
  const issues: PipelineRunIssue[] = [];

  for (const field of step.inputs) {
    const override = overrides[field.name];
    if (override !== undefined) {
      inputs[field.name] = override;
      continue;
    }
    // Auto-feed precedence: prior step outputs, then prior step inputs (a
    // value entered once — e.g. system voltage — propagates down the chain).
    const fed = (field.fromPreviousStep && prior.outputs[field.fromPreviousStep]) || (field.fromPreviousStep && prior.inputs[field.fromPreviousStep]);
    if (fed) {
      // Compliance booleans only feed string/number fields via coercion — a
      // boolean fed into a numeric/select input fails validation loudly.
      inputs[field.name] = typeof fed.value === "boolean" ? String(fed.value) : fed.value;
      autoFed[field.name] = fed.step;
      continue;
    }
    if (field.default !== undefined) {
      inputs[field.name] = field.default;
    }
  }
  issues.push(...validateStepInputs(step, inputs));
  return { inputs, autoFed, issues };
}

/** Formats a step output value for display: numeric rounding per precision. */
export function formatOutputValue(value: number | string | boolean, precision: number): string {
  if (typeof value === "boolean") return value ? "مستوفى ✓" : "غير مستوفى ✗";
  if (typeof value === "number") return round(value, precision).toLocaleString("en-US", { maximumFractionDigits: precision });
  return String(value);
}

/**
 * Runs one pipeline step: resolve → validate → calculate → checks.
 * Throws nothing: failures come back inside the result.
 */
export function runPipelineStep(
  pipeline: EngineeringPipeline,
  stepNumber: number,
  prior: PriorStepContext = { outputs: {}, inputs: {} },
  overrides: PipelineInputBundle = {},
): { ok: true; result: StepRunResult } | { ok: false; issues: PipelineRunIssue[] } {
  const step = pipeline.steps.find((candidate) => candidate.stepNumber === stepNumber);
  if (!step) return { ok: false, issues: [{ stepNumber, reasonAr: "خطوة غير موجودة في هذا خط الأنابيب" }] };

  const { inputs, autoFed, issues } = resolveStepInputs(step, prior, overrides);
  if (issues.length > 0) return { ok: false, issues };

  let outputs: Record<string, number | string | boolean>;
  try {
    outputs = step.calculate(inputs);
  } catch {
    return { ok: false, issues: [{ stepNumber, reasonAr: "فشل حسابي داخل الخطوة — راجع قيم المدخلات" }] };
  }
  if (!outputs || typeof outputs !== "object") {
    return { ok: false, issues: [{ stepNumber, reasonAr: "لم تُنتج الخطوة أي مخرجات" }] };
  }

  const checks = deriveChecks(step, outputs);
  return {
    ok: true,
    result: {
      stepNumber: step.stepNumber,
      nameAr: step.nameAr,
      nameEn: step.nameEn,
      standardRef: step.standardRef,
      resolvedInputs: inputs,
      autoFed,
      outputs,
      checks,
      status: aggregateStatus(checks),
    },
  };
}

/**
 * Full end-to-end run: executes every step in order, feeding declared
 * inputs from prior outputs, and freezes all outputs into a flat bundle.
 */
export function runPipeline(
  pipeline: EngineeringPipeline,
  overrides: PipelineInputBundle = {},
): PipelineRunResult {
  const steps: StepRunResult[] = [];
  const outputs: Record<string, number | string | boolean> = {};
  const checks: EngineeringCheck[] = [];
  const prior: PriorStepContext = { outputs: {}, inputs: {} };
  let status: CheckStatus = "pass";

  for (const step of pipeline.steps) {
    const run = runPipelineStep(pipeline, step.stepNumber, prior, overrides);
    if (!run.ok) {
      return {
        pipelineId: pipeline.id,
        ranAt: new Date().toISOString(),
        steps,
        outputs,
        checks,
        status: "fail",
      };
    }
    steps.push(run.result);
    checks.push(...run.result.checks);
    for (const [key, value] of Object.entries(run.result.outputs)) {
      outputs[key] = value;
      prior.outputs[key] = { value, step: step.stepNumber };
    }
    for (const [key, value] of Object.entries(run.result.resolvedInputs)) {
      prior.inputs[key] = { value, step: step.stepNumber };
    }
    const stepStatus = aggregateStatus(run.result.checks);
    if (stepStatus === "fail") status = "fail";
    else if (stepStatus === "warn" && status !== "fail") status = "warn";
  }

  return { pipelineId: pipeline.id, ranAt: new Date().toISOString(), steps, outputs, checks, status };
}

/** Counts pipelines by domain for the UI summary chips. */
export function countPipelinesByDomain(
  pipelines: readonly EngineeringPipeline[],
): Record<string, number> {
  return pipelines.reduce<Record<string, number>>((acc, pipeline) => {
    acc[pipeline.domain] = (acc[pipeline.domain] ?? 0) + 1;
    return acc;
  }, {});
}
