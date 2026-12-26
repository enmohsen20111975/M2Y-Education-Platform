/**
 * Fluid & thermal engines (Wave S3-BRAVE) — ported and upgraded from
 * `staging-sources/s3-sims-harvest/eng-sims/`:
 *   - `FluidFlow.jsx`  → continuity A₁V₁ = A₂V₂ + Reynolds regime upgrade
 *   - `AirfoilLift.jsx`→ thin-airfoil Cl ≈ 0.11·α, Cd ≈ 0.02 + 0.001·α², stall > 15°
 *   - `HeatEngine.jsx` → Carnot efficiency η = 1 − Tc/Th with work/heat split
 *
 * All physics deterministic (no randomness).
 */
import { round, type SimRunResult, type SimStatus } from "./types";

// ─────────────────────────── Continuity / pipe flow ───────────────────────────

export interface FluidFlowParams {
  /** Constant volumetric flow rate [L/s]. */
  flowLps: number;
  /** Pipe inner diameter [cm] (2–10 per staged reference). */
  diameterCm: number;
  /** Kinematic viscosity [cSt] — water ≈ 1.0 at 20 °C. */
  kinematicViscosityCSt: number;
}

/**
 * `data`: `area` cm², `velocity` m/s, `reynolds`, `regime` (0 laminar,
 * 1 transition, 2 turbulent). A₁V₁ = A₂V₂ = Q = const.
 */
export function simulateFluidFlow(params: FluidFlowParams): SimRunResult {
  const areaCm2 = (Math.PI * params.diameterCm * params.diameterCm) / 4;
  const qM3s = params.flowLps / 1000;
  const areaM2 = areaCm2 * 1e-4;
  const velocity = qM3s / areaM2; // m/s
  const reynolds = (velocity * (params.diameterCm / 100)) / (params.kinematicViscosityCSt * 1e-6);
  const regime = reynolds < 2300 ? 0 : reynolds < 4000 ? 1 : 2;
  const status: SimStatus = velocity > 3 ? "warning" : "ok"; // erosion / hammer hint
  return {
    status,
    readouts: [
      { key: "area", label: { ar: "مساحة المقطع", en: "Cross-section area" }, value: round(areaCm2, 2), unit: "cm²", digits: 2 },
      { key: "v", label: { ar: "سرعة التدفق", en: "Flow velocity" }, value: round(velocity, 2), unit: "m/s", digits: 2 },
      { key: "re", label: { ar: "رقم رينولدز", en: "Reynolds number" }, value: round(reynolds, 0), unit: "", digits: 0 },
      { key: "q", label: { ar: "معدل التدفق الثابت", en: "Constant flow rate" }, value: params.flowLps, unit: "L/s", digits: 2 },
    ],
    data: { area: round(areaCm2, 2), velocity: round(velocity, 3), regime, diameter: params.diameterCm },
  };
}

// ─────────────────────────── Airfoil lift & drag ───────────────────────────

export interface AirfoilParams {
  /** Angle of attack [deg] (−5..20 per staged reference). */
  aoaDeg: number;
  /** Free-stream speed [m/s]. */
  airspeedMs: number;
  /** Wing planform area [m²]. */
  wingAreaM2: number;
  /** Air density [kg/m³] — 1.225 at sea level. */
  densityKgM3: number;
}

/** STALL_THRESHOLD matches the staged simulator: linear region breaks at 15°. */
export const AIRFOIL_STALL_DEG = 15;
/** Lift-curve slope of the teaching thin airfoil [1/deg]. */
export const AIRFOIL_CL_SLOPE = 0.11;
/** Parasite drag constant of the teaching profile. */
export const AIRFOIL_CD0 = 0.02;
/** Induced-drag quadratic constant [1/deg²]. */
export const AIRFOIL_CDI = 0.001;

