/**
 * Pure TypeScript physics helpers for interactive school practice (Wave W6).
 * Deterministic, dependency-free. Gravity defaults to 9.81 m/s² and every
 * function validates inputs explicitly — no silent NaN results.
 */

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new Error(`${label} يجب أن يكون رقماً محدوداً.`);
  }
}

function assertPositive(value: number, label: string): void {
  assertFinite(value, label);
  if (value <= 0) {
    throw new Error(`${label} يجب أن يكون أكبر من صفر.`);
  }
}

export const STANDARD_GRAVITY = 9.81;

// ── Ohm's law & resistor networks ──

export interface OhmInput {
  voltage?: number;
  current?: number;
  resistance?: number;
}

export interface OhmResult {
  voltage: number | null;
  current: number | null;
  resistance: number | null;
  power: number | null;
}

/** Solves V = I·R (and P = V·I) when exactly one of V/I/R is omitted. */
export function ohmsLaw(input: OhmInput): OhmResult {
  const provided = [input.voltage, input.current, input.resistance].filter(
    (value) => value !== undefined,
  );
  if (provided.length !== 2) {
    throw new Error("يجب توفير قيمتين معلومتين فقط من (الجهد، التيار، المقاومة).");
  }
  let voltage = input.voltage ?? null;
  let current = input.current ?? null;
  let resistance = input.resistance ?? null;

  if (voltage === null) {
    assertPositive(current ?? NaN, "التيار");
    assertPositive(resistance ?? NaN, "المقاومة");
    voltage = (current as number) * (resistance as number);
  } else if (current === null) {
    assertPositive(voltage, "الجهد");
    assertPositive(resistance ?? NaN, "المقاومة");
    current = voltage / (resistance as number);
  } else {
    assertPositive(current, "التيار");
    assertPositive(voltage, "الجهد");
    resistance = voltage / current;
  }

  const power = (voltage as number) * (current as number);
  return { voltage, current, resistance, power };
}

/** Series resistance: R = ΣRᵢ (all values must be > 0). */
export function seriesResistance(resistances: number[]): number {
  if (resistances.length === 0) {
    throw new Error("قائمة المقاومات لا يمكن أن تكون فارغة.");
  }
  return resistances.reduce((sum, value) => {
    assertPositive(value, "المقاومة");
    return sum + value;
  }, 0);
}

/** Parallel resistance: 1/R = Σ(1/Rᵢ) (all values must be > 0). */
export function parallelResistance(resistances: number[]): number {
  if (resistances.length === 0) {
    throw new Error("قائمة المقاومات لا يمكن أن تكون فارغة.");
  }
  const inverseSum = resistances.reduce((sum, value) => {
    assertPositive(value, "المقاومة");
    return sum + 1 / value;
  }, 0);
  return 1 / inverseSum;
}

// ── Kinematics & projectile motion ──

export interface KinematicsResult {
  finalVelocityMs: number;
  displacementM: number;
}

/** v = v₀ + a·t and s = v₀·t + ½·a·t² (uniform acceleration). */
export function kinematicsUniformAcceleration(input: {
  initialVelocityMs: number;
  accelerationMs2: number;
  timeS: number;
}): KinematicsResult {
  assertFinite(input.initialVelocityMs, "السرعة الابتدائية");
  assertFinite(input.accelerationMs2, "التسارع");
  assertPositive(input.timeS, "الزمن");
  const finalVelocityMs = input.initialVelocityMs + input.accelerationMs2 * input.timeS;
  const displacementM =
    input.initialVelocityMs * input.timeS + 0.5 * input.accelerationMs2 * input.timeS ** 2;
  return { finalVelocityMs, displacementM };
}

export interface ProjectileResult {
  horizontalVelocityMs: number;
  initialVerticalVelocityMs: number;
  timeOfFlightS: number;
  maxHeightM: number;
  rangeM: number;
}

/** Projectile launched from ground level over flat ground. */
export function projectileMotion(input: {
  initialSpeedMs: number;
  angleDeg: number;
  gravityMs2?: number;
}): ProjectileResult {
  assertPositive(input.initialSpeedMs, "السرعة الابتدائية");
  const angle = input.angleDeg;
  assertFinite(angle, "زاوية الإطلاق");
  if (angle <= 0 || angle >= 90) {
    throw new Error("زاوية الإطلاق يجب أن تكون بين 0 و 90 درجة.");
  }
  const g = input.gravityMs2 ?? STANDARD_GRAVITY;
  assertPositive(g, "الجاذبية");

  const radians = (angle * Math.PI) / 180;
  const horizontalVelocityMs = input.initialSpeedMs * Math.cos(radians);
  const initialVerticalVelocityMs = input.initialSpeedMs * Math.sin(radians);
  const timeOfFlightS = (2 * initialVerticalVelocityMs) / g;
  const maxHeightM = initialVerticalVelocityMs ** 2 / (2 * g);
  const rangeM = horizontalVelocityMs * timeOfFlightS;
  return { horizontalVelocityMs, initialVerticalVelocityMs, timeOfFlightS, maxHeightM, rangeM };
}

// ── Work, energy & power ──

/** Work done by a constant force: W = F·d·cosθ (θ in degrees, default 0). */
export function workDone(input: { forceN: number; displacementM: number; angleDeg?: number }): number {
  assertFinite(input.forceN, "القوة");
  assertFinite(input.displacementM, "الإزاحة");
  const angle = input.angleDeg ?? 0;
  assertFinite(angle, "الزاوية");
  const radians = (angle * Math.PI) / 180;
  return input.forceN * input.displacementM * Math.cos(radians);
}

/** Kinetic energy: K = ½·m·v². */
export function kineticEnergyJ(input: { massKg: number; velocityMs: number }): number {
  assertPositive(input.massKg, "الكتلة");
  assertFinite(input.velocityMs, "السرعة");
  return 0.5 * input.massKg * input.velocityMs ** 2;
}

/** Gravitational potential energy: U = m·g·h. */
export function potentialEnergyJ(input: {
  massKg: number;
  heightM: number;
  gravityMs2?: number;
}): number {
  assertPositive(input.massKg, "الكتلة");
  assertFinite(input.heightM, "الارتفاع");
  const g = input.gravityMs2 ?? STANDARD_GRAVITY;
  assertPositive(g, "الجاذبية");
  return input.massKg * g * input.heightM;
}

/** Power from work and time: P = W/t (time must be positive). */
export function powerW(input: { workJ: number; timeS: number }): number {
  assertFinite(input.workJ, "الشغل");
  assertPositive(input.timeS, "الزمن");
  return input.workJ / input.timeS;
}
