import { describe, expect, it } from "vitest";
import {
  cross3Rows,
  energyRows,
  findCalculusFunction,
  formatNumber,
  kinematicsRows,
  ohmRows,
  projectileRows,
  quadraticRows,
  vector2Rows,
  workPowerRows,
} from "@/app/school/[subject]/solvers/solver-format";
import {
  addVec2,
  angleBetweenVec2,
  crossVec3,
  dotVec2,
  magnitudeVec2,
  magnitudeVec3,
  solveQuadratic,
  subVec2,
} from "@/domains/school/math/solvers";
import {
  kinematicsUniformAcceleration,
  ohmsLaw,
  projectileMotion,
  powerW,
  kineticEnergyJ,
  potentialEnergyJ,
  workDone,
} from "@/domains/school/physics/solvers";

/**
 * Unit tests for the interactive-solver presentation layer (Wave W6 UI):
 * row builders compose the canonical W6 solvers — the same composition the
 * subject page renders, pinned here against textbook reference values.
 */

describe("formatNumber", () => {
  it("formats finite numbers with trimmed decimals", () => {
    expect(formatNumber(6.928203)).toBe("6.9282");
    expect(formatNumber(2)).toBe("2");
    expect(formatNumber(2.5)).toBe("2.5");
    expect(formatNumber(-0.5)).toBe("-0.5");
  });

  it("never fabricates non-finite results", () => {
    expect(formatNumber(Number.NaN)).toBe("—");
    expect(formatNumber(Number.POSITIVE_INFINITY)).toBe("—");
  });
});

describe("CALCULUS_FUNCTIONS — fixed catalog (no free-text eval in the UI)", () => {
  it("ships the school-level functions with correct point values", () => {
    const square = findCalculusFunction("square");
    expect(square?.fn(3)).toBe(9);
    const cube = findCalculusFunction("cube");
    expect(cube?.fn(-2)).toBe(-8);
    const sin = findCalculusFunction("sin");
    expect(sin?.fn(0)).toBe(0);
    const exp = findCalculusFunction("exp");
    expect(exp?.fn(0)).toBe(1);
    const reciprocal = findCalculusFunction("reciprocal");
    expect(reciprocal?.fn(2)).toBe(0.5);
    const sqrt = findCalculusFunction("sqrt");
    expect(sqrt?.fn(9)).toBe(3);
  });

  it("documents domain restrictions where the function is undefined", () => {
    expect(findCalculusFunction("reciprocal")?.domainNoteAr).toContain("x = 0");
    expect(findCalculusFunction("sqrt")?.domainNoteAr).toContain("x ≥ 0");
    expect(findCalculusFunction("square")?.domainNoteAr).toBe("");
  });
});

describe("quadraticRows — quadratic solver presentation", () => {
  it("shows real roots for Δ > 0 (x² − 5x + 6 → 3, 2)", () => {
    const rows = quadraticRows(solveQuadratic(1, -5, 6));
    expect(rows[0]).toEqual({ label: "المميز Δ", value: "1" });
    expect(rows[1].value).toBe("3");
    expect(rows[2].value).toBe("2");
  });

  it("labels the complex pair for Δ < 0 (x² + x + 1 → Δ = −3)", () => {
    const rows = quadraticRows(solveQuadratic(1, 1, 1));
    expect(rows[0].value).toBe("-3");
    expect(rows[1].value).toContain("i");
    expect(rows[2].value).toContain("i");
  });
});

describe("vector2Rows & cross3Rows — canonical vec ops composition", () => {
  it("computes magnitudes, sum, difference, dot and angle for a=(3,4), b=(1,0)", () => {
    const rows = vector2Rows({
      ax: 3,
      ay: 4,
      bx: 1,
      by: 0,
      magnitude: magnitudeVec2,
      add: addVec2,
      sub: subVec2,
      dot: dotVec2,
      angleBetween: angleBetweenVec2,
    });
    expect(rows).toEqual([
      { label: "|a|", value: "5" },
      { label: "|b|", value: "1" },
      { label: "a + b", value: "(4, 4)" },
      { label: "a − b", value: "(2, 4)" },
      { label: "a · b", value: "3" },
      { label: "الزاوية بينهما", value: expect.stringContaining("°") },
    ]);
    const angleDeg = Number(rows[5].value.replace("°", ""));
    expect(angleDeg).toBeCloseTo((angleBetweenVec2({ x: 3, y: 4 }, { x: 1, y: 0 }) * 180) / Math.PI, 4);
  });

  it("crosses â × b̂ = k for unit axes", () => {
    const rows = cross3Rows({
      a: { x: 1, y: 0, z: 0 },
      b: { x: 0, y: 1, z: 0 },
      cross: crossVec3,
      magnitude: magnitudeVec3,
    });
    expect(rows[0].value).toBe("(0, 0, 1)");
    expect(rows[1].value).toBe("1");
  });
});

describe("physics row builders — composed from canonical W6 solvers", () => {
  it("ohmRows: fills the missing variable and the power (12V, 2A → R=6Ω, P=24W)", () => {
    const rows = ohmRows(ohmsLaw({ voltage: 12, current: 2 }));
    expect(rows).toEqual([
      { label: "الجهد V", value: "12 V" },
      { label: "التيار I", value: "2 A" },
      { label: "المقاومة R", value: "6 Ω" },
      { label: "القدرة P", value: "24 W" },
    ]);
  });

  it("fills the missing variable (I=2A, R=10Ω → V=20V, P=40W) and shows every solved member", () => {
    const rows = ohmRows(ohmsLaw({ current: 2, resistance: 10 }));
    expect(rows[0].value).toBe("20 V");
    expect(rows[2].value).toBe("10 Ω");
    expect(rows[3].value).toBe("40 W");
  });

  it("kinematicsRows: v0=0, a=2, t=5 → v=10, s=25", () => {
    const rows = kinematicsRows(kinematicsUniformAcceleration({ initialVelocityMs: 0, accelerationMs2: 2, timeS: 5 }));
    expect(rows[0].value).toBe("10 m/s");
    expect(rows[1].value).toBe("25 m");
  });

  it("projectileRows: 20 m/s at 30° over g=9.81 matches the textbook example (R≈35.31 m)", () => {
    const rows = projectileRows(projectileMotion({ initialSpeedMs: 20, angleDeg: 30 }));
    expect(rows[4].value).toBe("35.3119 m");
    expect(rows[2].value).toBe("2.0387 s");
  });

  it("workPowerRows: 10N × 5m at 0° over 2s → 50J, 25W", () => {
    const workJ = workDone({ forceN: 10, displacementM: 5, angleDeg: 0 });
    const rows = workPowerRows(workJ, powerW({ workJ, timeS: 2 }));
    expect(rows).toEqual([
      { label: "الشغل W", value: "50 J" },
      { label: "القدرة P", value: "25 W" },
    ]);
  });

  it("energyRows: m=2kg, v=3m/s, h=5m → K=9J, U=98.1J", () => {
    const rows = energyRows(
      kineticEnergyJ({ massKg: 2, velocityMs: 3 }),
      potentialEnergyJ({ massKg: 2, heightM: 5 }),
    );
    expect(rows[0].value).toBe("9 J");
    expect(rows[1].value).toBe("98.1 J");
  });
});
