/**
 * Civil & materials engines (Wave S3-BRAVE) — ported and upgraded from
 * `staging-sources/s3-sims-harvest/eng-sims/`:
 *   - `BeamDeflection.jsx`  → simply-supported beam with center point load
 *   - `StressStrain.jsx`    → piecewise ductile-steel stress–strain curve
 *   - `CompressionTest.jsx` → concrete cylinder compression to failure
 *   - `ConcreteMix.jsx`     → mix proportions + water/cement ratio (Abrams)
 *
 * All physics deterministic (SI units in, SI units out, no randomness).
 */
import { round, type SimRunResult, type SimStatus } from "./types";

// ─────────────────────────── Beam deflection ───────────────────────────

export interface BeamParams {
  /** Point load at mid-span [kN]. */
  loadKN: number;
  /** Span between simple supports [m]. */
  lengthM: number;
  /** Young's modulus [GPa] (steel ≈ 200, concrete ≈ 30). */
  modulusGPa: number;
  /** Second moment of area [cm⁴]. */
  inertiaCm4: number;
}

/**
 * `data`: `deflection` — sampled mid-span-normalised curve {x: 0..1, y mm},
 * `maxDeflection` mm. Governing law for a center point load:
 *   δ(x) = P·x·(3L² − 4x²) / (48·E·I) for 0 ≤ x ≤ L/2 (mirrored about center).
 */
export function simulateBeam(params: BeamParams): SimRunResult {
  const pN = params.loadKN * 1000;
  const L = params.lengthM;
  const E = params.modulusGPa * 1e9;
  const I = params.inertiaCm4 * 1e-8; // 1 cm⁴ = 1e-8 m⁴
  const half = 60;
  const curve: number[] = [];
  for (let i = 0; i <= half; i += 1) {
    const x = (i / half) * (L / 2);
    const y = (pN * x * (3 * L * L - 4 * x * x)) / (48 * E * I); // meters
    curve.push(round(y * 1000, 3)); // mm
  }
  const maxDeflection = round(curve[half] ?? 0, 2);
  const spanDepthRule = round((params.lengthM * 1000) / 250, 1); // L/250 serviceability hint
  const status: SimStatus = maxDeflection > spanDepthRule ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "delta", label: { ar: "الترخيم الأقصى عند المنتصف", en: "Max mid-span deflection" }, value: maxDeflection, unit: "mm", digits: 2 },
      { key: "limit", label: { ar: "حد الخدمة L/250", en: "Serviceability limit L/250" }, value: spanDepthRule, unit: "mm", digits: 1 },
      { key: "ei", label: { ar: "صلابة الانحناء EI", en: "Flexural stiffness EI" }, value: round((E * I) / 1000, 0), unit: "kN·m²", digits: 0 },
    ],
    data: { deflection: curve },
  };
}

// ─────────────────────────── Stress–strain curve ───────────────────────────

export interface StressStrainParams {
  /** Young's modulus [GPa]. */
  youngGPa: number;
  /** Yield strength [MPa]. */
  yieldMPa: number;
  /** Ultimate tensile strength [MPa]. */
  ultimateMPa: number;
}

/**
 * Piecewise ductile-steel curve, `data`: `curve` — [strain% , stress MPa] pairs
 * over regions elastic → yield plateau → strain hardening → necking → fracture.
 */
export function simulateStressStrain(params: StressStrainParams): SimRunResult {
  const E = params.youngGPa * 1000; // MPa
  const yieldStrain = params.yieldMPa / E; // dimensionless
  const eps = yieldStrain * 100; // in %
  const hardeningStrain = eps * 12;
  const ultimateStrain = eps * 22;
  const fractureStrain = eps * 26;
  const curve: number[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i += 1) curve.push(round((eps * i) / steps, 3)); // elastic
  for (let i = 1; i <= 3; i += 1) curve.push(round(eps + ((eps * 1.6 - eps) * i) / 3, 3)); // yield plateau ~σy
  for (let i = 1; i <= 6; i += 1) {
    const strain = eps * 1.6 + ((hardeningStrain - eps * 1.6) * i) / 6;
    curve.push(round(strain, 3));
  }
  for (let i = 1; i <= 5; i += 1) {
    const strain = hardeningStrain + ((ultimateStrain - hardeningStrain) * i) / 5;
    curve.push(round(strain, 3));
  }
  for (let i = 1; i <= 4; i += 1) {
    const strain = ultimateStrain + ((fractureStrain - ultimateStrain) * i) / 4;
    curve.push(round(strain, 3));
  }
  const stressAt = (strainPct: number): number => {
    if (strainPct <= eps) return round(E * (strainPct / 100), 1);
    if (strainPct <= eps * 1.6) return round(params.yieldMPa, 1);
    if (strainPct <= hardeningStrain) {
      const t = (strainPct - eps * 1.6) / (hardeningStrain - eps * 1.6);
      return round(params.yieldMPa + (params.ultimateMPa - params.yieldMPa) * t, 1);
    }
    if (strainPct <= ultimateStrain) return round(params.ultimateMPa, 1);
    return round(params.ultimateMPa - ((strainPct - ultimateStrain) / (fractureStrain - ultimateStrain)) * params.ultimateMPa * 0.15, 1);
  };
  const stress: number[] = curve.map(stressAt);
  const status: SimStatus = params.youngGPa < 100 ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "sy", label: { ar: "إجهاد الخضوع", en: "Yield strength" }, value: params.yieldMPa, unit: "MPa", digits: 0 },
      { key: "su", label: { ar: "الإجهاد الأقصى", en: "Ultimate strength" }, value: params.ultimateMPa, unit: "MPa", digits: 0 },
      { key: "ey", label: { ar: "انفعال الخضوع", en: "Yield strain" }, value: round(yieldStrain * 100, 3), unit: "%", digits: 3 },
      { key: "ef", label: { ar: "الانفعال عند الكسر", en: "Fracture strain" }, value: round(fractureStrain, 1), unit: "%", digits: 1 },
    ],
    data: { strain: curve, stress },
  };
}

