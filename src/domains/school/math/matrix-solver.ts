/**
 * Matrix & Determinant step-by-step solver (Wave SCHOOL-SIMS-ARMY) — ported &
 * type-hardened from `staging-sources/school-sims-ref/math-suite/matrix.js`
 * with richer Thanaweya-curriculum Arabic steps: 2×2/3×3 determinants (cofactor
 * expansion), inverses (2×2 formula, 3×3 adjugate), multiplication, transpose
 * and Cramer's rule for 2×2/3×3 linear systems. Pure TypeScript, zero
 * dependencies (Constitution §4). Singular matrices (det = 0) return a clear
 * Arabic explanation instead of throwing.
 */

export type Matrix = number[][];

export interface SolveResult<T> {
  /** null when the input is invalid or the matrix is singular. */
  result: T | null;
  steps: string[];
  ok: boolean;
}

/** Rounds to 4 significant decimals and strips trailing zeros («2.5», «3»). */
export function num(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const rounded = Math.abs(value) < 1e-10 ? 0 : Number(value.toFixed(4));
  return String(rounded);
}

function matToString(matrix: Matrix): string {
  return matrix.map((row) => `[${row.map(num).join(", ")}]`).join("");
}

function isSquare(matrix: Matrix): boolean {
  const n = matrix.length;
  return n > 0 && matrix.every((row) => row.length === n);
}

/**
 * 2×2 determinant with the ad − bc formula spelled out.
 * Steps explain every multiplication so the student can copy the method.
 */
export function determinant2(m: Matrix): SolveResult<number> {
  const steps: string[] = [];
  if (m.length !== 2 || m[0].length !== 2 || m[1].length !== 2) {
    return { result: null, steps: ["خطأ: هذه الدالة للمصفوفات 2×2 فقط"], ok: false };
  }
  const [a, b, c, d] = [m[0][0], m[0][1], m[1][0], m[1][1]];
  steps.push("للمصفوفة 2×2 نستخدم الصيغة: det(A) = ad − bc حيث A = [[a, b], [c, d]]");
  steps.push(`هنا: a = ${num(a)}، b = ${num(b)}، c = ${num(c)}، d = ${num(d)}`);
  const det = a * d - b * c;
  steps.push(`det(A) = (${num(a)})×(${num(d)}) − (${num(b)})×(${num(c)}) = ${num(a * d)} − ${num(b * c)} = ${num(det)}`);
  return { result: det, steps, ok: true };
}

/** 3×3 minor of row 1 for column j (0-based) — used by the expansion. */
function minor3(m: Matrix, col: number): number {
  const rows = [1, 2];
  const cols = [0, 1, 2].filter((c) => c !== col);
  return m[rows[0]][cols[0]] * m[rows[1]][cols[1]] - m[rows[0]][cols[1]] * m[rows[1]][cols[0]];
}

/**
 * 3×3 determinant by cofactor expansion along the first row, printing each
 * minor 2×2 and its signed contribution.
 */
export function determinant3(m: Matrix): SolveResult<number> {
  const steps: string[] = [];
  if (m.length !== 3 || m.some((row) => row.length !== 3)) {
    return { result: null, steps: ["خطأ: هذه الدالة للمصفوفات 3×3 فقط"], ok: false };
  }
  steps.push("نطوّر المحدد على الصف الأول: det(A) = a₁₁·M₁₁ − a₁₂·M₁₂ + a₁₃·M₁₃");
  const m11 = minor3(m, 0);
  const m12 = minor3(m, 1);
  const m13 = minor3(m, 2);
  steps.push(
    `M₁₁ = (${num(m[1][0])})×(${num(m[2][2])}) − (${num(m[1][2])})×(${num(m[2][1])}) = ${num(m11)}`,
  );
  steps.push(
    `M₁₂ = (${num(m[1][0])})×(${num(m[2][2])}) − (${num(m[1][2])})×(${num(m[2][0])}) = ${num(m12)}`,
  );
  steps.push(
    `M₁₃ = (${num(m[1][0])})×(${num(m[2][1])}) − (${num(m[1][1])})×(${num(m[2][0])}) = ${num(m13)}`,
  );
  const det = m[0][0] * m11 - m[0][1] * m12 + m[0][2] * m13;
  steps.push(
    `det(A) = (${num(m[0][0])})×(${num(m11)}) − (${num(m[0][1])})×(${num(m12)}) + (${num(m[0][2])})×(${num(m13)}) = ${num(det)}`,
  );
  return { result: det, steps, ok: true };
}

