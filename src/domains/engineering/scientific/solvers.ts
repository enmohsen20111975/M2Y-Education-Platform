/**
 * Numeric & symbolic-ish solvers (P2-EQUATIONS-SCIENTIFIC): pure TypeScript,
 * zero dependencies. Vector algebra, linear/quadratic/cubic root finding,
 * central-difference numerical differentiation and Simpson's 1/3 integration.
 * Expression strings are ONLY fed through the safe evaluator — never eval().
 */

import { evaluateExpression, MathParseError } from "@/domains/engineering/equations/evaluator";

// ─────────────────────────── Vector algebra ───────────────────────────

export type Vector2 = readonly [number, number];
export type Vector3 = readonly [number, number, number];

const assertNumeric = (components: readonly number[]): void => {
  if (components.length === 0 || components.some((value) => !Number.isFinite(value))) {
    throw new MathParseError("مركبات المتجه يجب أن تكون أرقاماً صالحة وغير فارغة", -1);
  }
};

export function vectorMagnitude(components: readonly number[]): number {
  assertNumeric(components);
  return Math.sqrt(components.reduce((sum, value) => sum + value * value, 0));
}

export function vectorDot(a: readonly number[], b: readonly number[]): number {
  if (a.length !== b.length) throw new MathParseError("حاصل الضرب القياسي يتطلب متجهين بنفس الطول", -1);
  assertNumeric(a);
  assertNumeric(b);
  return a.reduce((sum, value, index) => sum + value * b[index], 0);
}

