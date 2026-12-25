/**
 * RFC-4180 compliant CSV parser for the free data-analyzer lead magnet
 * (Wave W7 core). Pure TypeScript — client and server safe, zero dependencies.
 *
 * Supports: delimiter auto-detection (, ; \t |), quoted fields with embedded
 * delimiters/newlines/escaped quotes (""), CRLF/LF/CR row breaks, per-column
 * type inference (number | string | empty) and explicit safe limits — a file
 * beyond the limits fails LOUDLY instead of being truncated silently.
 */

export type CsvParseErrorCode =
  | "EMPTY_INPUT"
  | "SIZE_LIMIT_EXCEEDED"
  | "ROW_LIMIT_EXCEEDED"
  | "COLUMN_LIMIT_EXCEEDED"
  | "CELL_LIMIT_EXCEEDED"
  | "MALFORMED_CSV";

export class CsvParseError extends Error {
  readonly code: CsvParseErrorCode;
  constructor(code: CsvParseErrorCode, message: string) {
    super(message);
    this.name = "CsvParseError";
    this.code = code;
  }
}

export type CsvCell =
  | { kind: "number"; value: number }
  | { kind: "string"; value: string }
  | { kind: "empty" };

export interface CsvColumnMeta {
  name: string;
  index: number;
  type: "number" | "string" | "empty";
}

export interface CsvRow {
  index: number;
  cells: CsvCell[];
}

export interface CsvDataset {
  headers: string[];
  rows: CsvRow[];
  columns: CsvColumnMeta[];
  rowCount: number;
  delimiter: string;
  warnings: string[];
}

export interface ParseCsvOptions {
  maxRows?: number;
  maxColumns?: number;
  maxCellLength?: number;
  maxSizeChars?: number;
  /** Restricts/extends the auto-detection candidates. */
  delimiters?: string[];
}

const DEFAULT_DELIMITERS = [",", ";", "\t", "|"];
const DEFAULTS = {
  maxRows: 10_000,
  maxColumns: 100,
  maxCellLength: 2_000,
  maxSizeChars: 5_000_000,
} as const;

const NUMBER_PATTERN = /^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?$/;

function isNumericLiteral(raw: string): boolean {
  const trimmed = raw.trim();
  if (trimmed.length === 0) return false;
  if (!NUMBER_PATTERN.test(trimmed)) return false;
  return Number.isFinite(Number(trimmed));
}

function countOutsideQuotes(line: string, delimiter: string): number {
  let count = 0;
  let inQuotes = false;
  for (const ch of line) {
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (!inQuotes && ch === delimiter) {
      count += 1;
    }
  }
  return count;
}

/** Deterministic delimiter detection: highest consistent count outside quotes. */
function detectDelimiter(text: string, candidates: string[]): string {
  const sample = text.slice(0, 10_000);
  const lines = sample
    .split(/\r\n|\r|\n/)
    .filter((line) => line.trim().length > 0)
    .slice(0, 10);
  if (lines.length === 0) return ",";

  let best = ",";
  let bestScore = -1;
  for (const delimiter of candidates) {
    const counts = lines.map((line) => countOutsideQuotes(line, delimiter));
    const total = counts.reduce((sum, count) => sum + count, 0);
    if (total === 0) continue;
    const average = total / counts.length;
    const consistent = counts.every((count) => count === counts[0]) ? 2 : 1;
    const score = average * consistent;
    if (score > bestScore) {
      bestScore = score;
      best = delimiter;
    }
  }
  return best;
}

interface TokenizeResult {
  records: string[][];
  unclosedQuote: boolean;
}

/** Single-pass RFC-4180 tokenizer (lenient about stray chars after a closing quote). */
function tokenize(text: string, delimiter: string, maxColumns: number, maxCellLength: number): TokenizeResult {
  const records: string[][] = [];
  let current: string[] = [];
  let field = "";
  let inQuotes = false;
  let unclosedQuote = false;

  const pushField = () => {
    if (field.length > maxCellLength) {
      throw new CsvParseError(
        "CELL_LIMIT_EXCEEDED",
        `طول الخلية يتجاوز الحد الآمن (${maxCellLength} حرفاً).`,
      );
    }
    current.push(field);
    field = "";
  };
  const pushRecord = () => {
    if (current.length > maxColumns) {
      throw new CsvParseError(
        "COLUMN_LIMIT_EXCEEDED",
        `عدد الأعمدة يتجاوز الحد الآمن (${maxColumns}).`,
      );
    }
    records.push(current);
    current = [];
  };

  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === delimiter) {
      pushField();
      i += 1;
      continue;
    }
    if (ch === "\r") {
      pushField();
      pushRecord();
      i += text[i + 1] === "\n" ? 2 : 1;
      continue;
    }
    if (ch === "\n") {
      pushField();
      pushRecord();
      i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }

  if (inQuotes) unclosedQuote = true;
  if (field.length > 0 || current.length > 0) {
    pushField();
    pushRecord();
  }
  return { records, unclosedQuote };
}

