import { parseCsv, type CsvDataset, type ParseCsvOptions } from "./csv-parser";
import { summarizeDataset, type DatasetSummary } from "./stats-engine";

/**
 * Single clean entry point for the free lead-magnet CSV Data Analyzer
 * (Wave W7 core): parse → validate → summarize → correlate. Client and
 * server safe, zero dependencies (docs/03: no Python data-analysis copy).
 */

export interface CsvAnalysisResult extends DatasetSummary {
  dataset: Omit<CsvDataset, "rows" | "columns">;
}

/**
 * Analyzes a raw CSV text end-to-end. Throws `CsvParseError` (with a stable
 * code) for empty/malformed/over-limit input — never truncates silently.
 */
export function analyzeCsvDataset(text: string, options?: ParseCsvOptions): CsvAnalysisResult {
  const dataset = parseCsv(text, options);
  const summary = summarizeDataset(dataset);
  return {
    rowCount: summary.rowCount,
    columns: summary.columns,
    correlations: summary.correlations,
    dataset: {
      headers: dataset.headers,
      rowCount: dataset.rowCount,
      delimiter: dataset.delimiter,
      warnings: dataset.warnings,
    },
  };
}

export { CsvParseError, parseCsv } from "./csv-parser";
export { computeHistogram, numericValuesOfColumn } from "./histogram";
export type { HistogramBin } from "./histogram";
export { pearsonCorrelation, quantile, summarizeDataset } from "./stats-engine";
export type {
  CsvCell,
  CsvColumnMeta,
  CsvParseErrorCode,
  CsvRow,
  ParseCsvOptions,
} from "./csv-parser";
export type { CorrelationResult, DatasetSummary, NumericColumnSummary } from "./stats-engine";
