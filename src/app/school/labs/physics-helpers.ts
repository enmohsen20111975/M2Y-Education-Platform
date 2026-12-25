/**
 * Pure physics helpers for the Interactive Motion & Projectile Lab (Wave C2).
 * Single canonical numeric source shared by the UI and the accuracy tests
 * (tests/school/content-and-labs.test.ts). Zero dependencies — Constitution
 * §4 and §5. Ideal projectile (no air resistance), flat ground, y measured
 * upward from the launch point.
 */

export interface ProjectileInput {
  /** Initial speed magnitude (m/s) — must be > 0. */
  v0: number;
  /** Launch angle above the horizontal in degrees (0..90). */
  angleDeg: number;
  /** Gravitational acceleration (m/s²) — must be > 0. */
  g: number;
  /** Mass of the projectile (kg) — must be > 0 (affects energies only). */
  mass: number;
}

export interface TrajectoryPoint {
  t: number;
  x: number;
  y: number;
  /** Speed magnitude |v(t)| (m/s). */
  v: number;
  /** Vertical velocity component v_y(t) (m/s, signed). */
  vy: number;
  /** Kinetic energy ½·m·v² (J). */
  ke: number;
  /** Potential energy m·g·y (J). */
  pe: number;
}

export interface ProjectileResult {
  /** Horizontal velocity component (constant, m/s). */
  vx: number;
  /** Initial vertical velocity component (m/s). */
  vy0: number;
  /** Total flight time until impact (s). */
  flightTime: number;
  /** Maximum height above launch (m). */
  maxHeight: number;
  /** Horizontal range (m). */
  range: number;
  /** Total mechanical energy ½·m·v₀² (J) — conserved along the flight. */
  totalEnergy: number;
  /** Uniformly sampled trajectory from t = 0 to t = flightTime inclusive. */
  points: TrajectoryPoint[];
}

export function validateProjectileInput(input: ProjectileInput): void {
  if (!Number.isFinite(input.v0) || input.v0 <= 0) {
    throw new Error("motion-lab: v0 must be a finite number > 0");
  }
  if (!Number.isFinite(input.g) || input.g <= 0) {
    throw new Error("motion-lab: g must be a finite number > 0");
  }
  if (!Number.isFinite(input.mass) || input.mass <= 0) {
    throw new Error("motion-lab: mass must be a finite number > 0");
  }
  if (!Number.isFinite(input.angleDeg) || input.angleDeg < 0 || input.angleDeg > 90) {
    throw new Error("motion-lab: angleDeg must be within [0, 90]");
  }
}

export function kineticEnergy(mass: number, speed: number): number {
  return 0.5 * mass * speed * speed;
}

export function potentialEnergy(mass: number, height: number, g: number): number {
  return mass * g * height;
}

/**
 * Computes the full ideal-projectile solution with `samples + 1` points
 * uniformly spread over [0, T]. Throws loudly on invalid input (Constitution
 * §11 — no silent fallbacks).
 */
export function projectileResult(input: ProjectileInput, samples = 200): ProjectileResult {
  validateProjectileInput(input);
  const theta = (input.angleDeg * Math.PI) / 180;
  const vx = input.v0 * Math.cos(theta);
  const vy0 = input.v0 * Math.sin(theta);
  const flightTime = (2 * vy0) / input.g;
  const maxHeight = (vy0 * vy0) / (2 * input.g);
  const range = flightTime * vx;
  const totalEnergy = kineticEnergy(input.mass, input.v0);

  const count = Math.max(2, Math.floor(samples) + 1);
  const points: TrajectoryPoint[] = [];
  for (let index = 0; index < count; index += 1) {
    const t = (flightTime * index) / (count - 1);
    const x = vx * t;
    const y = vy0 * t - 0.5 * input.g * t * t;
    const vy = vy0 - input.g * t;
    const v = Math.hypot(vx, vy);
    points.push({
      t,
      x,
      y,
      v,
      vy,
      ke: kineticEnergy(input.mass, v),
      pe: potentialEnergy(input.mass, Math.max(0, y), input.g),
    });
  }

  return { vx, vy0, flightTime, maxHeight, range, totalEnergy, points };
}

