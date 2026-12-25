import {
  REPORT_AGGREGATES,
  REPORT_WIDGET_TYPES,
  ReportValidationError,
  type ChartSeries,
  type ReportAggregate,
  type ReportDataset,
  type ReportDoc,
  type ReportKpiResult,
  type ReportWidget,
  type ReportWidgetType,
  type ReportValidationErrorCode,
} from "./types";

/**
 * Canonical CSV/dataset engine for the visual BI report builder (P2-Pro-Tools
 * wave). Pure functions: RFC-4180-ish CSV parsing, typed validation, KPI and
 * series aggregation. No dependencies, loud typed failures.
 */

const MAX_ROWS = 5000;
const MAX_COLUMNS = 40;
const MAX_WIDGETS = 24;

function fail(code: ReportValidationErrorCode, message: string): never {
  throw new ReportValidationError(code, message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** Parses CSV text (quoted fields, commas, CRLF) into a string matrix. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const source = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (inQuotes) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += char;
      }
      continue;
    }
    if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      field = "";
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
    } else {
      field += char;
    }
  }
  row.push(field);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);
  return rows;
}

/** Builds a dataset from a CSV matrix (first row = headers). */
export function datasetFromRows(matrix: readonly string[][]): ReportDataset {
  const nonEmpty = matrix.filter((row) => row.some((cell) => cell.trim() !== ""));
  if (nonEmpty.length < 2) fail("BAD_DATASET", "البيانات تحتاج سطر عناوين وسطر بيانات واحداً على الأقل.");
  const columns = nonEmpty[0].map((cell) => cell.trim() || "عمود").slice(0, MAX_COLUMNS);
  const rows = nonEmpty.slice(1, 1 + MAX_ROWS).map((row) => {
    const aligned = columns.map((_, index) => (row[index] ?? "").trim());
    return aligned;
  });
  return { columns, rows };
}

export function parseDatasetCsv(text: string): ReportDataset {
  return datasetFromRows(parseCsv(text));
}

function numericCells(dataset: ReportDataset, column: string): number[] {
  const index = dataset.columns.indexOf(column);
  if (index < 0) return [];
  return dataset.rows
    .map((row) => Number(row[index]))
    .filter((value) => Number.isFinite(value));
}

/** Aggregates one numeric column with the requested function. */
export function computeKpi(dataset: ReportDataset, widget: ReportWidget): ReportKpiResult {
  const aggregate = widget.aggregate ?? "sum";
  const label = `${widget.title}`;
  if (aggregate === "count") {
    return { label, value: dataset.rows.length, sampleSize: dataset.rows.length };
  }
  const column = widget.column ?? dataset.columns[0];
  const values = numericCells(dataset, column);
  if (values.length === 0) fail("BAD_WIDGET", `العمود «${column}» لا يحتوي قيماً رقمية للمؤشر «${widget.title}».`);
  const value =
    aggregate === "sum"
      ? values.reduce((sum, value) => sum + value, 0)
      : aggregate === "avg"
        ? values.reduce((sum, value) => sum + value, 0) / values.length
        : aggregate === "min"
          ? Math.min(...values)
          : Math.max(...values);
  return { label, value, sampleSize: values.length };
}

/** Groups the dataset by a category column and aggregates a value column. */
export function computeSeries(dataset: ReportDataset, widget: ReportWidget): ChartSeries {
  const categoryColumn = widget.categoryColumn ?? dataset.columns[0];
  const categoryIndex = dataset.columns.indexOf(categoryColumn);
  if (categoryIndex < 0) fail("UNKNOWN_COLUMN", `عمود الفئات «${categoryColumn}» غير موجود في البيانات.`);
  const aggregate = widget.aggregate === "count" ? "count" : (widget.aggregate ?? "sum");
  const valueColumn = widget.column ?? dataset.columns[1];
  const valueIndex = dataset.columns.indexOf(valueColumn);
  if (aggregate !== "count" && valueIndex < 0) fail("UNKNOWN_COLUMN", `عمود القيم «${valueColumn}» غير موجود في البيانات.`);

  const buckets = new Map<string, number[]>();
  for (const row of dataset.rows) {
    const category = row[categoryIndex] || "—";
    if (!buckets.has(category)) buckets.set(category, []);
    const raw = aggregate === "count" ? "1" : row[valueIndex];
    const numeric = Number(raw);
    if (Number.isFinite(numeric)) buckets.get(category)!.push(numeric);
  }
  const categories = [...buckets.keys()];
  const values = categories.map((category) => {
    const cells = buckets.get(category)!;
    if (cells.length === 0) return 0;
    return aggregate === "avg"
      ? cells.reduce((sum, value) => sum + value, 0) / cells.length
      : aggregate === "min"
        ? Math.min(...cells)
        : aggregate === "max"
          ? Math.max(...cells)
          : cells.reduce((sum, value) => sum + value, 0);
  });
  return { categories, values };
}

