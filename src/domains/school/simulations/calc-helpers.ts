/**
 * Pure physics & math calculation helpers for the school simulations lab
 * (Wave SCHOOL-SIMS-ARMY) — the numeric engine behind every interactive card,
 * covering Thanaweya Amma chapters. Zero dependencies, fully testable, and
 * deliberately unit-friendly (SI units in, SI readouts out).
 */

import { cramer } from "@/domains/school/math/matrix-solver";

// ---------------------------------------------------------------------------
// Electricity: Ohm's law & resistor networks
// ---------------------------------------------------------------------------

export interface OhmResult {
  currentA: number;
  powerW: number;
}

/** I = V / R and P = V·I for a single resistor. */
export function ohmLaw(voltageV: number, resistanceOhm: number): OhmResult {
  const currentA = voltageV / resistanceOhm;
  return { currentA, powerW: voltageV * currentA };
}

export interface ResistorNetworkResult {
  totalOhm: number;
  currentA: number;
}

/** Series: R = ΣRᵢ. Parallel: 1/R = Σ1/Rᵢ (two or three resistors). */
export function resistorNetwork(
  mode: "series" | "parallel",
  resistors: number[],
  voltageV: number,
): ResistorNetworkResult {
  const totalOhm =
    mode === "series"
      ? resistors.reduce((sum, r) => sum + r, 0)
      : 1 / resistors.reduce((sum, r) => sum + 1 / r, 0);
  return { totalOhm, currentA: voltageV / totalOhm };
}

// ---------------------------------------------------------------------------
// Kirchhoff's laws: two-loop circuit with 3 branches (Thanaweya classic)
// ---------------------------------------------------------------------------

export interface KirchhoffCurrents {
  i1: number;
  i2: number;
  i3: number;
}

/**
 * Solves the standard two-loop mesh by exact Cramer's rule on:
 *   loop 1: E1 = i1·R1 + i3·R3,  loop 2: E2 = i2·R2 + i3·R3,  node: i3 = i1 + i2
 * Substituting i3 yields the 2×2 system:
 *   (R1+R3)·i1 + R3·i2 = E1
 *   R3·i1 + (R2+R3)·i2 = E2
 */
export function kirchhoffTwoLoop(
  emf1V: number,
  emf2V: number,
  r1Ohm: number,
  r2Ohm: number,
  r3Ohm: number,
): { currents: KirchhoffCurrents | null; steps: string[] } {
  const A = [
    [r1Ohm + r3Ohm, r3Ohm],
    [r3Ohm, r2Ohm + r3Ohm],
  ];
  const solution = cramer(A, [emf1V, emf2V]);
  if (!solution.ok || solution.result === null) {
    return { currents: null, steps: solution.steps };
  }
  const [i1, i2] = solution.result;
  return {
    currents: { i1, i2, i3: i1 + i2 },
    steps: [
      "العقدة: i₃ = i₁ + i₂ (حفظ الشحنة)",
      `الحلقة الأولى: E₁ = R₁·i₁ + R₃·i₃ ⇒ (${r1Ohm + r3Ohm})·i₁ + ${r3Ohm}·i₂ = ${emf1V}`,
      `الحلقة الثانية: E₂ = R₂·i₂ + R₃·i₃ ⇒ ${r3Ohm}·i₁ + (${r2Ohm + r3Ohm})·i₂ = ${emf2V}`,
      "نحل المعادلتين المتزامنتين بقاعدة كرامر:",
      ...solution.steps,
    ],
  };
}

// ---------------------------------------------------------------------------
// Electromagnetic induction (Faraday)
// ---------------------------------------------------------------------------

export interface FaradayResult {
  fluxWb: number;
  peakEmfV: number;
}

/** Φ = B·A·cosθ and peak EMF for a rotating coil: ε_peak = N·B·A·ω. */
export function faradayEmf(
  turnsN: number,
  fluxBTesla: number,
  areaM2: number,
  omegaRadS: number,
  angleDeg: number,
): FaradayResult {
  const thetaRad = (angleDeg * Math.PI) / 180;
  const fluxWb = fluxBTesla * areaM2 * Math.cos(thetaRad);
  return { fluxWb, peakEmfV: turnsN * fluxBTesla * areaM2 * omegaRadS };
}

// ---------------------------------------------------------------------------
// Series RLC resonance
// ---------------------------------------------------------------------------

export interface RlcResult {
  xlOhm: number;
  xcOhm: number;
  zOhm: number;
  phaseDeg: number;
  resonanceHz: number;
  qFactor: number;
}

/** XL = 2πfL, XC = 1/(2πfC), Z = √(R² + (XL−XC)²), f₀ = 1/(2π√LC), Q = (1/R)·√(L/C). */
export function rlcSeries(
  resistanceOhm: number,
  inductanceH: number,
  capacitanceF: number,
  frequencyHz: number,
): RlcResult {
  const xlOhm = 2 * Math.PI * frequencyHz * inductanceH;
  const xcOhm = 1 / (2 * Math.PI * frequencyHz * capacitanceF);
  const zOhm = Math.sqrt(resistanceOhm ** 2 + (xlOhm - xcOhm) ** 2);
  const phaseRad = Math.atan2(xlOhm - xcOhm, resistanceOhm);
  const resonanceHz = 1 / (2 * Math.PI * Math.sqrt(inductanceH * capacitanceF));
  return {
    xlOhm,
    xcOhm,
    zOhm,
    phaseDeg: (phaseRad * 180) / Math.PI,
    resonanceHz,
    qFactor: Math.sqrt(inductanceH / capacitanceF) / resistanceOhm,
  };
}

