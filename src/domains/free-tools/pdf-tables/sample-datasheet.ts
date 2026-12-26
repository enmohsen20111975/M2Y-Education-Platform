import { type PdfTextItem } from "./types";

/**
 * In-memory sample engineering datasheet (S3-OPERA): a deterministic pump
 * datasheet table rendered as positioned text items, so users can test the
 * full extraction pipeline with one click — no upload needed. Same schema as
 * pdfjs TextItems (str/x/y/width/height), same pipeline, honest sample.
 */

const COLUMNS = ["Parameter", "Symbol", "Unit", "Min", "Rated", "Max"];
const COLUMN_WIDTH = 92;
const ROW_HEIGHT = 22;
const X_ORIGIN = 40;
const Y_ORIGIN = 760;

const DATA_ROWS: readonly (readonly string[])[] = [
  ["Rated flow", "Q", "m³/h", "45", "60", "72"],
  ["Differential head", "H", "m", "18", "21", "24"],
  ["Efficiency", "η", "%", "62", "71", "73"],
  ["Shaft power", "P", "kW", "4.9", "5.6", "6.8"],
  ["NPSH required", "NPSHr", "m", "3.1", "4.2", "5.5"],
  ["Suction pressure", "Ps", "bar", "0.8", "1.2", "2.0"],
  ["Discharge pressure", "Pd", "bar", "2.6", "3.3", "4.1"],
  ["Speed", "n", "rpm", "2800", "2900", "2950"],
  ["Vibration", "a", "mm/s", "0.8", "1.4", "2.3"],
];

function makeItem(str: string, col: number, row: number): PdfTextItem {
  const x = X_ORIGIN + col * COLUMN_WIDTH;
  const y = Y_ORIGIN - row * ROW_HEIGHT;
  return { str, x, y, width: str.length * 4.8, height: 11 };
}

/** Builds the positioned sample items (header row + 9 data rows). */
export function buildSampleDatasheetItems(): PdfTextItem[] {
  const items: PdfTextItem[] = [];
  COLUMNS.forEach((header, col) => items.push(makeItem(header, col, 0)));
  DATA_ROWS.forEach((row, rowIndex) => {
    row.forEach((cell, col) => items.push(makeItem(cell, col, rowIndex + 1)));
  });
  return items;
}

export const SAMPLE_DATASHEET_ROW_COUNT = DATA_ROWS.length + 1;
export const SAMPLE_DATASHEET_COLUMN_COUNT = COLUMNS.length;
