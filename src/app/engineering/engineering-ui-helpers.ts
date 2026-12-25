/**
 * Engineering UI adapters (Wave W5-W6 UI, Constitution §3/§4 — adaptation via
 * composition, never a second contract). Pure functions only: they map the
 * canonical W5 API payloads into the shared calculator presentation types and
 * build client-side export artifacts. No React, no fetch, no business logic.
 */

import type {
  CalculatorField,
  CalculatorNumberField,
  CalculatorResult,
} from "@/lib/calculator-helpers";
import type { Discipline } from "@/domains/engineering/calculators/core/types";

// ─────────────────────────── API view models ───────────────────────────

/** Serializable calculator metadata handed from the server page to the client view. */
export interface ToolMetaInputField {
  key: string;
  labelAr: string;
  labelEn: string;
  unit: string;
  min: number;
  max: number;
  defaultValue: number;
  step?: number;
  descriptionAr?: string;
}

export interface ToolMetaOutputField {
  key: string;
  labelAr: string;
  labelEn: string;
  unit: string;
}

export interface ToolMetaEquation {
  id: string;
  latex: string;
  descriptionAr?: string;
}

export interface ToolMetaReferenceExample {
  titleAr: string;
  source: string;
  inputs: Record<string, number>;
}

export interface ToolMeta {
  slug: string;
  discipline: Discipline;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  inputFields: ToolMetaInputField[];
  outputFields: ToolMetaOutputField[];
  equations: ToolMetaEquation[];
  referenceExamples: ToolMetaReferenceExample[];
}

/** GET /api/v1/engineering/tools list item (summary shape). */
export interface ToolSummary {
  slug: string;
  discipline: Discipline;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  inputCount: number;
  outputCount: number;
  referenceExampleCount: number;
}

export interface ToolsListResponse {
  tools: ToolSummary[];
  count: number;
}

/** POST /api/v1/engineering/tools/[slug]/run response. */
export interface ToolRunResponse {
  run: {
    slug: string;
    discipline: Discipline;
    inputs: Record<string, number>;
    outputs: Record<string, number>;
    ranAt: string;
  };
  saved: boolean;
  runId?: string;
}

/** GET /api/v1/engineering/runs response. */
export interface RunsHistoryResponse {
  runs: RunHistoryItem[];
  count: number;
}

export interface RunHistoryItem {
  id: string;
  toolSlug: string | null;
  status: string;
  inputs: Record<string, number>;
  outputs: Record<string, number> | null;
}

// ─────────────────────────── Discipline labels ───────────────────────────

export const DISCIPLINE_LABELS_AR: Record<Discipline, string> = {
  electrical: "كهربائية",
  mechanical: "ميكانيكية",
  hydraulic: "هيدروليكية",
  civil: "مدنية / إنشائية",
  hvac: "تكييف وتهوية",
  reliability: "اعتمادية وصيانة",
};

export const DISCIPLINE_FILTERS: Array<{ value: Discipline | "all"; labelAr: string }> = [
  { value: "all", labelAr: "الكل" },
  { value: "electrical", labelAr: DISCIPLINE_LABELS_AR.electrical },
  { value: "mechanical", labelAr: DISCIPLINE_LABELS_AR.mechanical },
  { value: "hydraulic", labelAr: DISCIPLINE_LABELS_AR.hydraulic },
  { value: "civil", labelAr: DISCIPLINE_LABELS_AR.civil },
  { value: "hvac", labelAr: DISCIPLINE_LABELS_AR.hvac },
  { value: "reliability", labelAr: DISCIPLINE_LABELS_AR.reliability },
];

export function filterToolsByDiscipline(
  tools: readonly ToolSummary[],
  discipline: Discipline | "all",
): ToolSummary[] {
  if (discipline === "all") return [...tools];
  return tools.filter((tool) => tool.discipline === discipline);
}

// ─────────────────────────── Adaptation ───────────────────────────

/**
 * Maps canonical W5 input metadata into the shared calculator form schema
 * (one adaptation point — CalculatorForm renders it without any change).
 */