// ---------------------------------------------------------------------------
// Photoelectric effect
// ---------------------------------------------------------------------------

export interface PhotoelectricResult {
  photonJ: number;
  photonEv: number;
  keMaxJ: number;
  emitted: boolean;
  thresholdFreqHz: number;
}

export const WORK_FUNCTIONS_EV: Record<string, number> = {
  sodium: 2.28,
  potassium: 2.30,
  calcium: 2.87,
  zinc: 4.31,
  copper: 4.65,
};

const EV_TO_J = 1.602176634e-19;
const PLANCK = 6.62607015e-34;

/**
 * E_photon = h·c/λ, KE_max = E − φ (only when E ≥ φ).
 * When E < φ the electron is never emitted (KE = 0).
 */
export function photoelectric(wavelengthNm: number, metal: keyof typeof WORK_FUNCTIONS_EV | string): PhotoelectricResult {
  const lambdaM = wavelengthNm * 1e-9;
  const photonJ = (PLANCK * 299792458) / lambdaM;
  const workJ = (WORK_FUNCTIONS_EV[metal] ?? 2.28) * EV_TO_J;
  const emitted = photonJ >= workJ;
  const keMaxJ = emitted ? photonJ - workJ : 0;
  return {
    photonJ,
    photonEv: photonJ / EV_TO_J,
    keMaxJ,
    emitted,
    thresholdFreqHz: workJ / PLANCK,
  };
}

// ---------------------------------------------------------------------------
// Logic gates
// ---------------------------------------------------------------------------

export type GateName = "AND" | "OR" | "NOT" | "NAND" | "NOR" | "XOR";

/** Truth evaluation of the six Thanaweya gates for inputs A, B (NOT uses A). */
export function logicGate(gate: GateName, a: boolean, b: boolean): boolean {
  switch (gate) {
    case "AND":
      return a && b;
    case "OR":
      return a || b;
    case "NOT":
      return !a;
    case "NAND":
      return !(a && b);
    case "NOR":
      return !(a || b);
    case "XOR":
      return a !== b;
  }
}

// ---------------------------------------------------------------------------
// Math: derivative slope, definite integral, Argand plane, space vectors
// ---------------------------------------------------------------------------

export type FunctionKind = "square" | "cubic" | "sine" | "inverse";

export function evalSimFunction(kind: FunctionKind, x: number): number {
  switch (kind) {
    case "square":
      return x * x;
    case "cubic":
      return x ** 3 - 2 * x;
    case "sine":
      return Math.sin(x);
    case "inverse":
      return 1 / x;
  }
}

/** Central-difference numeric derivative f′(x₀) with a tiny h. */
export function derivativeAt(kind: FunctionKind, x0: number): number {
  const h = 1e-6;
  const before = evalSimFunction(kind, x0 - h);
  const after = evalSimFunction(kind, x0 + h);
  return (after - before) / (2 * h);
}

/** Tangent line parameters at x₀: y = f(x₀) + f′(x₀)(x − x₀). */
export function tangentLine(kind: FunctionKind, x0: number): { slope: number; intercept: number } {
  const slope = derivativeAt(kind, x0);
  return { slope, intercept: evalSimFunction(kind, x0) - slope * x0 };
}

/** Composite Simpson's rule with n even subdivisions (default 1000). */
export function definiteIntegral(kind: FunctionKind, a: number, b: number, n = 1000): number {
  const count = n % 2 === 0 ? n : n + 1;
  const h = (b - a) / count;
  let sum = evalSimFunction(kind, a) + evalSimFunction(kind, b);
  for (let i = 1; i < count; i += 1) {
    sum += evalSimFunction(kind, a + i * h) * (i % 2 === 0 ? 2 : 4);
  }
  return (h / 3) * sum;
}

export interface ArgandResult {
  modulus: number;
  argumentDeg: number;
  conjugate: [number, number];
}

/** |z| = √(a² + b²), θ = atan2(b, a), conjugate (a, −b). */
export function argand(real: number, imaginary: number): ArgandResult {
  return {
    modulus: Math.hypot(real, imaginary),
    argumentDeg: (Math.atan2(imaginary, real) * 180) / Math.PI,
    conjugate: [real, -imaginary],
  };
}

export interface SpaceVectorResult {
  magnitude: number;
  dotProduct: number;
  angleDeg: number;
}

/** |v| = √(x²+y²+z²), u·v component-wise, cosθ = (u·v)/(|u||v|). */
export function spaceVector(u: [number, number, number], v: [number, number, number]): SpaceVectorResult {
  const magnitude = Math.hypot(...u);
  const dotProduct = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const cosTheta = dotProduct / (magnitude * Math.hypot(...v) || 1);
  return {
    magnitude,
    dotProduct,
    angleDeg: (Math.acos(Math.max(-1, Math.min(1, cosTheta))) * 180) / Math.PI,
  };
}
