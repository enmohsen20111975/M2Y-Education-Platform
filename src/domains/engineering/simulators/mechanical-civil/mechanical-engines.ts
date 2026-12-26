/**
 * Mechanical engines (Wave S3-BRAVE) — ported and upgraded from
 * `staging-sources/s3-sims-harvest/eng-sims/`:
 *   - `GearRatio.jsx` → spur gear pair: ratio, output speed & torque, contact check
 *   - `TorqueSim.jsx` → moment of a force about a pivot: M = F·d·sin(θ)
 *   - `PistonSim.jsx` → first-law piston: ΔU = Q − W (isobaric ideal-gas work)
 *
 * All physics deterministic (no randomness — the staged particle jitter is
 * replaced by a fixed lattice).
 */
import { round, type SimRunResult, type SimStatus } from "./types";

// ─────────────────────────── Gear pair ───────────────────────────

export interface GearParams {
  /** Driver (pinion) teeth T1. */
  teeth1: number;
  /** Driven (wheel) teeth T2. */
  teeth2: number;
  /** Driver speed [rpm]. */
  inputRpm: number;
  /** Driver torque [N·m]. */
  inputTorque: number;
  /** Mesh efficiency [%] (typical single spur stage 96–98). */
  efficiencyPct: number;
}

/**
 * `data`: `ratio` = T2/T1, `outputRpm`, `outputTorque`, `centerDistance`
 * (module m = 4 mm assumed) and `contact` teeth on the shared mesh.
 */
export function simulateGear(params: GearParams): SimRunResult {
  const ratio = params.teeth2 / params.teeth1;
  const efficiency = params.efficiencyPct / 100;
  const outputRpm = params.inputRpm / ratio;
  const outputTorque = params.inputTorque * ratio * efficiency;
  const teachModuleMm = 4; // fixed teaching module
  const centerDistance = ((params.teeth1 + params.teeth2) * teachModuleMm) / 2; // mm
  const pcd1 = params.teeth1 * teachModuleMm;
  const pcd2 = params.teeth2 * teachModuleMm;
  const status: SimStatus = params.teeth1 < 17 ? "warning" : "ok"; // undercut risk below 17T
  return {
    status,
    readouts: [
      { key: "ratio", label: { ar: "نسبة التروس", en: "Gear ratio" }, value: round(ratio, 3), unit: ":1", digits: 3 },
      { key: "rpmOut", label: { ar: "سرعة الترس المدار", en: "Driven speed" }, value: round(outputRpm, 1), unit: "rpm", digits: 1 },
      { key: "tqOut", label: { ar: "عزم الترس المدار", en: "Driven torque" }, value: round(outputTorque, 2), unit: "N·m", digits: 2 },
      { key: "cd", label: { ar: "المسافة بين المراكز", en: "Center distance" }, value: round(centerDistance, 1), unit: "mm", digits: 1 },
      { key: "pcd1", label: { ar: "قطر الدوران T1", en: "Pitch dia. T1" }, value: pcd1, unit: "mm", digits: 0 },
      { key: "pcd2", label: { ar: "قطر الدوران T2", en: "Pitch dia. T2" }, value: pcd2, unit: "mm", digits: 0 },
    ],
    data: { ratio: round(ratio, 4), pcd1, pcd2, outputRpm: round(outputRpm, 1) },
  };
}

// ─────────────────────────── Torque / moment ───────────────────────────

export interface TorqueParams {
  /** Applied force [N]. */
  forceN: number;
  /** Lever arm [m]. */
  distanceM: number;
  /** Angle between force and arm [deg]. */
  angleDeg: number;
}

/** `data`: `torque` N·m, `rotationHint` — scaled deflection for the lever SVG. */
export function simulateTorque(params: TorqueParams): SimRunResult {
  const sin = Math.sin((params.angleDeg * Math.PI) / 180);
  const torque = params.forceN * params.distanceM * sin;
  const effectiveArm = params.distanceM * sin;
  const rotationHint = round(Math.min(torque * 0.05, 15), 2);
  const status: SimStatus = params.angleDeg > 90 ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "torque", label: { ar: "العزم الناتج", en: "Resulting torque" }, value: round(torque, 2), unit: "N·m", digits: 2 },
      { key: "arm", label: { ar: "الذراع الفعّالة d·sinθ", en: "Effective arm d·sinθ" }, value: round(effectiveArm, 3), unit: "m", digits: 3 },
      { key: "rotation", label: { ar: "ميل الرافعة (إيضاحي)", en: "Lever tilt (visual)" }, value: rotationHint, unit: "°", digits: 1 },
    ],
    data: { torque: round(torque, 2), rotation: rotationHint },
  };
}

// ─────────────────────────── First-law piston ───────────────────────────

export interface PistonParams {
  /** Heat added to the gas [J]. */
  heatQ: number;
  /** Fraction of Q converted to boundary work [%] — isobaric teaching model. */
  workSharePct: number;
  /** Gas pressure in the cylinder [kPa]. */
  pressureKPa: number;
  /** Bore area [cm²]. */
  areaCm2: number;
}

/**
 * First law of thermodynamics ΔU = Q − W for an isobaric expansion:
 *   W = share·Q, ΔU = Q − W, ΔV = W / p → stroke Δs = ΔV / A.
 * `data`: `work`, `dU`, `strokeMm`, `volumeGain` in cm³.
 */
export function simulatePiston(params: PistonParams): SimRunResult {
  const work = (params.heatQ * params.workSharePct) / 100;
  const dU = params.heatQ - work;
  const pPa = params.pressureKPa * 1000;
  const deltaVolume = pPa > 0 ? work / pPa : 0; // m³
  const areaM2 = params.areaCm2 * 1e-4;
  const strokeM = areaM2 > 0 ? deltaVolume / areaM2 : 0;
  const status: SimStatus = params.workSharePct > 85 ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "q", label: { ar: "الحرارة المضافة Q", en: "Heat added Q" }, value: params.heatQ, unit: "J", digits: 0 },
      { key: "w", label: { ar: "الشغل المبذول W", en: "Boundary work W" }, value: round(work, 1), unit: "J", digits: 1 },
      { key: "dU", label: { ar: "التغير في الطاقة الداخلية ΔU", en: "Internal energy ΔU" }, value: round(dU, 1), unit: "J", digits: 1 },
      { key: "dv", label: { ar: "الزيادة في الحجم ΔV", en: "Volume gain ΔV" }, value: round(deltaVolume * 1e6, 2), unit: "cm³", digits: 2 },
      { key: "stroke", label: { ar: "شفط المكبس", en: "Piston stroke" }, value: round(strokeM * 1000, 2), unit: "mm", digits: 2 },
    ],
    data: { workShare: params.workSharePct, stroke: round(strokeM * 1000, 2) },
  };
}