export function adaptToolFields(tool: ToolMeta): CalculatorField[] {
  return tool.inputFields.map(
    (field): CalculatorNumberField => ({
      kind: "number",
      key: field.key,
      labelAr: field.labelAr,
      labelEn: field.labelEn,
      unit: { symbol: field.unit, nameAr: field.unit },
      min: field.min,
      max: field.max,
      step: field.step,
      defaultValue: field.defaultValue,
      helperTextAr: field.descriptionAr,
    }),
  );
}

/**
 * Maps a canonical run response into the shared CalculatorResult presentation
 * (ratio units get 4 decimals; everything else 3 — deterministic, no fakes).
 */
export function adaptRunOutputs(
  tool: ToolMeta,
  outputs: Record<string, number>,
): CalculatorResult {
  return {
    outputs: tool.outputFields.map((field) => ({
      key: field.key,
      labelAr: field.labelAr,
      labelEn: field.labelEn,
      unit: { symbol: field.unit, nameAr: field.unit },
      precision: field.unit === "ratio" ? 4 : 3,
      value: outputs[field.key] ?? Number.NaN,
    })),
    equations: [],
    values: outputs,
  };
}

/** Formats "labelAr: value unit" rows for history table cells. */
export function formatPairs(
  fields: ReadonlyArray<{ key: string; labelAr: string; unit?: string }>,
  record: Record<string, number> | null,
): string {
  if (!record) return "—";
  return fields
    .filter((field) => field.key in record)
    .map((field) => `${field.labelAr}: ${record[field.key]}${field.unit ? ` ${field.unit}` : ""}`)
    .join(" • ") || "—";
}

export function formatRunStatus(status: string): string {
  if (status === "SUCCEEDED") return "نجحت";
  if (status === "FAILED") return "فشلت";
  if (status === "RUNNING") return "قيد التنفيذ";
  return status;
}

// ─────────────────────────── Export artifacts ───────────────────────────

/** Escapes one CSV cell (quotes + commas + newlines). */
export function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}

/** Structured JSON export payload for one run (pure — caller adds timestamps). */
export function buildRunExport(
  tool: ToolMeta,
  inputs: Record<string, number>,
  outputs: Record<string, number>,
): Record<string, unknown> {
  return {
    tool: { slug: tool.slug, discipline: tool.discipline, nameAr: tool.nameAr },
    inputs,
    outputs,
  };
}

/** CSV export of one run: section/key/label/value rows (inputs then outputs). */
export function runExportToCsv(
  tool: ToolMeta,
  inputs: Record<string, number>,
  outputs: Record<string, number>,
): string {
  const rows: string[] = [`${csvCell("section")},${csvCell("key")},${csvCell("label")},${csvCell("value")}`];
  for (const field of tool.inputFields) {
    const value = inputs[field.key];
    if (value === undefined) continue;
    rows.push(`${csvCell("input")},${csvCell(field.key)},${csvCell(field.labelAr)},${csvCell(String(value))}`);
  }
  for (const field of tool.outputFields) {
    const value = outputs[field.key];
    if (value === undefined) continue;
    rows.push(`${csvCell("output")},${csvCell(field.key)},${csvCell(field.labelAr)},${csvCell(String(value))}`);
  }
  return rows.join("\n");
}

/** CSV export of the saved-runs history panel. */
export function historyToCsv(runs: readonly RunHistoryItem[]): string {
  const header = `${csvCell("id")},${csvCell("tool")},${csvCell("status")},${csvCell("inputs")},${csvCell("outputs")}`;
  const rows = runs.map((run) =>
    [
      csvCell(run.id),
      csvCell(run.toolSlug ?? ""),
      csvCell(run.status),
      csvCell(Object.entries(run.inputs).map(([key, value]) => `${key}=${value}`).join("; ")),
      csvCell(
        run.outputs
          ? Object.entries(run.outputs).map(([key, value]) => `${key}=${value}`).join("; ")
          : "",
      ),
    ].join(","),
  );
  return [header, ...rows].join("\n");
}
