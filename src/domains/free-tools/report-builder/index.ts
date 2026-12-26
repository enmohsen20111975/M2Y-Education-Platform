/**
 * Public surface of the free BI report-builder domain (P2-Pro-Tools wave).
 * `report-service.ts` is the canonical CSV/validate/aggregate engine;
 * `html-export.ts` the pure HTML/SVG renderer; `report-templates.ts` the
 * three ready reports; `types.ts` the model contract.
 */

export {
  computeKpi,
  computeSeries,
  datasetFromRows,
  deserializeReport,
  parseCsv,
  parseDatasetCsv,
  serializeReport,
  tableRows,
  validateReportDoc,
} from "./report-service";
export { chartSvg, renderReportHtml } from "./html-export";
export {
  EXAM_ANALYTICS_REPORT,
  FINANCIAL_SUMMARY_REPORT,
  PLANT_MAINTENANCE_REPORT,
  REPORT_TEMPLATES,
} from "./report-templates";
export {
  AGGREGATE_LABELS_AR,
  REPORT_AGGREGATES,
  REPORT_WIDGET_TYPES,
  ReportValidationError,
} from "./types";
export type {
  ChartSeries,
  ReportAggregate,
  ReportDataset,
  ReportDoc,
  ReportKpiResult,
  ReportValidationErrorCode,
  ReportWidget,
  ReportWidgetType,
} from "./types";
