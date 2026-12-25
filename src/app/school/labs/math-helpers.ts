/**
 * Pure math helpers for the Interactive Function Plotter lab (Wave C2).
 * Single canonical numeric source shared by the UI and the accuracy tests
 * (tests/school/content-and-labs.test.ts). Zero dependencies — Constitution
 * §4 (one implementation per responsibility) and §5 (small modules).
 */

export type FunctionKind =
  | "linear"
  | "quadratic"
  | "cubic"
  | "sine"
  | "cosine"
  | "exponential";

/** Slider coefficients a, b, c (meaning depends on the selected kind). */
export interface Coeffs {
  a: number;
  b: number;
  c: number;
}

export interface Vertex {
  x: number;
  y: number;
}

/**
 * f(x) per kind:
 *  - linear:      a·x + b            (c unused)
 *  - quadratic:   a·x² + b·x + c
 *  - cubic:       a·x³ + b·x² + c·x  (no constant term)
 *  - sine:        a·sin(b·x + c)     (c = phase in radians)
 *  - cosine:      a·cos(b·x + c)
 *  - exponential: a·e^(b·x) + c
 */
export function evalFunction(kind: FunctionKind, coeffs: Coeffs, x: number): number {
  const { a, b, c } = coeffs;
  switch (kind) {
    case "linear":
      return a * x + b;
    case "quadratic":
      return a * x * x + b * x + c;
    case "cubic":
      return a * x * x * x + b * x * x + c * x;
    case "sine":
      return a * Math.sin(b * x + c);
    case "cosine":
      return a * Math.cos(b * x + c);
    case "exponential":
      return a * Math.exp(b * x) + c;
  }
}

/** Numeric central-difference derivative (exact for polynomials up to cubic). */
export function derivativeAt(kind: FunctionKind, coeffs: Coeffs, x: number, eps = 1e-5): number {
  const upper = evalFunction(kind, coeffs, x + eps);
  const lower = evalFunction(kind, coeffs, x - eps);
  return (upper - lower) / (2 * eps);
}

/**
 * Real roots of f inside [xMin, xMax].
 * Quadratics are solved analytically (exact, includes the double root);
 * other kinds use a sign-change scan + bisection (60 iterations each).
 */
export function findRoots(
  kind: FunctionKind,
  coeffs: Coeffs,
  xMin: number,
  xMax: number,
  samples = 800,
): number[] {
  if (kind === "quadratic") {
    return quadraticRoots(coeffs.a, coeffs.b, coeffs.c, xMin, xMax);
  }
  const roots: number[] = [];
  const step = (xMax - xMin) / samples;
  const push = (value: number) => {
    if (!Number.isFinite(value)) return;
    if (value < xMin - 1e-9 || value > xMax + 1e-9) return;
    if (roots.some((existing) => Math.abs(existing - value) < 1e-6)) return;
    roots.push(value);
  };
  let previousX = xMin;
  let previousY = evalFunction(kind, coeffs, xMin);
  if (previousY === 0) push(xMin);
  for (let index = 1; index <= samples; index += 1) {
    const currentX = xMin + index * step;
    const currentY = evalFunction(kind, coeffs, currentX);
    if (currentY === 0) {
      push(currentX);
    } else if (previousY * currentY < 0) {
      push(bisect(kind, coeffs, previousX, currentX));
    }
    previousX = currentX;
    previousY = currentY;
  }
  return roots.sort((left, right) => left - right);
}

function bisect(kind: FunctionKind, coeffs: Coeffs, low: number, high: number): number {
  let lowY = evalFunction(kind, coeffs, low);
  for (let iteration = 0; iteration < 60; iteration += 1) {
    const mid = (low + high) / 2;
    const midY = evalFunction(kind, coeffs, mid);
    if (midY === 0) return mid;
    if (lowY * midY < 0) {
      high = mid;
    } else {
      low = mid;
      lowY = midY;
    }
  }
  return (low + high) / 2;
}

/** Exact real roots of a·x² + b·x + c restricted to [xMin, xMax]. */
function quadraticRoots(a: number, b: number, c: number, xMin: number, xMax: number): number[] {
  const inside = (value: number) => value >= xMin - 1e-9 && value <= xMax + 1e-9;
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) return [];
    const root = -c / b;
    return inside(root) ? [root] : [];
  }
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return [];
  const shift = Math.sqrt(discriminant);
  const rootA = (-b + shift) / (2 * a);
  const rootB = (-b - shift) / (2 * a);
  const roots = Math.abs(shift) < 1e-12 ? [rootA] : [rootA, rootB];
  return roots
    .filter(inside)
    .sort((left, right) => left - right);
}

/** Vertex of a·x² + b·x + c (null when a ≈ 0 or the kind is not quadratic). */
export function quadraticVertex(a: number, b: number, c: number): Vertex | null {
  if (Math.abs(a) < 1e-12) return null;
  const x = -b / (2 * a);
  return { x, y: a * x * x + b * x + c };
}

/** Trapezoidal-rule estimate of ∫[xFrom, xTo] f(x) dx (signed area). */
export function trapezoidArea(
  kind: FunctionKind,
  coeffs: Coeffs,
  xFrom: number,
  xTo: number,
  n = 400,
): number {
  if (n < 1 || xFrom === xTo) return 0;
  const h = (xTo - xFrom) / n;
  let sum = evalFunction(kind, coeffs, xFrom) + evalFunction(kind, coeffs, xTo);
  for (let index = 1; index < n; index += 1) {
    sum += 2 * evalFunction(kind, coeffs, xFrom + index * h);
  }
  return (h / 2) * sum;
}