export function liftCoefficient(aoaDeg: number): number {
  if (aoaDeg > AIRFOIL_STALL_DEG) {
    // Post-stall lift collapse (teaching envelope, deterministic).
    return round(AIRFOIL_CL_SLOPE * AIRFOIL_STALL_DEG - (aoaDeg - AIRFOIL_STALL_DEG) * 0.06, 3);
  }
  return round(AIRFOIL_CL_SLOPE * aoaDeg, 3);
}

export function dragCoefficient(aoaDeg: number): number {
  const base = AIRFOIL_CD0 + AIRFOIL_CDI * aoaDeg * aoaDeg;
  if (aoaDeg > AIRFOIL_STALL_DEG) return round(base + (aoaDeg - AIRFOIL_STALL_DEG) * 0.01, 4);
  return round(base, 4);
}

/**
 * `data`: `cl`, `cd`, `liftN`, `dragN`, `stall` 0/1, `aoaDeg`.
 * L = ½ρV²S·Cl and D = ½ρV²S·Cd.
 */
export function simulateAirfoil(params: AirfoilParams): SimRunResult {
  const cl = liftCoefficient(params.aoaDeg);
  const cd = dragCoefficient(params.aoaDeg);
  const dynamicPressure = 0.5 * params.densityKgM3 * params.airspeedMs * params.airspeedMs;
  const liftN = dynamicPressure * params.wingAreaM2 * cl;
  const dragN = dynamicPressure * params.wingAreaM2 * cd;
  const ldRatio = dragN > 0 ? liftN / dragN : 0;
  const stall = params.aoaDeg > AIRFOIL_STALL_DEG ? 1 : 0;
  const status: SimStatus = stall ? "failure" : params.aoaDeg > 12 ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "cl", label: { ar: "معامل الرفع Cl", en: "Lift coefficient Cl" }, value: cl, unit: "", digits: 3 },
      { key: "cd", label: { ar: "معامل المقاومة Cd", en: "Drag coefficient Cd" }, value: cd, unit: "", digits: 4 },
      { key: "lift", label: { ar: "قوة الرفع", en: "Lift force" }, value: round(liftN, 1), unit: "N", digits: 1 },
      { key: "ld", label: { ar: "النسبة Lift/Drag", en: "L/D ratio" }, value: round(ldRatio, 1), unit: "", digits: 1 },
    ],
    data: { cl, cd, stall, aoa: params.aoaDeg },
  };
}

// ─────────────────────────── Carnot heat engine ───────────────────────────

export interface HeatEngineParams {
  /** Hot reservoir temperature [K]. */
  hotK: number;
  /** Cold reservoir temperature [K]. */
  coldK: number;
  /** Heat drawn from the hot reservoir per cycle [kJ]. */
  heatQh: number;
}

/**
 * `data`: `efficiency` %, `work` kJ, `qc` kJ (rejected). η = 1 − Tc/Th
 * (Carnot upper bound); W = η·Qh; Qc = Qh − W.
 */
export function simulateHeatEngine(params: HeatEngineParams): SimRunResult {
  const valid = params.hotK > params.coldK && params.coldK > 0;
  const efficiency = valid ? 1 - params.coldK / params.hotK : 0;
  const work = efficiency * params.heatQh;
  const qc = params.heatQh - work;
  const status: SimStatus = !valid ? "failure" : efficiency < 0.2 ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "eta", label: { ar: "الكفاءة القصوى (كارنو)", en: "Carnot max efficiency" }, value: round(efficiency * 100, 1), unit: "%", digits: 1 },
      { key: "w", label: { ar: "الشغل الصافي", en: "Net work out" }, value: round(work, 2), unit: "kJ", digits: 2 },
      { key: "qc", label: { ar: "الحرارة المرفوضة", en: "Rejected heat Qc" }, value: round(qc, 2), unit: "kJ", digits: 2 },
      { key: "qh", label: { ar: "الحرارة المسحوبة", en: "Absorbed heat Qh" }, value: params.heatQh, unit: "kJ", digits: 1 },
    ],
    data: { efficiency: round(efficiency * 100, 2), valid: valid ? 1 : 0 },
  };
}
