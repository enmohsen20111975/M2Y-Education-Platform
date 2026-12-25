/**
 * Standard engineering reference table contract (ENG-PIPELINES-AND-ACADEMY).
 * Normalized flat shape: display sections preserved as header rows, every
 * data row a plain string tuple so the UI can search/filter instantly.
 */

export interface StandardTableRow {
  /** Ordered cell values (same length as the table columns). */
  cells: readonly string[];
  /** True for section-divider rows (rendered bold, excluded from filtering). */
  isSectionHeader?: boolean;
}

export interface StandardTable {
  id: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  /** Governing standard, e.g. "IEC 60529". */
  standardRef: string;
  /** Category used by the UI tabs. */
  category: "protection" | "motors" | "cables" | "environments";
  columns: readonly string[];
  rows: readonly StandardTableRow[];
}
