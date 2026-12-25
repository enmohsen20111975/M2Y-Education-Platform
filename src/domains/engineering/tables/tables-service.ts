/**
 * Tables service (ENG-PIPELINES-AND-ACADEMY): pure search/filter helpers over
 * the normalized IEC/NEC reference tables. No React, no fetch — fully
 * unit-testable in node (Constitution §3).
 */

import type { StandardTable, StandardTableRow } from "./types";
import { cableAmpacityTable, cableGlandSizesTable, cableTrayFillTable, circuitBreakerCurvesTable, hazardousAreaClassificationsTable, protectionClassesTable, standardFuseClassesTable, voltageDropLimitsTable } from "./data-electrical-tables";
import { iecApplianceClassesTable, iecUtilizationCategoriesTable, insulationClassesTable, nemaMotorStarterSizesTable, standardMotorPowerRatingsTable, standardMotorVoltagesTable } from "./data-motor-tables";

export const STANDARD_TABLES: readonly StandardTable[] = [
  protectionClassesTable,
  standardFuseClassesTable,
  circuitBreakerCurvesTable,
  hazardousAreaClassificationsTable,
  cableAmpacityTable,
  voltageDropLimitsTable,
  cableTrayFillTable,
  cableGlandSizesTable,
  insulationClassesTable,
  nemaMotorStarterSizesTable,
  standardMotorPowerRatingsTable,
  standardMotorVoltagesTable,
  iecUtilizationCategoriesTable,
  iecApplianceClassesTable,
];


export function getTable(id: string): StandardTable | undefined {
  return STANDARD_TABLES.find((table) => table.id === id);
}

export function listTableCategories(): Array<{ value: StandardTable["category"]; labelAr: string }> {
  return [
    { value: "protection", labelAr: "الحماية" },
    { value: "motors", labelAr: "المحركات" },
    { value: "cables", labelAr: "الكابلات" },
  ];
}

/** Case-insensitive substring search across titles, descriptions and rows. */
function rowMatches(row: StandardTableRow, needle: string): boolean {
  return row.cells.some((cell) => cell.toLowerCase().includes(needle));
}

/** Whole-table search: returns tables whose title/description/rows match. */
export function searchTables(query: string, category?: StandardTable["category"]): StandardTable[] {
  const needle = query.trim().toLowerCase();
  return STANDARD_TABLES.filter((table) => {
    if (category && table.category !== category) return false;
    if (!needle) return true;
    const headerHit =
      table.titleAr.toLowerCase().includes(needle) ||
      table.titleEn.toLowerCase().includes(needle) ||
      table.descriptionAr.toLowerCase().includes(needle) ||
      table.standardRef.toLowerCase().includes(needle) ||
      table.columns.some((column) => column.toLowerCase().includes(needle));
    return headerHit || table.rows.some((row) => rowMatches(row, needle));
  });
}

/** Filter the rows of one table; section headers are kept for context. */
export function filterRows(table: StandardTable, query: string): StandardTableRow[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [...table.rows];
  return table.rows.filter((row) => row.isSectionHeader || rowMatches(row, needle));
}

/** Total data rows (excluding section headers) across all tables. */
export function totalTableRowCount(): number {
  return STANDARD_TABLES.reduce(
    (sum, table) => sum + table.rows.filter((row) => !row.isSectionHeader).length,
    0,
  );
}
