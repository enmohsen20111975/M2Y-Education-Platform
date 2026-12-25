/**
 * Embedded electrical reference data for the pipelines domain
 * (ENG-PIPELINES-AND-ACADEMY). Self-contained replacement for the staged
 * corpus' external lib — every value below is a real IEC/NEC standard table
 * value or a documented engineering approximation (comments cite the source).
 */

// IEC 60364-5-52 Table B.52.3 (B2 — conduit in wall): copper, PVC, 30°C.
export const COPPER_AMPACITY_B2: Record<number, number> = {
  1.5: 17.5, 2.5: 24, 4: 32, 6: 41, 10: 57, 16: 76, 25: 101,
  35: 125, 50: 151, 70: 192, 95: 232, 120: 269, 150: 309,
  185: 353, 240: 415, 300: 477, 400: 560,
};

export const CABLE_SIZES = Object.keys(COPPER_AMPACITY_B2).map(Number).sort((a, b) => a - b);

/** XLPE insulation raises allowable conductor temperature 90°C vs 70°C. */
const XLPE_MULTIPLIER = 1.25;

export function lookupCableAmpacity(sizeMm2: number, insulation: "PVC" | "XLPE"): number {
  const base = COPPER_AMPACITY_B2[sizeMm2];
  if (!base) return 0;
  return insulation === "XLPE" ? Math.round(base * XLPE_MULTIPLIER * 10) / 10 : base;
}

/** Smallest standard cross-section whose B2 ampacity covers `requiredCurrent`. */
export function selectCableSize(requiredCurrent: number): number {
  return CABLE_SIZES.find((s) => COPPER_AMPACITY_B2[s] >= requiredCurrent) ?? CABLE_SIZES[CABLE_SIZES.length - 1];
}

// IEC 60364-5-52 Table B.52.14 (ambient, PVC 30°C ref) — used by lv pipeline.
export function ambientTempFactor(tempC: number): number {
  if (tempC <= 10) return 1.22;
  if (tempC <= 15) return 1.17;
  if (tempC <= 20) return 1.12;
  if (tempC <= 25) return 1.06;
  if (tempC <= 30) return 1.00;
  if (tempC <= 35) return 0.94;
  if (tempC <= 40) return 0.87;
  if (tempC <= 45) return 0.79;
  if (tempC <= 50) return 0.71;
  if (tempC <= 55) return 0.61;
  return 0.50;
}

// IEC 60364-5-52 Table B.52.17 (grouped circuits).
export function groupingFactor(n: number): number {
  if (n <= 1) return 1.00;
  if (n === 2) return 0.80;
  if (n === 3) return 0.70;
  if (n === 4) return 0.65;
  if (n === 5) return 0.60;
  if (n === 6) return 0.57;
  return 0.50;
}

// Installation-method multipliers relative to B2 (IEC 60364-5-52 Table B.52.1).
const METHOD_MULTIPLIER: Record<string, number> = { B2: 1.0, C: 1.15, E: 1.2, D1: 0.9 };
const ROUTE_METHOD: Record<string, string> = { air: "E", ducts: "B2", ground: "D1" };

export function routeMethodMultiplier(installation: string): number {
  return METHOD_MULTIPLIER[ROUTE_METHOD[installation] ?? "B2"] ?? 1.0;
}

/** Copper resistivity at 70°C (Ω·mm²/m) — IEC 60228 operating temperature. */
export const RHO_CU_70 = 0.0225;
/** Aluminum resistivity at 70°C (Ω·mm²/m) — ≈1.63 × copper. */
export const RHO_ALU_70 = 0.0368;

/**
 * Conductor impedance per kilometre. R = ρ/A scaled to Ω/km with a small
 * XLPE temperature allowance; X ≈ 0.08 Ω/km typical for PVC/XLPE LV cables.
 */
export function lookupCableImpedance(
  sizeMm2: number,
  conductor: "CU" | "ALU",
  insulation: "PVC" | "XLPE",
): { R: number; X: number } {
  const rho = conductor === "ALU" ? RHO_ALU_70 : RHO_CU_70;
  const tempAllowance = insulation === "XLPE" ? 1.02 : 1.0;
  const R = (rho * 1000 * tempAllowance) / Math.max(sizeMm2, 0.5);
  const X = 0.08;
  return { R: Math.round(R * 10000) / 10000, X };
}

/** Standard MCCB/fuse ratings (IEC 60947-2 E-series, A). */
const MCCB_RATINGS = [
  6, 10, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400,
  500, 630, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6300,
];

/** Nearest standard protective-device rating ≥ `requiredAmps`. */
export function selectMCCBSize(requiredAmps: number): number {
  return MCCB_RATINGS.find((rating) => rating >= requiredAmps) ?? MCCB_RATINGS[MCCB_RATINGS.length - 1];
}

