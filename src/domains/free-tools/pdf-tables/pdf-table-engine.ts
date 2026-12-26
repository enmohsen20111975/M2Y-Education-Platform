import { type ExtractedTable, type PdfTextItem, type TableClusterOptions } from "./types";

/**
 * Coordinate-clustering table engine (S3-OPERA): turns pdfjs text items into
 * a clean rows × columns table using pure geometry —
 *  1. Drop empty fragments.
 *  2. Cluster rows by y (PDF y grows upward, so rows go top → bottom).
 *  3. Cluster column centers globally from every fragment's x-center.
 *  4. Assign each fragment to its nearest column and join per cell.
 * Deterministic on any input; throws loudly only when nothing usable exists.
 */

function cleanItems(items: readonly PdfTextItem[]): PdfTextItem[] {
  return items.filter((item) => item.str.trim().length > 0);
}

/** Groups items into rows (top → bottom), keeping fragments x-sorted. */
export function clusterRowsByY(items: readonly PdfTextItem[], yTolerance: number): PdfTextItem[][] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const rows: PdfTextItem[][] = [];
  let current: PdfTextItem[] = [];
  let anchorY = Number.NaN;
  for (const item of sorted) {
    if (current.length === 0) {
      current = [item];
      anchorY = item.y;
    } else if (Math.abs(item.y - anchorY) <= yTolerance) {
      anchorY = (anchorY * current.length + item.y) / (current.length + 1); // running mean
      current.push(item);
    } else {
      rows.push(current);
      current = [item];
      anchorY = item.y;
    }
  }
  if (current.length > 0) rows.push(current);
  return rows.map((row) => [...row].sort((a, b) => a.x - b.x));
}

/** Builds global column centers from every fragment's x-center. */
export function detectColumnCenters(rows: readonly (readonly PdfTextItem[])[], columnTolerance: number): number[] {
  const centers = rows.flat().map((item) => item.x + item.width / 2).sort((a, b) => a - b);
  if (centers.length === 0) return [];
  const clusters: number[][] = [];
  let current: number[] = [centers[0]];
  for (let i = 1; i < centers.length; i += 1) {
    if (centers[i] - current[current.length - 1] <= columnTolerance) {
      current.push(centers[i]);
    } else {
      clusters.push(current);
      current = [centers[i]];
    }
  }
  clusters.push(current);
  return clusters.map((cluster) => cluster.reduce((sum, value) => sum + value, 0) / cluster.length);
}

/** Assembles the final matrix: nearest-column assignment + cell joining. */
export function extractTable(
  items: readonly PdfTextItem[],
  options: TableClusterOptions = { yTolerance: 3.5, columnTolerance: 14 },
): ExtractedTable {
  const cleaned = cleanItems(items);
  if (cleaned.length === 0) {
    throw new Error("No extractable text items — the page may be a scanned image or empty.");
  }
  const rows = clusterRowsByY(cleaned, options.yTolerance);
  const centers = detectColumnCenters(rows, options.columnTolerance);
  const matrix: string[][] = rows.map((row) => {
    const cells: string[][] = Array.from({ length: centers.length }, () => []);
    for (const item of row) {
      const center = item.x + item.width / 2;
      let nearest = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      centers.forEach((columnCenter, index) => {
        const distance = Math.abs(center - columnCenter);
        if (distance < bestDistance) {
          bestDistance = distance;
          nearest = index;
        }
      });
      cells[Math.min(nearest, cells.length - 1)].push(item.str.trim());
    }
    return cells.map((parts) => parts.join(" ").replace(/\s+/g, " ").trim());
  });
  const columnCount = centers.length;
  return { rows: matrix, columnCount };
}

/** RFC-4180 CSV/TSV serialization with proper quoting. */
export function serializeTableCsv(rows: readonly (readonly string[])[], delimiter = ","): string {
  const escape = (value: string): string => {
    const needsQuotes = value.includes(delimiter) || value.includes('"') || /[\n\r]/.test(value);
    return needsQuotes ? `"${value.replace(/"/g, '""')}"` : value;
  };
  return rows.map((row) => row.map(escape).join(delimiter)).join("\n");
}

/** JSON export: header-aware array of row objects + raw matrix. */
export function serializeTableJson(rows: readonly (readonly string[])[]): string {
  if (rows.length === 0) return JSON.stringify({ headers: [], rows: [], records: [] }, null, 2);
  const [headers, ...body] = rows;
  const records = body.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index] ?? ""])));
  return JSON.stringify({ headers, rows: [...body], records }, null, 2);
}