// ─────────────────────────── Concrete compression test ───────────────────────────

export interface CompressionParams {
  /** Characteristic cube/cylinder strength [MPa]. */
  strengthMPa: number;
  /** Specimen diameter [mm] (standard 150). */
  diameterMm: number;
  /** Specimen height [mm] (standard 300). */
  heightMm: number;
  /** Applied load [kN]. */
  appliedKN: number;
}

/**
 * `data`: `applied` MPa stress, `capacity` MPa, `ratio` load/capacity,
 * `slenderness` h/d. Fails when applied stress ≥ capacity.
 */
export function simulateCompression(params: CompressionParams): SimRunResult {
  const areaMm2 = (Math.PI * params.diameterMm * params.diameterMm) / 4;
  const capacityKN = (params.strengthMPa * areaMm2) / 1000; // MPa·mm² / 1000 = kN
  const appliedMPa = (params.appliedKN * 1000) / areaMm2;
  const ratio = params.appliedKN / capacityKN;
  const slenderness = params.heightMm / params.diameterMm;
  const status: SimStatus = ratio >= 1 ? "failure" : ratio > 0.85 ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "load", label: { ar: "الحمل المطبق", en: "Applied load" }, value: params.appliedKN, unit: "kN", digits: 0 },
      { key: "capacity", label: { ar: "حمل الفشل (السعة)", en: "Failure capacity" }, value: round(capacityKN, 1), unit: "kN", digits: 1 },
      { key: "stress", label: { ar: "الإجهاد المطبق", en: "Applied stress" }, value: round(appliedMPa, 2), unit: "MPa", digits: 2 },
      { key: "ld", label: { ar: "النحافة h/d", en: "Slenderness h/d" }, value: round(slenderness, 2), unit: "", digits: 2 },
    ],
    data: { ratio: round(Math.min(ratio, 1.2), 3), applied: round(appliedMPa, 2), capacity: round(params.strengthMPa, 1) },
  };
}

// ─────────────────────────── Concrete mix design ───────────────────────────

export interface ConcreteMixParams {
  waterParts: number;
  cementParts: number;
  aggregateParts: number;
}

/**
 * Abrams-style strength class from the water/cement ratio (deterministic
 * mapping, calibrated on the staged reference defaults):
 *   w/c < 0.40 → ~45 MPa | < 0.50 → ~35 | < 0.60 → ~25 | else → ~15.
 */
export function simulateConcreteMix(params: ConcreteMixParams): SimRunResult {
  const total = params.waterParts + params.cementParts + params.aggregateParts;
  const wc = params.cementParts > 0 ? params.waterParts / params.cementParts : 99;
  const pct = (part: number) => round((part / Math.max(total, 1)) * 100, 1);
  const strength = wc < 0.4 ? 45 : wc < 0.5 ? 35 : wc < 0.6 ? 25 : 15;
  const status: SimStatus =
    params.cementParts <= 0 || wc > 0.65 ? "failure" : wc > 0.6 || wc < 0.35 ? "warning" : "ok";
  return {
    status,
    readouts: [
      { key: "wc", label: { ar: "نسبة الماء/الأسمنت", en: "Water-cement ratio" }, value: round(wc, 2), unit: "", digits: 2 },
      { key: "fck", label: { ar: "المقاومة التقديرية", en: "Estimated strength" }, value: strength, unit: "MPa", digits: 0 },
      { key: "water", label: { ar: "نسبة الماء", en: "Water share" }, value: pct(params.waterParts), unit: "%", digits: 1 },
      { key: "cement", label: { ar: "نسبة الأسمنت", en: "Cement share" }, value: pct(params.cementParts), unit: "%", digits: 1 },
      { key: "aggregate", label: { ar: "نسبة الركام", en: "Aggregate share" }, value: pct(params.aggregateParts), unit: "%", digits: 1 },
    ],
    data: { waterPct: pct(params.waterParts), cementPct: pct(params.cementParts), aggregatePct: pct(params.aggregateParts), strength },
  };
}

/** Grade label helper (bilingual) used by the concrete-mix panel. */
export function concreteGradeLabel(strength: number): { ar: string; en: string } {
  const grade = strength >= 45 ? "C45" : strength >= 35 ? "C35" : strength >= 25 ? "C25" : "C15";
  return { ar: `خرسانة ${grade}`, en: `Concrete ${grade}` };
}
