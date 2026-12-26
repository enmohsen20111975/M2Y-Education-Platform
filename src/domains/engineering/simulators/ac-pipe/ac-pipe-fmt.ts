/** Shared number formatting for the AC/pipe lab (deterministic, bilingual-safe). */

export function fmt(value: number, digits = 2): string {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}