export function vectorCross(a: Vector3, b: Vector3): Vector3 {
  assertNumeric(a);
  assertNumeric(b);
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

/** Angle between two vectors in degrees (0–180), or 0 when either is zero. */
export function vectorAngleDeg(a: readonly number[], b: readonly number[]): number {
  const ma = vectorMagnitude(a);
  const mb = vectorMagnitude(b);
  if (ma === 0 || mb === 0) return 0;
  const cosine = vectorDot(a, b) / (ma * mb);
  return (Math.acos(Math.min(1, Math.max(-1, cosine))) * 180) / Math.PI;
}

export function vectorAdd(a: readonly number[], b: readonly number[]): number[] {
  if (a.length !== b.length) throw new MathParseError("جمع المتجهات يتطلب نفس الطول", -1);
  return a.map((value, index) => value + b[index]);
}

export function vectorScale(a: readonly number[], factor: number): number[] {
  assertNumeric(a);
  if (!Number.isFinite(factor)) throw new MathParseError("المعامل القياسي يجب أن يكون رقماً", -1);
  return a.map((value) => value * factor);
}

export function vectorUnit(a: readonly number[]): number[] {
  const magnitude = vectorMagnitude(a);
  if (magnitude === 0) throw new MathParseError("لا يمكن توحيد متجه صفري", -1);
  return a.map((value) => value / magnitude);
}

export function vectorProjection(a: readonly number[], onto: readonly number[]): number[] {
  const denominator = vectorDot(onto, onto);
  if (denominator === 0) throw new MathParseError("لا يمكن الإسقاط على متجه صفري", -1);
  return vectorScale(onto, vectorDot(a, onto) / denominator);
}

// ─────────────────────────── Equation solvers ───────────────────────────

export interface RootResult {
  /** Real roots only, sorted ascending. */
  realRoots: number[];
  /** Complex roots in (re, im) pairs when coefficients demand it. */
  complexRoots: Array<{ re: number; im: number }>;
  discriminant?: number;
}

function complexRootsOfQuadratic(a: number, b: number, discriminant: number): RootResult {
  const real = cleanZero(round(-b / (2 * a), 6));
  const imaginary = round(Math.sqrt(-discriminant) / (2 * a), 6);
  return {
    realRoots: [],
    complexRoots: [
      { re: real, im: imaginary },
      { re: real, im: cleanZero(-imaginary) },
    ],
    discriminant,
  };
}

/** Normalizes IEEE -0 to +0 (deep-equality & display friendliness). */
function cleanZero(value: number): number {
  return value === 0 ? 0 : value;
}

const round = (value: number, digits: number): number => {
  const factor = Math.pow(10, digits);
  return Math.round(value * factor) / factor;
};

/** Solves a·x + b = 0. */
export function solveLinear(a: number, b: number): RootResult {
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new MathParseError("المعاملات يجب أن تكون أرقاماً", -1);
  if (a === 0) {
    if (b === 0) return { realRoots: [], complexRoots: [] }; // identity — infinite solutions
    throw new MathParseError("معامل x صفر والحد الثابت غير صفر — لا حل", -1);
  }
  return { realRoots: [round(-b / a, 9)], complexRoots: [] };
}

/** Solves a·x² + b·x + c = 0 with real and complex branches. */
export function solveQuadratic(a: number, b: number, c: number): RootResult {
  for (const coefficient of [a, b, c]) {
    if (!Number.isFinite(coefficient)) throw new MathParseError("المعاملات يجب أن تكون أرقاماً", -1);
  }
  if (a === 0) return solveLinear(b, c);
  const discriminant = b * b - 4 * a * c;
  if (discriminant >= 0) {
    const root = Math.sqrt(discriminant);
    return {
      realRoots: [round((-b - root) / (2 * a), 9), round((-b + root) / (2 * a), 9)].sort((x, y) => x - y),
      complexRoots: [],
      discriminant,
    };
  }
  return complexRootsOfQuadratic(a, b, discriminant);
}

/** Solves a·x³ + b·x² + c·x + d = 0 via Cardano's formula (depressed cubic). */
export function solveCubic(a: number, b: number, c: number, d: number): RootResult {
  for (const coefficient of [a, b, c, d]) {
    if (!Number.isFinite(coefficient)) throw new MathParseError("المعاملات يجب أن تكون أرقاماً", -1);
  }
  if (a === 0) return solveQuadratic(b, c, d);

  const p = (c - (b * b) / (3 * a)) / a;
  const q = (2 * b * b * b - 9 * b * c * a + 27 * a * a * d) / (27 * a * a * a);
  const offset = b / (3 * a);
  const discriminant = (q * q) / 4 + (p * p * p) / 27;

  if (Math.abs(discriminant) < 1e-14) {
    // One real root plus one repeated real root (or triple root).
    const u = Math.cbrt(-q / 2);
    const roots = [2 * u, -u, -u].map((value) => round(value - offset, 9));
    return { realRoots: roots.sort((x, y) => x - y), complexRoots: [], discriminant: 0 };
  }
  if (discriminant > 0) {
    const sqrtD = Math.sqrt(discriminant);
    const u = Math.cbrt(-q / 2 + sqrtD);
    const v = Math.cbrt(-q / 2 - sqrtD);
    const real = round(u + v - offset, 9);
    const imaginaryAbs = round((sqrtD * Math.sqrt(3)) / 2, 9);
    return {
      realRoots: [real],
      complexRoots: [
        { re: round(-(u + v) / 2 - offset, 9), im: imaginaryAbs },
        { re: round(-(u + v) / 2 - offset, 9), im: -imaginaryAbs },
      ],
      discriminant,
    };
  }
  // Three distinct real roots — trigonometric method for numerical stability.
  const radius = Math.sqrt(-p * p * p / 27);
  const angle = Math.acos((-q / 2) / radius) / 3;
  const rootRadius = 2 * Math.sqrt(-p / 3);
  const roots = [0, 1, 2].map(
    (k) => round(rootRadius * Math.cos(angle - (2 * Math.PI * k) / 3) - offset, 9),
  );
  return { realRoots: roots.sort((x, y) => x - y), complexRoots: [], discriminant };
}

// ─────────────────────────── Numerical calculus ───────────────────────────

/** Central-difference numerical derivative of f at x (order-2 accurate). */
export function numericalDerivative(
  expression: string,
  x: number,
  options: { variable?: string; h?: number } = {},
): number {
  const variable = options.variable ?? "x";
  const h = options.h ?? Math.max(1e-7, Math.abs(x) * 1e-7);
  const f = (point: number): number => evaluateExpression(expression, { [variable]: point });
  const value = (f(x + h) - f(x - h)) / (2 * h);
  if (!Number.isFinite(value)) throw new MathParseError("الاشتقاق العددي أنتج قيمة غير معرفة", -1);
  return value;
}

/** Second derivative via the central 5-point stencil. */
export function numericalSecondDerivative(
  expression: string,
  x: number,
  options: { variable?: string; h?: number } = {},
): number {
  const variable = options.variable ?? "x";
  const h = options.h ?? Math.max(1e-5, Math.abs(x) * 1e-5);
  const f = (point: number): number => evaluateExpression(expression, { [variable]: point });
  const value = (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
  if (!Number.isFinite(value)) throw new MathParseError("الاشتقاق الثاني أنتج قيمة غير معرفة", -1);
  return value;
}

/**
 * Simpson's 1/3 composite integration. `n` subintervals (even, ≥2).
 * ∫[a,b] f(x) dx with f given as a safe expression string.
 */
export function simpsonIntegrate(
  expression: string,
  a: number,
  b: number,
  subintervals = 1000,
  options: { variable?: string } = {},
): number {
  const variable = options.variable ?? "x";
  if (!Number.isFinite(a) || !Number.isFinite(b)) throw new MathParseError("حدود التكامل يجب أن تكون أرقاماً", -1);
  let n = Math.max(2, Math.round(subintervals));
  if (n % 2 !== 0) n += 1;
  const h = (b - a) / n;
  const f = (point: number): number => evaluateExpression(expression, { [variable]: point });
  let sum = f(a) + f(b);
  for (let index = 1; index < n; index += 1) {
    sum += f(a + index * h) * (index % 2 === 0 ? 2 : 4);
  }
  const integral = (h / 3) * sum;
  if (!Number.isFinite(integral)) throw new MathParseError("التكامل العددي أنتج قيمة غير معرفة", -1);
  return integral;
}

/** Left-to-right Riemann sample table for plotting (UI helper). */
export function sampleFunction(
  expression: string,
  a: number,
  b: number,
  samples = 120,
  options: { variable?: string; scope?: Record<string, number> } = {},
): Array<{ x: number; y: number | null }> {
  const variable = options.variable ?? "x";
  const scope = options.scope ?? {};
  const step = (b - a) / Math.max(1, samples - 1);
  const points: Array<{ x: number; y: number | null }> = [];
  for (let index = 0; index < samples; index += 1) {
    const x = a + index * step;
    try {
      const y = evaluateExpression(expression, { ...scope, [variable]: x });
      points.push({ x, y: Number.isFinite(y) ? y : null });
    } catch {
      points.push({ x, y: null });
    }
  }
  return points;
}
