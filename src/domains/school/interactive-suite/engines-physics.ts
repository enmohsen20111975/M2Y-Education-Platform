/**
 * Interactive Suite — deterministic physics engines (S3-FOX Part 3).
 * Pure functions ported & cleaned from staging-sources/s3-sims-harvest
 * (Magnetism, Optics, Friction, Electric Potential, Transformer, Double Slit).
 * No state, no randomness — same inputs always give the same outputs.
 */
export const MU0 = 4 * Math.PI * 1e-7; // vacuum permeability (H/m)
export const K_COULOMB = 8.99e9; // Coulomb constant (N·m²/C²)

// ─── Magnetism ───
export interface MagnetismInput { currentA: number; distanceM: number; coilTurns: number; angleDeg: number }
export interface MagnetismOutput {
  wireFieldT: number; coilFieldT: number; forcePerMeter: number;
  fieldLines: Array<{ angleDeg: number; strength: number }>;
}
export function magnetismEngine({ currentA, distanceM, coilTurns, angleDeg }: MagnetismInput): MagnetismOutput {
  const wireFieldT = currentA > 0 && distanceM > 0 ? (MU0 * currentA) / (2 * Math.PI * distanceM) : 0;
  const coilFieldT = (MU0 * coilTurns * currentA) / Math.max(0.01, 0.1); // 10 cm coil radius
  const theta = (angleDeg * Math.PI) / 180;
  const forcePerMeter = coilFieldT * currentA * 1 * Math.sin(theta); // F = BIL sinθ (L = 1 m)
  const fieldLines = [0, 45, 90, 135, 180, 225, 270, 315].map((angle) => ({
    angleDeg: angle,
    strength: currentA / Math.max(0.02, distanceM * 2),
  }));
  return { wireFieldT, coilFieldT, forcePerMeter, fieldLines };
}

// ─── Optics (thin lens / mirror) ───
export type OpticElement = "convex-lens" | "concave-lens" | "concave-mirror" | "convex-mirror";
export interface OpticsInput { element: OpticElement; focalLengthCm: number; objectDistanceCm: number; objectHeightCm: number }
export interface OpticsOutput {
  imageDistanceCm: number | null; magnification: number; imageHeightCm: number;
  imageTypeAr: string; rays: Array<{ x1: number; y1: number; x2: number; y2: number }>;
}
export function opticsEngine({ element, focalLengthCm, objectDistanceCm, objectHeightCm }: OpticsInput): OpticsOutput {
  const diverging = element === "concave-lens" || element === "convex-mirror";
  const f = diverging ? -Math.abs(focalLengthCm) : Math.abs(focalLengthCm);
  const dObject = Math.abs(objectDistanceCm);
  const denom = dObject - f; // 1/f = 1/do + 1/di  →  di = do·f/(do − f)
  const imageDistanceCm = Math.abs(denom) < 1e-9 ? null : (dObject * f) / denom;
  const magnification = imageDistanceCm === null ? 0 : -imageDistanceCm / dObject;
  const imageHeightCm = magnification * objectHeightCm;
  const virtual = imageDistanceCm === null || imageDistanceCm < 0;
  const imageTypeAr = imageDistanceCm === null
    ? "لا تتكوّن صورة (الجسم عند البؤرة)"
    : virtual ? "صورة وهمية مستقيمة" : magnification < 0 ? "صورة حقيقية مقلوبة" : "صورة حقيقية";
  const axisY = 60, opticX = 200;
  const rayTip = (x: number) => ({ x2: x, y2: imageDistanceCm === null ? axisY - objectHeightCm * 0.5 : axisY + imageHeightCm });
  const rays = [
    { x1: opticX - dObject * 0.6, y1: axisY - objectHeightCm, ...rayTip(opticX + 160) },
    { x1: opticX - dObject * 0.6, y1: axisY - objectHeightCm, x2: opticX, y2: axisY },
    { x1: opticX, y1: axisY, ...rayTip(opticX + 160) },
  ];
  return { imageDistanceCm, magnification, imageHeightCm, imageTypeAr, rays };
}

// ─── Friction ───
export interface FrictionSurface { id: string; labelAr: string; muStatic: number; muKinetic: number }
export const FRICTION_SURFACES: FrictionSurface[] = [
  { id: "ice", labelAr: "جليد", muStatic: 0.1, muKinetic: 0.05 },
  { id: "wood", labelAr: "خشب", muStatic: 0.5, muKinetic: 0.3 },
  { id: "concrete", labelAr: "خرسانة", muStatic: 0.7, muKinetic: 0.5 },
  { id: "rubber", labelAr: "مطاط", muStatic: 1.0, muKinetic: 0.8 },
];
export const G = 9.8;
export interface FrictionInput { surfaceId: string; massKg: number; appliedForceN: number; inclineDeg: number }
export interface FrictionOutput {
  normalForceN: number; maxStaticN: number; kineticN: number; weightParallelN: number;
  netForceN: number; acceleration: number; stateAr: string;
}
export function frictionEngine({ surfaceId, massKg, appliedForceN, inclineDeg }: FrictionInput): FrictionOutput {
  const surface = FRICTION_SURFACES.find((entry) => entry.id === surfaceId) ?? FRICTION_SURFACES[1];
  const theta = (inclineDeg * Math.PI) / 180;
  const normalForceN = surface.muStatic > 0 ? Math.max(0, massKg * G * Math.cos(theta)) : 0;
  const weightParallelN = massKg * G * Math.sin(theta);
  const drivingN = appliedForceN + weightParallelN;
  const maxStaticN = surface.muStatic * normalForceN;
  const kineticN = surface.muKinetic * normalForceN;
  const moving = drivingN > maxStaticN;
  const netForceN = moving ? drivingN - kineticN : 0;
  const acceleration = massKg > 0 ? netForceN / massKg : 0;
  const stateAr = moving ? "يتحرك — احتكاك حركي" : "ساكن — الاحتكاك السكوني يوازن القوة";
  return { normalForceN, maxStaticN, kineticN, weightParallelN, netForceN, acceleration, stateAr };
}