/** NEMA code letters → typical locked-rotor kVA/HP (midpoint of the NEMA band). */
const NEMA_CODE_KVA_HP: Record<string, number> = {
  A: 1.6, B: 3.35, C: 3.78, D: 4.25, E: 4.75, F: 5.3, G: 5.95, H: 6.7,
  J: 7.55, K: 8.5, L: 9.5, M: 10.6, N: 11.85, P: 13.25, R: 15.0, S: 17.0,
  T: 19.0, U: 21.2, V: 23.0,
};

export function lookupMotorCode(code: string): { typical_kVA_HP: number } {
  return { typical_kVA_HP: NEMA_CODE_KVA_HP[code] ?? 5.95 };
}

/** Oil-immersed distribution transformer short-circuit impedance (IEC 60076-5). */
export function lookupTransformerImpedance(kVA: number): number {
  if (kVA <= 630) return 4.0;
  if (kVA <= 1250) return 5.0;
  if (kVA <= 2500) return 6.0;
  return 6.5;
}

// ─────────────────────────── Busbar data (IEC 60890 / Egyptian Code) ───

export interface BusbarMaterialData {
  /** % IACS conductivity. */
  conductivity: number;
  /** Adiabatic short-circuit k factor for the documented temperature band. */
  k_factor: number;
  /** Continuous current density (A/mm²) inside an enclosure at 85°C. */
  baseRating_A_per_mm2: number;
}

export const BUSBAR_MATERIALS: Record<string, BusbarMaterialData> = {
  copper: { conductivity: 100, k_factor: 166, baseRating_A_per_mm2: 4.0 },
  aluminum: { conductivity: 56, k_factor: 124, baseRating_A_per_mm2: 2.6 },
};

const K2_BY_INSULATION: Record<string, number> = { Bare: 1.0, PVC: 0.85, "Heat-shrink": 0.9, Epoxy: 0.88 };
const K3_BY_POSITION: Record<string, number> = { "Edge-mounted bars": 1.0, "Flat-mounted bars": 0.92, "Vertical bars": 0.95 };
const K4_BY_MEDIA: Record<string, number> = { "Open air": 1.0, "Ventilated ducting": 0.9, "Non-ventilated ducting": 0.78 };
const K5_BY_VENTILATION: Record<string, number> = { "With artificial ventilation": 1.0, "Without artificial ventilation": 0.85 };
const K6_BY_ENCLOSURE: Record<string, number> = { well: 0.95, poorly: 0.85 };
const K7_BY_PROXIMITY: Record<string, number> = { 0: 1.0, 1: 0.98, 2: 0.95, 3: 0.92, 4: 0.9 };

/**
 * Busbar derating factors K1…K8 (IEC 60890 / Egyptian Code tables). K1 uses a
 * documented enclosure-area/strip approximation; K8 derates 0.5 % per 100 m
 * above 1000 m altitude.
 */
export function lookupBusbarDerating(params: {
  k1_ea_ratio: number;
  k1_strips: number;
  k2_insulatingMaterial: string;
  k3_position: string;
  k4_installationMedia: string;
  k5_ventilationScheme: string;
  k6_crossSectionRatio: number;
  k6_enclosureType: string;
  k7_proxyBars: number;
  k8_altitude_m: number;
}): Record<"k1" | "k2" | "k3" | "k4" | "k5" | "k6" | "k7" | "k8", number> {
  const strips = Math.max(params.k1_strips, 1);
  const stripFactor = strips === 1 ? 1.0 : strips === 2 ? 0.94 : strips === 3 ? 0.9 : 0.86;
  const k1 = Math.max((1 - 0.6 * Math.min(params.k1_ea_ratio, 0.5)) * stripFactor, 0.6);
  const k2 = K2_BY_INSULATION[params.k2_insulatingMaterial] ?? 1.0;
  const k3 = K3_BY_POSITION[params.k3_position] ?? 1.0;
  const k4 = K4_BY_MEDIA[params.k4_installationMedia] ?? 1.0;
  const k5 = K5_BY_VENTILATION[params.k5_ventilationScheme] ?? 1.0;
  const k6 = (K6_BY_ENCLOSURE[params.k6_enclosureType] ?? 0.95) * (params.k6_crossSectionRatio > 0.2 ? 0.9 : 1.0);
  const k7 = K7_BY_PROXIMITY[Math.min(Math.round(params.k7_proxyBars), 4)] ?? 0.9;
  const altitude = Math.max(params.k8_altitude_m, 0);
  const k8 = altitude <= 1000 ? 1.0 : Math.max(1 - 0.005 * ((altitude - 1000) / 100), 0.8);
  return { k1, k2, k3, k4, k5, k6, k7, k8 };
}
