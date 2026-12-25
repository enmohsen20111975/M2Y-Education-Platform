import { describe, expect, it } from "vitest";
import {
  addVec2,
  addVec3,
  angleBetweenVec2,
  crossVec3,
  dotVec2,
  dotVec3,
  magnitudeVec2,
  magnitudeVec3,
  numericDerivative,
  numericIntegral,
  solveQuadratic,
  subVec2,
  subVec3,
} from "@/domains/school/math/solvers";
import {
  kinematicsUniformAcceleration,
  kineticEnergyJ,
  ohmsLaw,
  parallelResistance,
  potentialEnergyJ,
  powerW,
  projectileMotion,
  seriesResistance,
  workDone,
} from "@/domains/school/physics/solvers";

/**
 * Measured math & physics reference values (textbook-verified) — the same
 * standard the engineering calculators are held to (Constitution §11.3).
 */

describe("math solvers — measured references", () => {
  it("solves quadratics with two real roots", () => {
    const result = solveQuadratic(1, -5, 6);
    expect(result.discriminant).toBeCloseTo(1, 12);
    const [root1, root2] = result.roots.map((root) => root.re).sort((a, b) => a - b);
    expect(root1).toBeCloseTo(2, 12);
    expect(root2).toBeCloseTo(3, 12);
    expect(result.roots.every((root) => root.im === 0)).toBe(true);
  });

  it("solves 2x² + 3x − 2 = 0 to 0.5 and −2", () => {
    const roots = solveQuadratic(2, 3, -2).roots.map((root) => root.re).sort((a, b) => a - b);
    expect(roots[0]).toBeCloseTo(-2, 12);
    expect(roots[1]).toBeCloseTo(0.5, 12);
  });

  it("returns a complex conjugate pair when Δ < 0", () => {
    const result = solveQuadratic(1, 0, 1);
    expect(result.discriminant).toBeCloseTo(-4, 12);
    expect(result.roots[0].re).toBeCloseTo(0, 12);
    expect(result.roots[0].im).toBeCloseTo(1, 12);
    expect(result.roots[1].im).toBeCloseTo(-1, 12);
  });

  it("rejects a = 0 explicitly", () => {
    expect(() => solveQuadratic(0, 1, 1)).toThrow();
  });

  it("central-difference derivative: d/dx(x²)|ₓ₌₃ = 6 exactly", () => {
    expect(numericDerivative((x) => x * x, 3)).toBeCloseTo(6, 10);
  });

  it("central-difference derivative: d/dx(sin x)|ₓ₌π/3 = cos(π/3) = 0.5", () => {
    expect(numericDerivative(Math.sin, Math.PI / 3)).toBeCloseTo(0.5, 8);
  });

  it("Simpson integral: ∫₀^π sin x dx = 2", () => {
    expect(numericIntegral(Math.sin, 0, Math.PI)).toBeCloseTo(2, 6);
  });

  it("Simpson integral: ∫₀³ x² dx = 9", () => {
    expect(numericIntegral((x) => x * x, 0, 3)).toBeCloseTo(9, 8);
  });

  it("2D vectors: magnitude (3,4) = 5 and dot (2,3)·(4,1) = 11", () => {
    expect(magnitudeVec2({ x: 3, y: 4 })).toBeCloseTo(5, 12);
    expect(dotVec2({ x: 2, y: 3 }, { x: 4, y: 1 })).toBeCloseTo(11, 12);
    expect(addVec2({ x: 1, y: 2 }, { x: 3, y: 4 })).toEqual({ x: 4, y: 6 });
    expect(subVec2({ x: 3, y: 4 }, { x: 1, y: 2 })).toEqual({ x: 2, y: 2 });
    expect(angleBetweenVec2({ x: 1, y: 0 }, { x: 0, y: 1 })).toBeCloseTo(Math.PI / 2, 12);
  });

  it("3D vectors: cross of unit axes and magnitude (1,2,2) = 3", () => {
    const cross = crossVec3({ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 });
    expect(cross).toEqual({ x: 0, y: 0, z: 1 });
    expect(dotVec3({ x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 })).toBe(0);
    expect(magnitudeVec3({ x: 1, y: 2, z: 2 })).toBeCloseTo(3, 12);
    expect(addVec3({ x: 1, y: 1, z: 1 }, { x: 2, y: 2, z: 2 })).toEqual({ x: 3, y: 3, z: 3 });
    expect(subVec3({ x: 2, y: 2, z: 2 }, { x: 1, y: 1, z: 1 })).toEqual({ x: 1, y: 1, z: 1 });
  });
});

