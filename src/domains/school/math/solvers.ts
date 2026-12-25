/**
 * Pure TypeScript math helpers for interactive school practice (Wave W6).
 * Deterministic, dependency-free, and reusable by later UI modules. Every
 * function validates its inputs explicitly — no silent NaN results.
 */

export interface QuadraticResult {
  discriminant: number;
  /** Two roots; im === 0 for real roots (complex pair when Δ < 0). */
  roots: Array<{ re: number; im: number }>;
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} يجب أن يكون رقماً محدوداً.`);
  }
}

/** Solves a·x² + b·x + c = 0. Throws when a = 0 (not a quadratic). */
export function solveQuadratic(a: number, b: number, c: number): QuadraticResult {
  assertFinite(a, "a");
  assertFinite(b, "b");
  assertFinite(c, "c");
  if (a === 0) {
    throw new Error("المعامل a لا يمكن أن يكون صفراً في المعادلة التربيعية.");
  }
  const discriminant = b * b - 4 * a * c;
  const realPart = -b / (2 * a);
  const imaginaryPart = Math.sqrt(Math.abs(discriminant)) / (2 * a);
  if (discriminant >= 0) {
    return {
      discriminant,
      roots: [
        { re: realPart + imaginaryPart, im: 0 },
        { re: realPart - imaginaryPart, im: 0 },
      ],
    };
  }
  return {
    discriminant,
    roots: [
      { re: realPart, im: imaginaryPart },
      { re: realPart, im: -imaginaryPart },
    ],
  };
}

/**
 * Numerical first derivative at x via the central difference:
 * f'(x) ≈ (f(x+h) − f(x−h)) / (2h). Default h = 1e-5 balances truncation and
 * floating-point noise for school-level functions.
 */
export function numericDerivative(
  f: (x: number) => number,
  x: number,
  h = 1e-5,
): number {
  assertFinite(x, "x");
  if (!Number.isFinite(h) || h <= 0) {
    throw new Error("خطوة الاشتقاق h يجب أن تكون موجبة ومحدودة.");
  }
  const forward = f(x + h);
  const backward = f(x - h);
  assertFinite(forward, "f(x+h)");
  assertFinite(backward, "f(x-h)");
  return (forward - backward) / (2 * h);
}

/**
 * Definite integral of f over [a, b] with composite Simpson's rule.
 * n is forced to the next even value when odd. Accuracy grows with n.
 */
export function numericIntegral(
  f: (x: number) => number,
  a: number,
  b: number,
  n = 1000,
): number {
  assertFinite(a, "a");
  assertFinite(b, "b");
  let steps = Math.max(2, Math.round(n));
  if (steps % 2 !== 0) steps += 1;
  const stepH = (b - a) / steps;
  let sum = f(a) + f(b);
  for (let i = 1; i < steps; i += 1) {
    const value = f(a + i * stepH);
    assertFinite(value, `f(x_i) عند i=${i}`);
    sum += value * (i % 2 === 0 ? 2 : 4);
  }
  return (stepH / 3) * sum;
}

// ── 2D / 3D vector operations ──

export interface Vec2 {
  x: number;
  y: number;
}
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

function assertVec2(v: Vec2): void {
  assertFinite(v.x, "المركبة x");
  assertFinite(v.y, "المركبة y");
}
function assertVec3(v: Vec3): void {
  assertFinite(v.x, "المركبة x");
  assertFinite(v.y, "المركبة y");
  assertFinite(v.z, "المركبة z");
}

export function addVec2(a: Vec2, b: Vec2): Vec2 {
  assertVec2(a);
  assertVec2(b);
  return { x: a.x + b.x, y: a.y + b.y };
}

export function subVec2(a: Vec2, b: Vec2): Vec2 {
  assertVec2(a);
  assertVec2(b);
  return { x: a.x - b.x, y: a.y - b.y };
}

export function dotVec2(a: Vec2, b: Vec2): number {
  assertVec2(a);
  assertVec2(b);
  return a.x * b.x + a.y * b.y;
}

export function magnitudeVec2(a: Vec2): number {
  assertVec2(a);
  return Math.hypot(a.x, a.y);
}

/** Angle between two vectors in radians, clamped to [0, π]. */
export function angleBetweenVec2(a: Vec2, b: Vec2): number {
  const mag = magnitudeVec2(a) * magnitudeVec2(b);
  if (mag === 0) throw new Error("لا يمكن حساب الزاوية مع متجه صفري.");
  const cos = Math.min(1, Math.max(-1, dotVec2(a, b) / mag));
  return Math.acos(cos);
}

export function addVec3(a: Vec3, b: Vec3): Vec3 {
  assertVec3(a);
  assertVec3(b);
  return { x: a.x + b.x, y: a.y + b.y, z: a.z + b.z };
}

export function subVec3(a: Vec3, b: Vec3): Vec3 {
  assertVec3(a);
  assertVec3(b);
  return { x: a.x - b.x, y: a.y - b.y, z: a.z - b.z };
}

export function dotVec3(a: Vec3, b: Vec3): number {
  assertVec3(a);
  assertVec3(b);
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function crossVec3(a: Vec3, b: Vec3): Vec3 {
  assertVec3(a);
  assertVec3(b);
  return {
    x: a.y * b.z - a.z * b.y,
    y: a.z * b.x - a.x * b.z,
    z: a.x * b.y - a.y * b.x,
  };
}

export function magnitudeVec3(a: Vec3): number {
  assertVec3(a);
  return Math.hypot(a.x, a.y, a.z);
}