/** General dispatcher: picks 2×2 or 3×3 formulas, rejects other sizes. */
export function determinant(matrix: Matrix): SolveResult<number> {
  if (!isSquare(matrix)) {
    return { result: null, steps: ["خطأ: يجب أن تكون المصفوفة مربعة لحساب المحدد"], ok: false };
  }
  if (matrix.length === 2) return determinant2(matrix);
  if (matrix.length === 3) return determinant3(matrix);
  return { result: null, steps: ["المدعوم في هذا الحلّال: 2×2 و 3×3 فقط (منهج الثانوية)"], ok: false };
}

/**
 * Inverse: 2×2 by the swap formula, 3×3 by the adjugate (cofactor matrix
 * transposed, divided by det). Returns null for singular matrices.
 */
export function inverse(matrix: Matrix): SolveResult<Matrix> {
  if (!isSquare(matrix) || matrix.length > 3) {
    return { result: null, steps: ["خطأ: المعكوس مدعوم للمربعة 2×2 و 3×3 فقط"], ok: false };
  }
  const detResult = determinant(matrix);
  const det = detResult.result;
  if (det === null || !detResult.ok) {
    return { result: null, steps: detResult.steps, ok: false };
  }
  if (det === 0) {
    return {
      result: null,
      steps: [...detResult.steps, "المحدد = 0 ⇒ المصفوفة شاذة (Singular) وليست قابلة للعكس: لا يوجد A⁻¹."],
      ok: false,
    };
  }
  const steps = [...detResult.steps, `المحدد = ${num(det)} ≠ 0 ⇒ المصفوفة قابلة للعكس ✓`];
  if (matrix.length === 2) {
    const [a, b, c, d] = [matrix[0][0], matrix[0][1], matrix[1][0], matrix[1][1]];
    steps.push("للمصفوفة 2×2: بدّل قطر، اقلب الطرفين، ثم اقسم على المحدد");
    const inv = [
      [d / det, -b / det],
      [-c / det, a / det],
    ];
    steps.push(
      `A⁻¹ = (1/${num(det)}) × [[${num(d)}, ${num(-b)}], [${num(-c)}, ${num(a)}]] = ${matToString(inv)}`,
    );
    return { result: inv, steps, ok: true };
  }
  // 3×3 adjugate method.
  steps.push("للمصفوفة 3×3: نبني مصفوفة المرافقين ثم ننقلها ونقسم على المحدد (طريقة الملحق)");
  const cof: Matrix = [
    [minor3(matrix, 0), -minor3(matrix, 1), minor3(matrix, 2)],
    [-minor3Row2(matrix, 0), minor3Row2(matrix, 1), -minor3Row2(matrix, 2)],
    [minor3Row3(matrix, 0), -minor3Row3(matrix, 1), minor3Row3(matrix, 2)],
  ];
  steps.push(`مصفوفة المرافقين C = ${matToString(cof)}`);
  const adj: Matrix = transpose(cof).result as Matrix;
  steps.push(`الملحق adj(A) = Cᵀ = ${matToString(adj)}`);
  const inv = adj.map((row) => row.map((value) => value / det));
  steps.push(`A⁻¹ = adj(A) / det(A) = ${matToString(inv)}`);
  return { result: inv, steps, ok: true };
}

function minor3Row2(m: Matrix, col: number): number {
  const rows = [0, 2];
  const cols = [0, 1, 2].filter((c) => c !== col);
  return m[rows[0]][cols[0]] * m[rows[1]][cols[1]] - m[rows[0]][cols[1]] * m[rows[1]][cols[0]];
}

function minor3Row3(m: Matrix, col: number): number {
  const rows = [0, 1];
  const cols = [0, 1, 2].filter((c) => c !== col);
  return m[rows[0]][cols[0]] * m[rows[1]][cols[1]] - m[rows[0]][cols[1]] * m[rows[1]][cols[0]];
}

