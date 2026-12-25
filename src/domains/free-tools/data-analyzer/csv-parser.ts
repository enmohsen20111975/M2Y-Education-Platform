/**
 * RFC-4180 compliant CSV parser for the free data-analyzer lead magnet.
 * Wave TURBO-OSS: the tokenizer core is now **`papaparse`** (MIT, industrial
 * grade) instead of the hand-rolled single-pass scanner, while the public
 * contract is preserved 100%: same exports, error codes, safe limits,
 * per-column type inference, Arabic messages and delimiter metadata.
 *
 * Supports: UTF-8 BOM (Arabic files), quoted fields with embedded
 * delimiters/newlines/escaped quotes (""), CRLF/LF/CR row breaks, delimiter
 * auto-detection (, ; \t |) via Papa, and explicit safe limits — a file
 * beyond the limits fails LOUDLY instead of being truncated silently.
 */

import Papa from "papaparse";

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

/** Strips a UTF-8 byte-order mark so Arabic files decode cleanly. */
function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

interface PapaOutcome {
  records: string[][];
  delimiter: string;
}

/** Runs Papa.parse in RFC-4180 string mode and maps its outcome. */
function runPapa(text: string, candidates: string[]): PapaOutcome {
  const result = Papa.parse<string[]>(text, {
    delimitersToGuess: candidates,
    skipEmptyLines: "greedy",
    header: false,
    comments: false,
  });
  const malformed = result.errors.some(
    (error) => error.code === "MissingQuotes" || error.code === "InvalidQuotes",
  );
  if (malformed) {
    throw new CsvParseError(
      "MALFORMED_CSV",
      "علامة اقتباس غير مغلقة في الملف — أعد تصدير الملف بصيغة CSV سليمة.",
    );
  }
  return { records: result.data, delimiter: result.meta.delimiter || "," };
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

  const { records, delimiter } = runPapa(stripBom(text), candidates);

  for (const record of records) {
    if (record.length > maxColumns) {
      throw new CsvParseError(
        "COLUMN_LIMIT_EXCEEDED",
        `عدد الأعمدة يتجاوز الحد الآمن (${maxColumns}).`,
      );
    }
    for (const field of record) {
      if (field.length > maxCellLength) {
        throw new CsvParseError(
          "CELL_LIMIT_EXCEEDED",
          `طول الخلية يتجاوز الحد الآمن (${maxCellLength} حرفاً).`,
        );
      }
    }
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
