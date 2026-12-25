/**
 * Pure solver presentation helpers for the interactive school solvers
 * (Wave W6 UI). Builds display rows from the canonical W6 solver outputs in
 * src/domains/school/{math,physics}/solvers.ts — no calculation here, no
 * React: fully unit-testable in node (Constitution §3/§4).
 */

import type { QuadraticResult } from "@/domains/school/math/solvers";
import type { OhmResult, ProjectileResult } from "@/domains/school/physics/solvers";

export interface SolverRow {
  label: string;
  value: string;
}

/** Formats a finite number with up to `digits` decimals (trailing zeros trimmed). */
export function formatNumber(value: number, digits = 4): string {
  if (!Number.isFinite(value)) return "—";
  const fixed = value.toFixed(digits);
  const trimmed = fixed.replace(/\.?0+$/, "");
  return trimmed === "" || trimmed === "-" ? "0" : trimmed;
}

/** Fixed-catalog of school-level functions for the calculus panel (no free-text eval). */
export interface CalculusFunction {
  id: string;
  labelAr: string;
  /** Explicit domain note shown to the student (empty = all reals). */
  domainNoteAr: string;
  fn: (x: number) => number;
}

export const CALCULUS_FUNCTIONS: readonly CalculusFunction[] = [
  { id: "square", labelAr: "f(x) = x²", domainNoteAr: "", fn: (x) => x * x },
  { id: "cube", labelAr: "f(x) = x³", domainNoteAr: "", fn: (x) => x * x * x },
  { id: "sin", labelAr: "f(x) = sin(x)", domainNoteAr: "", fn: (x) => Math.sin(x) },
  { id: "cos", labelAr: "f(x) = cos(x)", domainNoteAr: "", fn: (x) => Math.cos(x) },
  { id: "exp", labelAr: "f(x) = eˣ", domainNoteAr: "", fn: (x) => Math.exp(x) },
  {
    id: "reciprocal",
    labelAr: "f(x) = 1/x",
    domainNoteAr: "غير معرّفة عند x = 0",
    fn: (x) => 1 / x,
  },
  {
    id: "sqrt",
    labelAr: "f(x) = √x",
    domainNoteAr: "تتطلب x ≥ 0",
    fn: (x) => Math.sqrt(x),
  },
];

export function findCalculusFunction(id: string): CalculusFunction | undefined {
  return CALCULUS_FUNCTIONS.find((entry) => entry.id === id);
}

// ─────────────────────────── Math rows ───────────────────────────

/** Quadratic result → display rows (real roots as numbers, complex pair labeled). */
export function quadraticRows(result: QuadraticResult): SolverRow[] {
  const [r1, r2] = result.roots;
  const rows: SolverRow[] = [{ label: "المميز Δ", value: formatNumber(result.discriminant) }];
  if (result.discriminant >= 0) {
    rows.push({ label: "الجذر الأول x₁", value: formatNumber(r1.re) });
    rows.push({ label: "الجذر الثاني x₂", value: formatNumber(r2.re) });
  } else {
    rows.push({ label: "الجذر الأول x₁", value: `${formatNumber(r1.re)} + ${formatNumber(Math.abs(r1.im))}i` });
    rows.push({ label: "الجذر الثاني x₂", value: `${formatNumber(r2.re)} − ${formatNumber(Math.abs(r2.im))}i` });
  }
  return rows;
}