/** Matrix multiplication with an Arabic explanation of each product. */
export function multiply(a: Matrix, b: Matrix): SolveResult<Matrix> {
  if (a.length === 0 || b.length === 0 || a[0].length !== b.length) {
    return {
      result: null,
      steps: ["خطأ: عدد أعمدة المصفوفة الأولى يجب أن يساوي عدد صفوف الثانية"],
      ok: false,
    };
  }
  const rows = a.length;
  const inner = a[0].length;
  const cols = b[0].length;
  const result: Matrix = [];
  for (let i = 0; i < rows; i += 1) {
    const row: number[] = [];
    for (let j = 0; j < cols; j += 1) {
      let sum = 0;
      for (let k = 0; k < inner; k += 1) {
        sum += a[i][k] * b[k][j];
      }
      row.push(sum);
    }
    result.push(row);
  }
  return {
    result,
    steps: [
      `ضرب مصفوفة ${rows}×${inner} بمصفوفة ${b.length}×${cols} يعطي مصفوفة ${rows}×${cols}`,
      "كل عنصر (i, j) = مجموع حواصل ضرب الصف i من الأولى في العمود j من الثانية",
      `A×B = ${matToString(result)}`,
    ],
    ok: true,
  };
}

/** Transpose: rows become columns. */
export function transpose(matrix: Matrix): SolveResult<Matrix> {
  if (matrix.length === 0 || matrix.some((row) => row.length !== matrix[0].length)) {
    return { result: null, steps: ["خطأ: كل الصفوف يجب أن تتساوى في الطول"], ok: false };
  }
  const result = matrix[0].map((_, colIndex) => matrix.map((row) => row[colIndex]));
  return {
    result,
    steps: [
      `المنقول: بديل الصفوف بالأعمدة — ${matrix.length}×${matrix[0].length} تصبح ${result.length}×${result[0].length}`,
      `Aᵀ = ${matToString(result)}`,
    ],
    ok: true,
  };
}

/**
 * Cramer's rule for a 2×2 or 3×3 linear system A·x = b.
 * Δ, Δx, Δy, (Δz) are computed with visible steps; Δ = 0 is reported as
 * «لا يوجد حل وحيد» (singular system) rather than throwing.
 */
export function cramer(A: Matrix, b: number[]): SolveResult<number[]> {
  const n = A.length;
  const steps: string[] = [];
  if ((n !== 2 && n !== 3) || !isSquare(A) || b.length !== n) {
    return { result: null, steps: ["خطأ: قاعدة كرامر مدعومة للأنظمة 2×2 و 3×3 فقط"], ok: false };
  }
  const detMain = determinant(A);
  if (!detMain.ok || detMain.result === null) {
    return { result: null, steps: detMain.steps, ok: false };
  }
  const delta = detMain.result;
  steps.push("نحسب المحدد الرئيسي Δ من مصفوفة المعاملات A:", ...detMain.steps);
  if (delta === 0) {
    return {
      result: null,
      steps: [...steps, "Δ = 0 ⇒ النظام لا يملك حلًا وحيدًا (إما لا حل أو حلول لا نهائية — نظام شاذ)."],
      ok: false,
    };
  }
  const values: number[] = [];
  for (let col = 0; col < n; col += 1) {
    const replaced = A.map((row, rowIdx) => row.map((value, colIdx) => (colIdx === col ? b[rowIdx] : value)));
    const detSub = determinant(replaced);
    if (!detSub.ok || detSub.result === null) {
      return { result: null, steps: [...steps, ...detSub.steps], ok: false };
    }
    const label = n === 2 ? ["Δx", "Δy"][col] : ["Δx", "Δy", "Δz"][col];
    steps.push(`نستبدل العمود ${col + 1} بأعمود الثوابت ثم نحسب ${label}:`, ...detSub.steps);
    values.push(detSub.result);
  }
  const unknowns = n === 2 ? ["x", "y"] : ["x", "y", "z"];
  const solution = values.map((value) => value / delta);
  solution.forEach((value, index) => {
    const label = n === 2 ? ["Δx", "Δy"][index] : ["Δx", "Δy", "Δz"][index];
    steps.push(`${unknowns[index]} = ${label} / Δ = ${num(values[index])} / ${num(delta)} = ${num(value)}`);
  });
  steps.push(`الحل: ${unknowns.map((u, i) => `${u} = ${num(solution[i])}`).join("، ")}`);
  return { result: solution, steps, ok: true };
}