/** Linear interpolation of a trajectory state at time t (clamped to [0, T]). */
export function trajectoryAt(result: ProjectileResult, t: number): TrajectoryPoint {
  const { points, flightTime } = result;
  const clamped = Math.min(Math.max(t, 0), flightTime);
  if (points.length === 0) {
    throw new Error("motion-lab: empty trajectory points");
  }
  // Uniform grid → direct index interpolation.
  const position = (clamped / flightTime) * (points.length - 1);
  const index = Math.min(Math.floor(position), points.length - 2);
  const ratio = position - index;
  const left = points[index];
  const right = points[index + 1];
  const mix = (a: number, b: number) => a + (b - a) * ratio;
  return {
    t: clamped,
    x: mix(left.x, right.x),
    y: mix(left.y, right.y),
    v: mix(left.v, right.v),
    vy: mix(left.vy, right.vy),
    ke: mix(left.ke, right.ke),
    pe: mix(left.pe, right.pe),
  };
}

/* ────────────────────────────────────────────────────────────────────────
 * Wave TURBO-OSS additions: pure analytical helpers shared by the
 * matter-js motion lab UI, its comparison readouts and the accuracy tests.
 * Matter mapping: bodies move in pixels; one meter = `pxPerM` pixels, and
 * matter velocities are px/step with a 60 Hz step (1000/60 ms).
 * ──────────────────────────────────────────────────────────────────────── */

/** Matter fixed step used by the lab loop (ms). */
export const MATTER_STEP_MS = 1000 / 60;

/** Converts m/s to a matter velocity (px/step) for a given px-per-meter scale. */
export function mpsToMatterVelocity(mps: number, pxPerM: number): number {
  if (!Number.isFinite(pxPerM) || pxPerM <= 0) {
    throw new Error("motion-lab: pxPerM must be a finite number > 0");
  }
  return (mps * pxPerM) / (1000 / MATTER_STEP_MS);
}

/** Converts a matter velocity (px/step) back to m/s. */
export function matterVelocityToMps(matterVelocity: number, pxPerM: number): number {
  if (!Number.isFinite(pxPerM) || pxPerM <= 0) {
    throw new Error("motion-lab: pxPerM must be a finite number > 0");
  }
  return (matterVelocity * (1000 / MATTER_STEP_MS)) / pxPerM;
}

/**
 * Engine gravity value for a target g (m/s²): matter accelerates bodies by
 * `gravity.y * gravity.scale(0.001)` px/ms² = `gravity.y * 1000` px/s².
 */
export function gravityEngineValue(g: number, pxPerM: number): number {
  if (!Number.isFinite(g) || g <= 0) {
    throw new Error("motion-lab: g must be a finite number > 0");
  }
  return (g * pxPerM) / 1000;
}

/** Analytical ideal-projectile solution (range, max height, flight time). */
export function projectileAnalytical(
  v0: number,
  angleDeg: number,
  g: number,
): { range: number; maxHeight: number; flightTime: number } {
  validateProjectileInput({ v0, angleDeg, g, mass: 1 });
  const theta = (angleDeg * Math.PI) / 180;
  const vy0 = v0 * Math.sin(theta);
  const flightTime = (2 * vy0) / g;
  return {
    range: flightTime * v0 * Math.cos(theta),
    maxHeight: (vy0 * vy0) / (2 * g),
    flightTime,
  };
}

/**
 * Acceleration down an inclined plane with friction: g·(sinθ − μ·cosθ),
 * clamped at zero when static friction holds the body (μ ≥ tanθ).
 */
export function inclineAcceleration(g: number, angleDeg: number, mu: number): number {
  if (!Number.isFinite(g) || g <= 0) {
    throw new Error("motion-lab: g must be a finite number > 0");
  }
  if (!Number.isFinite(mu) || mu < 0) {
    throw new Error("motion-lab: mu must be a finite number ≥ 0");
  }
  if (!Number.isFinite(angleDeg) || angleDeg < 0 || angleDeg > 90) {
    throw new Error("motion-lab: incline angleDeg must be within [0, 90]");
  }
  const theta = (angleDeg * Math.PI) / 180;
  const alongSlope = g * (Math.sin(theta) - mu * Math.cos(theta));
  return Math.max(0, alongSlope);
}

/** Linear momentum vector of a point mass (kg·m/s). */
export function vectorMomentum(
  mass: number,
  vx: number,
  vy: number,
): { px: number; py: number; magnitude: number } {
  if (!Number.isFinite(mass) || mass <= 0) {
    throw new Error("motion-lab: mass must be a finite number > 0");
  }
  const px = mass * vx;
  const py = mass * vy;
  return { px, py, magnitude: Math.hypot(px, py) };
}

/** Total kinetic energy of a two-body system from SI velocities (J). */
export function pairKineticEnergy(
  massA: number,
  vAx: number,
  vAy: number,
  massB: number,
  vBx: number,
  vBy: number,
): number {
  return (
    kineticEnergy(massA, Math.hypot(vAx, vAy)) + kineticEnergy(massB, Math.hypot(vBx, vBy))
  );
}