/** 2D vectors (a, b) → additive & angular rows computed in one pass. */
export function vector2Rows(input: {
  ax: number;
  ay: number;
  bx: number;
  by: number;
  magnitude: (v: { x: number; y: number }) => number;
  add: (a: { x: number; y: number }, b: { x: number; y: number }) => { x: number; y: number };
  sub: (a: { x: number; y: number }, b: { x: number; y: number }) => { x: number; y: number };
  dot: (a: { x: number; y: number }, b: { x: number; y: number }) => number;
  angleBetween: (a: { x: number; y: number }, b: { x: number; y: number }) => number;
}): SolverRow[] {
  const a = { x: input.ax, y: input.ay };
  const b = { x: input.bx, y: input.by };
  const sum = input.add(a, b);
  const difference = input.sub(a, b);
  const angleRad = input.angleBetween(a, b);
  const angleDeg = (angleRad * 180) / Math.PI;
  return [
    { label: "|a|", value: formatNumber(input.magnitude(a)) },
    { label: "|b|", value: formatNumber(input.magnitude(b)) },
    { label: "a + b", value: `(${formatNumber(sum.x)}, ${formatNumber(sum.y)})` },
    { label: "a − b", value: `(${formatNumber(difference.x)}, ${formatNumber(difference.y)})` },
    { label: "a · b", value: formatNumber(input.dot(a, b)) },
    { label: "الزاوية بينهما", value: `${formatNumber(angleDeg)}°` },
  ];
}

/** 3D cross product rows. */
export function cross3Rows(input: {
  a: { x: number; y: number; z: number };
  b: { x: number; y: number; z: number };
  cross: (
    a: { x: number; y: number; z: number },
    b: { x: number; y: number; z: number },
  ) => { x: number; y: number; z: number };
  magnitude: (v: { x: number; y: number; z: number }) => number;
}): SolverRow[] {
  const cross = input.cross(input.a, input.b);
  return [
    {
      label: "a × b",
      value: `(${formatNumber(cross.x)}, ${formatNumber(cross.y)}, ${formatNumber(cross.z)})`,
    },
    { label: "|a × b|", value: formatNumber(input.magnitude(cross)) },
  ];
}

// ─────────────────────────── Physics rows ───────────────────────────

/** Ohm's law result → rows (null members are shown as "—", never faked). */
export function ohmRows(result: OhmResult): SolverRow[] {
  return [
    { label: "الجهد V", value: result.voltage === null ? "—" : `${formatNumber(result.voltage)} V` },
    { label: "التيار I", value: result.current === null ? "—" : `${formatNumber(result.current)} A` },
    { label: "المقاومة R", value: result.resistance === null ? "—" : `${formatNumber(result.resistance)} Ω` },
    { label: "القدرة P", value: result.power === null ? "—" : `${formatNumber(result.power)} W` },
  ];
}

/** Projectile result → rows. */
export function projectileRows(result: ProjectileResult): SolverRow[] {
  return [
    { label: "السرعة الأفقية", value: `${formatNumber(result.horizontalVelocityMs)} m/s` },
    { label: "السرعة الرأسية الابتدائية", value: `${formatNumber(result.initialVerticalVelocityMs)} m/s` },
    { label: "زمن الطيران", value: `${formatNumber(result.timeOfFlightS)} s` },
    { label: "الأقصى ارتفاع", value: `${formatNumber(result.maxHeightM)} m` },
    { label: "المدى الأفقي", value: `${formatNumber(result.rangeM)} m` },
  ];
}

/** Uniform-acceleration kinematics result → rows. */
export function kinematicsRows(result: { finalVelocityMs: number; displacementM: number }): SolverRow[] {
  return [
    { label: "السرعة النهائية v", value: `${formatNumber(result.finalVelocityMs)} m/s` },
    { label: "الإزاحة s", value: `${formatNumber(result.displacementM)} m` },
  ];
}

/** Work & power rows. */
export function workPowerRows(workJ: number, powerWValue: number): SolverRow[] {
  return [
    { label: "الشغل W", value: `${formatNumber(workJ)} J` },
    { label: "القدرة P", value: `${formatNumber(powerWValue)} W` },
  ];
}

/** Kinetic & potential energy rows. */
export function energyRows(kineticJ: number, potentialJ: number): SolverRow[] {
  return [
    { label: "الطاقة الحركية K", value: `${formatNumber(kineticJ)} J` },
    { label: "طاقة الوضع U", value: `${formatNumber(potentialJ)} J` },
  ];
}