export function parseCsv(text: string, options?: ParseCsvOptions): CsvDataset {
  const maxRows = options?.maxRows ?? DEFAULTS.maxRows;
  const maxColumns = options?.maxColumns ?? DEFAULTS.maxColumns;
  const maxCellLength = options?.maxCellLength ?? DEFAULTS.maxCellLength;
  const maxSizeChars = options?.maxSizeChars ?? DEFAULTS.maxSizeChars;
  const candidates = options?.delimiters ?? DEFAULT_DELIMITERS;

  if (typeof text !== "string" || text.trim().length === 0) {
    throw new CsvParseError("EMPTY_INPUT", "المحلل يحتاج ملف CSV غير فارغ.");
  }
  if (text.length > maxSizeChars) {
    throw new CsvParseError(
      "SIZE_LIMIT_EXCEEDED",
      `حجم الملف يتجاوز الحد الآمن (${maxSizeChars} حرفاً).`,
    );
  }

  const delimiter = detectDelimiter(text, candidates);
  const { records, unclosedQuote } = tokenize(text, delimiter, maxColumns, maxCellLength);
  if (unclosedQuote) {
    throw new CsvParseError(
      "MALFORMED_CSV",
      "علامة اقتباس غير مغلقة في الملف — أعد تصدير الملف بصيغة CSV سليمة.",
    );
  }

  const warnings: string[] = [];
  // Drop blank records ("" only) — common trailing/blank lines.
  const meaningful = records.filter((record) => !(record.length === 1 && record[0].trim() === ""));
  if (meaningful.length === 0) {
    throw new CsvParseError("EMPTY_INPUT", "لم يُعثر على صفوف بيانات فعليّة في الملف.");
  }
  if (meaningful.length - 1 > maxRows) {
    throw new CsvParseError(
      "ROW_LIMIT_EXCEEDED",
      `عدد الصفوف يتجاوز الحد الآمن (${maxRows}).`,
    );
  }

  const rawHeaders = meaningful[0];
  const headers = rawHeaders.map((header, index) => {
    const name = header.trim();
    return name.length > 0 ? name : `العمود ${index + 1}`;
  });
  const seenNames = new Map<string, number>();
  const uniqueHeaders = headers.map((name) => {
    const seen = seenNames.get(name) ?? 0;
    seenNames.set(name, seen + 1);
    return seen === 0 ? name : `${name} #${seen + 1}`;
  });
  if (uniqueHeaders.some((name, index) => name !== headers[index])) {
    warnings.push("تم اكتشاف أسماء أعمدة مكررة وتمت إعادة تسميتها بشكل فريد.");
  }

  const columnCount = uniqueHeaders.length;
  const rows: CsvRow[] = [];
  for (let rowIndex = 1; rowIndex < meaningful.length; rowIndex += 1) {
    const raw = meaningful[rowIndex];
    let cells = raw;
    if (raw.length > columnCount) {
      cells = raw.slice(0, columnCount);
      warnings.push(`الصف ${rowIndex}: أعمدة زائدة تم تجاهلها.`);
    }
    if (raw.length < columnCount) {
      cells = [...raw, ...Array<string>(columnCount - raw.length).fill("")];
      warnings.push(`الصف ${rowIndex}: أعمدة ناقصة تم تعبئتها كقيم فارغة.`);
    }
    rows.push({
      index: rowIndex - 1,
      cells: cells.map((cell) => {
        if (cell.trim() === "") return { kind: "empty" } as CsvCell;
        if (isNumericLiteral(cell)) return { kind: "number", value: Number(cell.trim()) } as CsvCell;
        return { kind: "string", value: cell } as CsvCell;
      }),
    });
  }

  const columns: CsvColumnMeta[] = uniqueHeaders.map((name, index) => {
    let numeric = 0;
    let nonEmpty = 0;
    for (const row of rows) {
      const cell = row.cells[index];
      if (cell.kind === "empty") continue;
      nonEmpty += 1;
      if (cell.kind === "number") numeric += 1;
    }
    const type: CsvColumnMeta["type"] =
      nonEmpty === 0 ? "empty" : numeric === nonEmpty ? "number" : "string";
    return { name, index, type };
  });

  return {
    headers: uniqueHeaders,
    rows,
    columns,
    rowCount: rows.length,
    delimiter,
    warnings,
  };
}