/** Table slice for table widgets (bounded, header included). */
export function tableRows(dataset: ReportDataset, limit = 12): { columns: string[]; rows: string[][] } {
  return { columns: dataset.columns, rows: dataset.rows.slice(0, limit) };
}

/** Validates an unknown payload into a safe ReportDoc (deep, typed). */
export function validateReportDoc(input: unknown): ReportDoc {
  if (!isRecord(input)) fail("BAD_SHAPE", "بنية التقرير غير معروفة.");
  const title = typeof input.title === "string" && input.title.trim() ? input.title.trim().slice(0, 120) : "";
  if (!title) fail("INVALID_TITLE", "التقرير يحتاج عنواناً غير فارغ.");
  const subtitle = typeof input.subtitle === "string" && input.subtitle.trim() ? input.subtitle.trim().slice(0, 200) : undefined;
  if (!isRecord(input.dataset) || !Array.isArray(input.dataset.columns) || !Array.isArray(input.dataset.rows)) {
    fail("BAD_DATASET", "بيانات التقرير مفقودة أو غير سليمة.");
  }
  const columns = (input.dataset.columns as unknown[]).filter((cell): cell is string => typeof cell === "string" && cell.trim() !== "");
  if (columns.length === 0) fail("BAD_DATASET", "البيانات تحتاج عمود عنوان واحداً على الأقل.");
  const rawRows = (input.dataset.rows as unknown[]).filter(
    (row): row is string[] => Array.isArray(row) && row.every((cell) => typeof cell === "string" || typeof cell === "number"),
  );
  const dataset: ReportDataset = {
    columns: columns.slice(0, MAX_COLUMNS),
    rows: rawRows.slice(0, MAX_ROWS).map((row) => columns.map((_, index) => String(row[index] ?? "").trim())),
  };

  if (!Array.isArray(input.widgets) || input.widgets.length === 0) fail("NO_WIDGETS", "التقرير يحتاج ودجة واحدة على الأقل.");
  if (input.widgets.length > MAX_WIDGETS) fail("BAD_WIDGET", `عدد الودجات يتجاوز الحد (${MAX_WIDGETS}).`);
  const widgets: ReportWidget[] = [];
  const seen = new Set<string>();
  for (const raw of input.widgets) {
    if (!isRecord(raw)) fail("BAD_WIDGET", "ودجة غير معروفة.");
    const id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : "";
    if (!id) fail("BAD_WIDGET", "كل ودجة تحتاج معرّفاً.");
    if (seen.has(id)) fail("DUPLICATE_WIDGET_ID", `معرّف الودجة مكرر: ${id}.`);
    seen.add(id);
    const type = raw.type;
    if (typeof type !== "string" || !(REPORT_WIDGET_TYPES as readonly string[]).includes(type)) {
      fail("BAD_WIDGET", `نوع ودجة غير مدعوم: ${String(type)}.`);
    }
    const title2 = typeof raw.title === "string" && raw.title.trim() ? raw.title.trim().slice(0, 80) : "";
    if (!title2) fail("BAD_WIDGET", `الودجة ${id} تحتاج عنواناً.`);
    const aggregate = typeof raw.aggregate === "string" && (REPORT_AGGREGATES as readonly string[]).includes(raw.aggregate)
      ? (raw.aggregate as ReportAggregate)
      : undefined;
    widgets.push({
      id,
      type: type as ReportWidgetType,
      title: title2,
      column: typeof raw.column === "string" && raw.column.trim() ? raw.column.trim() : undefined,
      categoryColumn: typeof raw.categoryColumn === "string" && raw.categoryColumn.trim() ? raw.categoryColumn.trim() : undefined,
      aggregate,
      text: typeof raw.text === "string" && raw.text.trim() ? raw.text.trim().slice(0, 2000) : undefined,
    });
  }
  return { title, subtitle, dataset, widgets };
}

/** Canonical JSON serialization (validate → stringify, stable key order). */
export function serializeReport(doc: ReportDoc): string {
  return JSON.stringify(doc, null, 2) + "\n";
}

/** Re-parses serialized JSON through the validator (round-trip path). */
export function deserializeReport(text: string): ReportDoc {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    fail("BAD_SHAPE", "نص JSON غير صالح.");
  }
  return validateReportDoc(parsed);
}