// ─── Electric potential (point charges superposition) ───
export interface PointCharge { xCm: number; yCm: number; chargeNanoC: number }
export interface PotentialInput { charges: PointCharge[]; probeXCm: number; probeYCm: number }
export interface PotentialOutput {
  potentialV: number; fieldEx: number; fieldEy: number; fieldMag: number;
  contributions: Array<{ chargeNanoC: number; potentialV: number }>;
}
export function potentialEngine({ charges, probeXCm, probeYCm }: PotentialInput): PotentialOutput {
  let potentialV = 0, fieldEx = 0, fieldEy = 0;
  const contributions: Array<{ chargeNanoC: number; potentialV: number }> = [];
  for (const charge of charges) {
    const dx = (probeXCm - charge.xCm) / 100, dy = (probeYCm - charge.yCm) / 100;
    const r = Math.hypot(dx, dy);
    if (r < 1e-3) continue;
    const q = charge.chargeNanoC * 1e-9;
    const v = (K_COULOMB * q) / r;
    potentialV += v;
    const e = (K_COULOMB * q) / (r * r);
    fieldEx += (e * dx) / r;
    fieldEy += (e * dy) / r;
    contributions.push({ chargeNanoC: charge.chargeNanoC, potentialV: v });
  }
  return { potentialV, fieldEx, fieldEy, fieldMag: Math.hypot(fieldEx, fieldEy), contributions };
}

// ─── Transformer ───
export interface TransformerInput {
  primaryVoltageV: number; primaryTurns: number; secondaryTurns: number;
  secondaryLoadOhm: number; efficiencyPct: number;
}
export interface TransformerOutput {
  secondaryVoltageV: number; idealRatio: number; secondaryCurrentA: number;
  inputPowerW: number; outputPowerW: number; efficiencyPct: number; typeAr: string;
}
export function transformerEngine({ primaryVoltageV, primaryTurns, secondaryTurns, secondaryLoadOhm, efficiencyPct }: TransformerInput): TransformerOutput {
  const idealRatio = secondaryTurns / Math.max(1, primaryTurns);
  const secondaryVoltageV = primaryVoltageV * idealRatio;
  const secondaryCurrentA = secondaryLoadOhm > 0 ? secondaryVoltageV / secondaryLoadOhm : 0;
  const outputPowerW = secondaryVoltageV * secondaryCurrentA;
  const inputPowerW = outputPowerW / (efficiencyPct / 100);
  const typeAr = idealRatio > 1 ? "محول رافع" : idealRatio < 1 ? "محول خافض" : "نسبة 1:1";
  return { secondaryVoltageV, idealRatio, secondaryCurrentA, inputPowerW, outputPowerW, efficiencyPct, typeAr };
}

// ─── Double slit interference ───
export interface DoubleSlitInput {
  wavelengthNm: number; slitSeparationUm: number; screenDistanceCm: number;
  fringeIndex: number;
}
export interface DoubleSlitOutput {
  fringeSpacingMm: number; fringePositionMm: number; pathDifferenceM: number;
  intensityProfile: Array<{ yRatio: number; intensity: number }>;
}
export function doubleSlitEngine({ wavelengthNm, slitSeparationUm, screenDistanceCm, fringeIndex }: DoubleSlitInput): DoubleSlitOutput {
  const lambda = wavelengthNm * 1e-9;
  const d = slitSeparationUm * 1e-6;
  const L = screenDistanceCm / 100;
  const fringeSpacingMm = (lambda * L) / d * 1000; // Δy = λL/d
  const fringePositionMm = fringeIndex * fringeSpacingMm;
  const pathDifferenceM = fringeIndex * lambda;
  const intensityProfile = Array.from({ length: 61 }, (_, i) => {
    const yRatio = -1 + (2 * i) / 60;
    const phase = (2 * Math.PI * d * (yRatio * L * 0.05)) / lambda;
    const intensity = Math.pow(Math.cos(phase / 2), 2);
    return { yRatio, intensity };
  });
  return { fringeSpacingMm, fringePositionMm, pathDifferenceM, intensityProfile };
}
