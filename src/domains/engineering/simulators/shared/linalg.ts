/**
 * Canonical linear-system core for engineering simulators (Wave W8-C).
 * ONE Gaussian-elimination solver with partial pivoting, used by the
 * electrical MNA stamp and the hydraulic Newton step alike
 * (Constitution §4: a single source implementation per algorithm).
 */

export class LinearSystemError extends Error {
  constructor(messageAr: string) {
    super(messageAr);
    this.name = "LinearSystemError";
  }
}

/**
 * Solves A·x = b for a dense square system. Deterministic: no randomness,
 * fixed pivoting rule. Throws LinearSystemError on singular/non-finite
 * systems so callers can surface an explicit invalid-circuit state.
 */
export function solveLinearSystem(matrix: readonly number[][], rhs: readonly number[]): number[] {
  const n = rhs.length;
  if (n === 0) throw new LinearSystemError("نظام فارغ");
  if (matrix.length !== n || matrix.some((row) => row.length !== n)) {
    throw new LinearSystemError("مصفوفة غير مربعة");
  }

  let maxAbs = 0;
  for (const row of matrix) {
    for (const value of row) {
      if (!Number.isFinite(value)) throw new LinearSystemError("قيم غير منتهية داخل المصفوفة");
      maxAbs = Math.max(maxAbs, Math.abs(value));
    }
  }
  for (const value of rhs) {
    if (!Number.isFinite(value)) throw new LinearSystemError("قيم غير منتهية داخل الطرف الأيمن");
    maxAbs = Math.max(maxAbs, Math.abs(value));
  }
  const tolerance = Math.max(maxAbs, 1) * 1e-11;

  const a = matrix.map((row, index) => [...row, rhs[index]]);
  for (let col = 0; col < n; col += 1) {
    let pivotRow = col;
    for (let row = col + 1; row < n; row += 1) {
      if (Math.abs(a[row][col]) > Math.abs(a[pivotRow][col])) pivotRow = row;
    }
    if (Math.abs(a[pivotRow][col]) <= tolerance) {
      throw new LinearSystemError("المصفوفة مفردة (Singular)");
    }
    if (pivotRow !== col) {
      const swapped = a[col];
      a[col] = a[pivotRow];
      a[pivotRow] = swapped;
    }
    const pivot = a[col][col];
    for (let row = col + 1; row < n; row += 1) {
      const factor = a[row][col] / pivot;
      if (factor === 0) continue;
      for (let k = col; k <= n; k += 1) {
        a[row][k] -= factor * a[col][k];
      }
    }
  }

  const x = new Array<number>(n).fill(0);
  for (let row = n - 1; row >= 0; row -= 1) {
    let sum = a[row][n];
    for (let col = row + 1; col < n; col += 1) {
      sum -= a[row][col] * x[col];
    }
    x[row] = sum / a[row][row];
  }
  for (const value of x) {
    if (!Number.isFinite(value)) throw new LinearSystemError("حل غير منتهٍ");
  }
  return x;
}
