/**
 * Canonical BI report-builder contract (P2-Pro-Tools wave, adapted from the
 * staged report-builder-web-application). Framework-agnostic data: the UI,
 * JSON export and the HTML/print exporter all speak this vocabulary.
 * Zero dependencies.
 */

export const REPORT_WIDGET_TYPES = ["kpi", "bar", "line", "pie", "table", "text"] as const;
export type ReportWidgetType = (typeof REPORT_WIDGET_TYPES)[number];

export const REPORT_AGGREGATES = ["sum", "avg", "min", "max", "count"] as const;
export type ReportAggregate = (typeof REPORT_AGGREGATES)[number];

export const AGGREGATE_LABELS_AR: Record<ReportAggregate, string> = {
  sum: "المجموع",
  avg: "المتوسط",
  min: "الأدنى",
  max: "الأعلى",
  count: "العدد",
};

/** Tabular dataset: first header row, then homogeneous string rows. */
export interface ReportDataset {
  columns: string[];
  rows: string[][];
}

export interface ReportWidget {
  /** Stable unique id within the report (e.g. `w1`). */
  id: string;
  type: ReportWidgetType;
  title: string;
  /** KPI/chart numeric column (dataset column name). */
  column?: string;
  /** Chart grouping column (categories). */
  categoryColumn?: string;
  aggregate?: ReportAggregate;
  /** Text/findings widget body. */
  text?: string;
}

export interface ReportDoc {
  title: string;
  subtitle?: string;
  dataset: ReportDataset;
  widgets: ReportWidget[];
}

export type ReportValidationErrorCode =
  | "BAD_SHAPE"
  | "INVALID_TITLE"
  | "BAD_DATASET"
  | "BAD_WIDGET"
  | "DUPLICATE_WIDGET_ID"
  | "UNKNOWN_COLUMN"
  | "NO_WIDGETS";

export class ReportValidationError extends Error {
  readonly code: ReportValidationErrorCode;
  constructor(code: ReportValidationErrorCode, message: string) {
    super(message);
    this.name = "ReportValidationError";
    this.code = code;
  }
}

export interface ReportKpiResult {
  label: string;
  value: number;
  /** Number of numeric values aggregated (count semantics aside). */
  sampleSize: number;
}

export interface ChartSeries {
  categories: string[];
  values: number[];
}
