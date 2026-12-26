/**
 * PDF table-extraction contract (S3-OPERA). Items come from pdfjs-dist
 * `getTextContent()` (vector text layer — NOT OCR); the engine then clusters
 * them into rows/columns by raw coordinates. Pure deterministic math, no
 * network, no AI — and the honesty copy must say exactly that.
 */

export interface PdfTextItem {
  /** Rendered text fragment (pdfjs TextItem.str). */
  str: string;
  /** PDF-space coordinates (points, origin bottom-left). */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ExtractedTable {
  /** Rows of cell strings, top row first (usually the header). */
  rows: string[][];
  columnCount: number;
}

export interface TableClusterOptions {
  /** Max vertical distance (pt) between items in the same row. */
  yTolerance: number;
  /** Max distance (pt) from a column center when assigning cells. */
  columnTolerance: number;
}

export const DEFAULT_CLUSTER_OPTIONS: TableClusterOptions = {
  yTolerance: 3.5,
  columnTolerance: 14,
};
