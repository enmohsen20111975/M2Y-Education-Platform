/**
 * Pure solver presentation helpers for the interactive school solvers
 * (Wave W6 UI). Builds display rows from the canonical W6 solver outputs in
 * src/domains/school/{math,physics}/solvers.ts — no calculation here, no
 * React: fully unit-testable in node (Constitution §3/§4).
 */

import type { QuadraticResult } from "@/domains/school/math/solvers";
import type { OhmResult, ProjectileResult } from "@/domains/school/physics/solvers";
import type { SchoolTextKey } from "@/lib/school-i18n";
import { schoolText } from "@/lib/school-i18n";
import type { Locale } from "@/lib/i18n";

/**
 * Optional row-label translator (S1-FOX bilingual): callers pass
 * `schoolText(locale)`; omitted → Arabic defaults (canonical W6 behavior,
 * covered by tests/school/ui-solvers.test.ts).
 */
export type RowTranslator = (key: SchoolTextKey) => string;

function tr(translate: RowTranslator | undefined, locale: Locale | undefined, key: SchoolTextKey, fallbackAr: string): string {
  if (translate) return translate(key);
  return locale ? schoolText(locale)(key) : fallbackAr;
}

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
  /** Optional bilingual dict key for the note (S1-FOX); Arabic default kept. */
  domainNoteKey?: SchoolTextKey;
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
    domainNoteKey: "domainXZero",
    fn: (x) => 1 / x,
  },
  {
    id: "sqrt",
    labelAr: "f(x) = √x",
    domainNoteAr: "تتطلب x ≥ 0",
    domainNoteKey: "domainSqrt",
    fn: (x) => Math.sqrt(x),
  },
];

export function findCalculusFunction(id: string): CalculusFunction | undefined {
  return CALCULUS_FUNCTIONS.find((entry) => entry.id === id);
}

// ─────────────────────────── Math rows ───────────────────────────

/** Quadratic result → display rows (real roots as numbers, complex pair labeled). */
export function quadraticRows(result: QuadraticResult, translate?: RowTranslator, locale?: Locale): SolverRow[] {
  const [r1, r2] = result.roots;
  const disc = tr(translate, locale, "rowDiscriminant", "المميز Δ");
  const root1 = tr(translate, locale, "rowRoot1", "الجذر الأول x₁");
  const root2 = tr(translate, locale, "rowRoot2", "الجذر الثاني x₂");
  const rows: SolverRow[] = [{ label: disc, value: formatNumber(result.discriminant) }];
  if (result.discriminant >= 0) {
    rows.push({ label: root1, value: formatNumber(r1.re) });
    rows.push({ label: root2, value: formatNumber(r2.re) });
  } else {
    rows.push({ label: root1, value: `${formatNumber(r1.re)} + ${formatNumber(Math.abs(r1.im))}i` });
    rows.push({ label: root2, value: `${formatNumber(r2.re)} − ${formatNumber(Math.abs(r2.im))}i` });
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
  translate?: RowTranslator;
  locale?: Locale;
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
    { label: tr(input.translate, input.locale, "rowAngleBetween", "الزاوية بينهما"), value: `${formatNumber(angleDeg)}°` },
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
export function ohmRows(result: OhmResult, translate?: RowTranslator, locale?: Locale): SolverRow[] {
  return [
    { label: tr(translate, locale, "rowVoltage", "الجهد V"), value: result.voltage === null ? "—" : `${formatNumber(result.voltage)} V` },
    { label: tr(translate, locale, "rowCurrent", "التيار I"), value: result.current === null ? "—" : `${formatNumber(result.current)} A` },
    { label: tr(translate, locale, "rowResistance", "المقاومة R"), value: result.resistance === null ? "—" : `${formatNumber(result.resistance)} Ω` },
    { label: tr(translate, locale, "rowPower", "القدرة P"), value: result.power === null ? "—" : `${formatNumber(result.power)} W` },
  ];
}

/** Projectile result → rows. */
export function projectileRows(result: ProjectileResult, translate?: RowTranslator, locale?: Locale): SolverRow[] {
  return [
    { label: tr(translate, locale, "rowHorizSpeed", "السرعة الأفقية"), value: `${formatNumber(result.horizontalVelocityMs)} m/s` },
    { label: tr(translate, locale, "rowVertSpeed0", "السرعة الرأسية الابتدائية"), value: `${formatNumber(result.initialVerticalVelocityMs)} m/s` },
    { label: tr(translate, locale, "rowFlightTime", "زمن الطيران"), value: `${formatNumber(result.timeOfFlightS)} s` },
    { label: tr(translate, locale, "rowMaxHeight", "الأقصى ارتفاع"), value: `${formatNumber(result.maxHeightM)} m` },
    { label: tr(translate, locale, "rowRange", "المدى الأفقي"), value: `${formatNumber(result.rangeM)} m` },
  ];
}

/** Uniform-acceleration kinematics result → rows. */
export function kinematicsRows(result: { finalVelocityMs: number; displacementM: number }, translate?: RowTranslator, locale?: Locale): SolverRow[] {
  return [
    { label: tr(translate, locale, "rowFinalVelocity", "السرعة النهائية v"), value: `${formatNumber(result.finalVelocityMs)} m/s` },
    { label: tr(translate, locale, "rowDisplacement", "الإزاحة s"), value: `${formatNumber(result.displacementM)} m` },
  ];
}

/** Work & power rows. */
export function workPowerRows(workJ: number, powerWValue: number, translate?: RowTranslator, locale?: Locale): SolverRow[] {
  return [
    { label: tr(translate, locale, "rowWork", "الشغل W"), value: `${formatNumber(workJ)} J` },
    { label: tr(translate, locale, "rowPower", "القدرة P"), value: `${formatNumber(powerWValue)} W` },
  ];
}

/** Kinetic & potential energy rows. */
export function energyRows(kineticJ: number, potentialJ: number, translate?: RowTranslator, locale?: Locale): SolverRow[] {
  return [
    { label: tr(translate, locale, "rowKinetic", "الطاقة الحركية K"), value: `${formatNumber(kineticJ)} J` },
    { label: tr(translate, locale, "rowPotential", "طاقة الوضع U"), value: `${formatNumber(potentialJ)} J` },
  ];
}