describe("physics solvers — measured references", () => {
  it("Ohm: V=12, R=4 → I=3, P=36", () => {
    const result = ohmsLaw({ voltage: 12, resistance: 4 });
    expect(result.current).toBeCloseTo(3, 12);
    expect(result.power).toBeCloseTo(36, 12);
  });

  it("Ohm: I=2, R=10 → V=20, P=40", () => {
    const result = ohmsLaw({ current: 2, resistance: 10 });
    expect(result.voltage).toBeCloseTo(20, 12);
    expect(result.power).toBeCloseTo(40, 12);
  });

  it("Ohm rejects when not exactly two values are provided", () => {
    expect(() => ohmsLaw({ voltage: 12 })).toThrow();
    expect(() => ohmsLaw({ voltage: 12, current: 3, resistance: 4 })).toThrow();
  });

  it("series and parallel resistances (measured textbook values)", () => {
    expect(seriesResistance([2, 3, 7])).toBeCloseTo(12, 12);
    expect(parallelResistance([2, 4, 8])).toBeCloseTo(8 / 7, 12);
    expect(parallelResistance([6, 3])).toBeCloseTo(2, 12);
    expect(() => parallelResistance([])).toThrow();
    expect(() => parallelResistance([0, 4])).toThrow();
  });

  it("kinematics: from rest, a=2 m/s², t=5 s → v=10, s=25", () => {
    const result = kinematicsUniformAcceleration({ initialVelocityMs: 0, accelerationMs2: 2, timeS: 5 });
    expect(result.finalVelocityMs).toBeCloseTo(10, 12);
    expect(result.displacementM).toBeCloseTo(25, 12);
  });

  it("free fall: 2 s → v = 19.62 m/s, s = 19.62 m", () => {
    const result = kinematicsUniformAcceleration({
      initialVelocityMs: 0,
      accelerationMs2: 9.81,
      timeS: 2,
    });
    expect(result.finalVelocityMs).toBeCloseTo(19.62, 9);
    expect(result.displacementM).toBeCloseTo(19.62, 9);
  });

  it("projectile: v₀=20 m/s, θ=30°, g=9.81 → measured trajectory values", () => {
    const result = projectileMotion({ initialSpeedMs: 20, angleDeg: 30 });
    expect(result.horizontalVelocityMs).toBeCloseTo(17.320508, 4);
    expect(result.initialVerticalVelocityMs).toBeCloseTo(10, 9);
    expect(result.timeOfFlightS).toBeCloseTo(2.038736, 4);
    expect(result.maxHeightM).toBeCloseTo(5.09684, 4);
    expect(result.rangeM).toBeCloseTo(35.311943, 3);
  });

  it("projectile rejects angles outside (0°, 90°)", () => {
    expect(() => projectileMotion({ initialSpeedMs: 20, angleDeg: 90 })).toThrow();
    expect(() => projectileMotion({ initialSpeedMs: 20, angleDeg: 0 })).toThrow();
  });

  it("work: F=100 N over 5 m at 0°/60°/90° → 500 / 250 / 0 J", () => {
    expect(workDone({ forceN: 100, displacementM: 5, angleDeg: 0 })).toBeCloseTo(500, 12);
    expect(workDone({ forceN: 100, displacementM: 5, angleDeg: 60 })).toBeCloseTo(250, 9);
    expect(workDone({ forceN: 100, displacementM: 5, angleDeg: 90 })).toBeCloseTo(0, 8);
  });

  it("energy & power: K=½mv², U=mgh, P=W/t (measured textbook values)", () => {
    expect(kineticEnergyJ({ massKg: 2, velocityMs: 3 })).toBeCloseTo(9, 12);
    expect(potentialEnergyJ({ massKg: 10, heightM: 5 })).toBeCloseTo(490.5, 9);
    expect(powerW({ workJ: 6000, timeS: 12 })).toBeCloseTo(500, 12);
    expect(() => powerW({ workJ: 100, timeS: 0 })).toThrow();
  });
});
