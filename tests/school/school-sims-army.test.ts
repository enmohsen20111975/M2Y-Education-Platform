import { describe, expect, it } from "vitest";
import {
  cramer,
  determinant,
  determinant2,
  determinant3,
  inverse,
  multiply,
  num,
  transpose,
  type Matrix,
} from "@/domains/school/math/matrix-solver";
import {
  argand,
  computeById,
  definiteIntegral,
  derivativeAt,
  faradayEmf,
  filterSimulations,
  findSimulation,
  INFOGRAPHICS,
  infographicsForSim,
  kirchhoffTwoLoop,
  listSimulations,
  logicGate,
  ohmLaw,
  photoelectric,
  resistorNetwork,
  rlcSeries,
  SIMULATIONS,
  spaceVector,
  tangentLine,
  WORK_FUNCTIONS_EV,
  type GateName,
} from "@/domains/school/simulations";

/**
 * Wave SCHOOL-SIMS-ARMY verification: matrix determinant/inverse/Cramer (with
 * the singular edge case), and the simulation calculation helpers
 * (Ohm/RLC/Photoelectric/Logic Gates/Argand) plus registry & infographic
 * integrity.
 */

function identity(n: number): Matrix {
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
}

describe("matrix solver: determinants with Arabic steps", () => {
  it("computes the 2×2 determinant with the ad − bc formula spelled out", () => {
    const result = determinant2([
      [3, 8],
      [4, 6],
    ]);
    expect(result.ok).toBe(true);
    expect(result.result).toBe(-14);
    expect(result.steps.join(" ")).toContain("ad − bc");
    expect(result.steps.join(" ")).toContain("= -14");
  });

  it("computes the 3×3 determinant by cofactor expansion along row 1", () => {
    const result = determinant3([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 10],
    ]);
    expect(result.ok).toBe(true);
    expect(result.result).toBe(-3);
    expect(result.steps.join(" ")).toContain("M₁₁");
    expect(determinant(identity(3)).result).toBe(1);
  });

  it("detects singular 3×3 matrices with det = 0", () => {
    const result = determinant([
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    expect(result.result).toBe(0);
  });

  it("rejects non-square and unsupported sizes loudly", () => {
    expect(determinant([[1, 2, 3]]).ok).toBe(false);
    expect(determinant(Array.from({ length: 4 }, (_, i) => Array.from({ length: 4 }, (_, j) => (i === j ? 1 : 0)))).ok).toBe(false);
  });

  it("formats numbers cleanly", () => {
    expect(num(-14)).toBe("-14");
    expect(num(2.5)).toBe("2.5");
    expect(num(0.0000000001)).toBe("0");
    expect(num(Number.NaN)).toBe("—");
  });
});

describe("matrix solver: inverses", () => {
  it("inverts a 2×2 matrix and A × A⁻¹ = I", () => {
    const A = [
      [4, 7],
      [2, 6],
    ];
    const result = inverse(A);
    expect(result.ok).toBe(true);
    const product = multiply(A, result.result as Matrix);
    expect(product.result).toBeDefined();
    for (let i = 0; i < 2; i += 1) {
      for (let j = 0; j < 2; j += 1) {
        expect((product.result as Matrix)[i][j]).toBeCloseTo(i === j ? 1 : 0, 9);
      }
    }
  });

  it("inverts a 3×3 matrix via the adjugate and verifies A × A⁻¹ = I", () => {
    const A = [
      [2, 0, 1],
      [1, 3, 2],
      [1, 1, 2],
    ];
    const result = inverse(A);
    expect(result.ok).toBe(true);
    expect(result.steps.join(" ")).toContain("adj");
    const product = multiply(A, result.result as Matrix);
    for (let i = 0; i < 3; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        expect((product.result as Matrix)[i][j]).toBeCloseTo(i === j ? 1 : 0, 9);
      }
    }
  });

  it("gracefully rejects singular matrices (det = 0) with an Arabic explanation", () => {
    const result = inverse([
      [1, 2],
      [2, 4],
    ]);
    expect(result.ok).toBe(false);
    expect(result.result).toBeNull();
    expect(result.steps.join(" ")).toContain("شاذة");
    expect(result.steps.join(" ")).toContain("قابلة للعكس");
  });
});

describe("matrix solver: multiply, transpose & Cramer's rule", () => {
  it("multiplies matrices exactly", () => {
    const result = multiply(
      [
        [1, 2],
        [3, 4],
      ],
      [
        [5, 6],
        [7, 8],
      ],
    );
    expect(result.result).toEqual([
      [19, 22],
      [43, 50],
    ]);
    expect(multiply([[1]], [[1, 2]]).result).toEqual([[1, 2]]);
    expect(multiply(
      [[1, 2, 3]],
      [[1], [2], [3]],
    ).result).toEqual([[14]]);
    expect(multiply([[1]], [[1, 2], [3, 4]]).ok).toBe(false);
  });

  it("transposes rows into columns", () => {
    expect(transpose([[1, 2, 3], [4, 5, 6]]).result).toEqual([[1, 4], [2, 5], [3, 6]]);
    expect(transpose([[1]]).result).toEqual([[1]]);
  });

  it("solves a 2×2 system by Cramer with Δ, Δx, Δy steps", () => {
    const result = cramer([[1, 1], [2, -1]], [5, 1]);
    expect(result.ok).toBe(true);
    expect(result.result).toEqual([2, 3]);
    const joined = result.steps.join(" ");
    expect(joined).toContain("Δx");
    expect(joined).toContain("x = Δx / Δ");
  });

  it("solves a 3×3 system and verifies every original equation", () => {
    const A = [
      [2, 1, 1],
      [1, 3, 2],
      [1, 0, 0],
    ];
    const b = [4, 5, 6];
    const result = cramer(A, b);
    expect(result.ok).toBe(true);
    const solution = result.result as number[];
    for (let row = 0; row < 3; row += 1) {
      const lhs = A[row].reduce((sum, coefficient, index) => sum + coefficient * solution[index], 0);
      expect(lhs).toBeCloseTo(b[row], 9);
    }
  });

  it("reports singular systems (Δ = 0) as «لا يوجد حل وحيد» without throwing", () => {
    const result = cramer([[1, 2], [2, 4]], [1, 2]);
    expect(result.ok).toBe(false);
    expect(result.result).toBeNull();
    expect(result.steps.join(" ")).toContain("لا يملك حلًا وحيدًا");
  });
});

describe("simulation helpers: electricity & magnetism", () => {
  it("computes Ohm's law current and power", () => {
    expect(ohmLaw(12, 4)).toEqual({ currentA: 3, powerW: 36 });
    expect(ohmLaw(220, 44).currentA).toBeCloseTo(5, 9);
  });

  it("combines resistors in series and parallel", () => {
    expect(resistorNetwork("series", [10, 20], 30).totalOhm).toBe(30);
    expect(resistorNetwork("parallel", [10, 20], 12).totalOhm).toBeCloseTo(200 / 30, 9);
    expect(resistorNetwork("parallel", [10, 20], 12).currentA).toBeCloseTo(12 / (200 / 30), 9);
  });

  it("solves the Kirchhoff two-loop mesh with self-consistent currents", () => {
    const { currents, steps } = kirchhoffTwoLoop(10, 6, 4, 6, 2);
    expect(currents).not.toBeNull();
    const { i1, i2, i3 } = currents as { i1: number; i2: number; i3: number };
    // Node law: i3 = i1 + i2
    expect(i3).toBeCloseTo(i1 + i2, 9);
    // Loop 1: E1 = R1·i1 + R3·i3
    expect(4 * i1 + 2 * i3).toBeCloseTo(10, 9);
    // Loop 2: E2 = R2·i2 + R3·i3
    expect(6 * i2 + 2 * i3).toBeCloseTo(6, 9);
    expect(steps.join(" ")).toContain("كرامر");
  });

  it("computes Faraday flux and peak EMF", () => {
    const result = faradayEmf(100, 0.5, 0.2, 50, 0);
    expect(result.fluxWb).toBeCloseTo(0.1, 9);
    expect(result.peakEmfV).toBeCloseTo(500, 9);
    // At 90° the flux through the plane is zero but the peak EMF is unchanged.
    expect(faradayEmf(100, 0.5, 0.2, 50, 90).fluxWb).toBeCloseTo(0, 9);
    expect(faradayEmf(100, 0.5, 0.2, 50, 90).peakEmfV).toBeCloseTo(500, 9);
  });

  it("computes RLC reactances, impedance, resonance and quality factor", () => {
    const rlc = rlcSeries(10, 0.1, 10e-6, 100);
    expect(rlc.xlOhm).toBeCloseTo(2 * Math.PI * 100 * 0.1, 6);
    expect(rlc.xcOhm).toBeCloseTo(1 / (2 * Math.PI * 100 * 10e-6), 6);
    expect(rlc.resonanceHz).toBeCloseTo(1 / (2 * Math.PI * Math.sqrt(0.1 * 10e-6)), 6);
    // At resonance the impedance collapses to R and the phase vanishes.
    const resonant = rlcSeries(10, 0.1, 10e-6, rlc.resonanceHz);
    expect(resonant.zOhm).toBeCloseTo(10, 6);
    expect(resonant.phaseDeg).toBeCloseTo(0, 6);
    expect(rlc.qFactor).toBeCloseTo(Math.sqrt(0.1 / 10e-6) / 10, 6);
  });
});

describe("simulation helpers: modern physics & digital logic", () => {
  it("evaluates the photoelectric effect across the threshold", () => {
    const sodium400 = photoelectric(400, "sodium");
    expect(sodium400.photonEv).toBeCloseTo((6.62607015e-34 * 299792458) / (400e-9) / 1.602176634e-19, 6);
    expect(sodium400.emitted).toBe(true);
    expect(sodium400.keMaxJ).toBeCloseTo(sodium400.photonJ - WORK_FUNCTIONS_EV.sodium * 1.602176634e-19, 18);
    // Copper's work function is above the 400nm photon energy: no emission.
    const copper400 = photoelectric(400, "copper");
    expect(copper400.emitted).toBe(false);
    expect(copper400.keMaxJ).toBe(0);
    expect(copper400.thresholdFreqHz).toBeCloseTo(
      (WORK_FUNCTIONS_EV.copper * 1.602176634e-19) / 6.62607015e-34,
      0,
    );
  });

  it("evaluates all six logic gates over the full truth table", () => {
    const table: Array<[boolean, boolean, boolean]> = [
      [false, false, false],
      [false, true, true],
      [true, false, true],
      [true, true, true],
    ];
    const expectGate = (gate: GateName, expected: [boolean, boolean, boolean, boolean]) => {
      const combos: Array<[boolean, boolean]> = [[false, false], [false, true], [true, false], [true, true]];
      combos.forEach(([a, b], index) => expect(logicGate(gate, a, b)).toBe(expected[index]));
    };
    expectGate("AND", [false, false, false, true]);
    expectGate("OR", [false, true, true, true]);
    expectGate("NOT", [true, true, false, false]);
    expectGate("NAND", [true, true, true, false]);
    expectGate("NOR", [true, false, false, false]);
    expectGate("XOR", [false, true, true, false]);
    // The OR column of the table above mirrors row index → value sanity.
    expect(table[2][2]).toBe(true);
  });
});

describe("simulation helpers: math chapters", () => {
  it("computes numeric derivatives matching analytic values", () => {
    expect(derivativeAt("square", 3)).toBeCloseTo(6, 5);
    expect(derivativeAt("cubic", 0)).toBeCloseTo(-2, 5);
    expect(derivativeAt("sine", 0)).toBeCloseTo(1, 5);
    expect(derivativeAt("inverse", 1)).toBeCloseTo(-1, 5);
    // Tangent line passes through (x0, f(x0)).
    const line = tangentLine("square", 3);
    expect(line.slope).toBeCloseTo(6, 5);
    expect(line.slope * 3 + line.intercept).toBeCloseTo(9, 5);
  });

  it("integrates exactly for quadratics via Simpson", () => {
    expect(definiteIntegral("square", 0, 2)).toBeCloseTo(8 / 3, 9);
    expect(definiteIntegral("square", 1, 3)).toBeCloseTo(26 / 3, 9);
    expect(definiteIntegral("sine", 0, Math.PI, 500)).toBeCloseTo(2, 6);
  });

  it("computes Argand modulus, argument and conjugate", () => {
    const z = argand(3, 4);
    expect(z.modulus).toBeCloseTo(5, 9);
    expect(z.argumentDeg).toBeCloseTo(53.13010235, 5);
    expect(z.conjugate).toEqual([3, -4]);
    expect(argand(-3, 3).argumentDeg).toBeCloseTo(135, 5);
  });

  it("computes space-vector magnitudes, dot products and angles", () => {
    const orthogonal = spaceVector([1, 0, 0], [0, 3, 0]);
    expect(orthogonal.magnitude).toBeCloseTo(1, 9);
    expect(orthogonal.dotProduct).toBeCloseTo(0, 9);
    expect(orthogonal.angleDeg).toBeCloseTo(90, 5);
    const diag = spaceVector([1, 2, 2], [1, 2, 2]);
    expect(diag.magnitude).toBeCloseTo(3, 9);
    expect(diag.angleDeg).toBeCloseTo(0, 5);
  });
});

describe("simulation & infographic registry integrity", () => {
  it("exposes ≥ 8 distinct interactive simulations (6 physics + 4 math)", () => {
    expect(SIMULATIONS.length).toBe(10);
    expect(listSimulations().length).toBe(10);
    expect(filterSimulations("physics").length).toBe(6);
    expect(filterSimulations("math").length).toBe(4);
    expect(filterSimulations().length).toBe(10);
    const ids = new Set(SIMULATIONS.map((sim) => sim.id));
    expect(ids.size).toBe(10);
  });

  it("keeps every simulation complete: params, formula, takeaway, viz", () => {
    for (const sim of SIMULATIONS) {
      expect(sim.lessonId.length).toBeGreaterThan(4);
      expect(sim.titleEn.length).toBeGreaterThan(4);
      expect(sim.descriptionAr.length).toBeGreaterThan(40);
      expect(sim.formulaLatex).toContain("\\");
      expect(sim.takeawayAr.length).toBeGreaterThan(40);
      for (const param of sim.params) {
        expect(param.min).toBeLessThanOrEqual(param.default);
        expect(param.default).toBeLessThanOrEqual(param.max);
        expect(param.labelAr.length).toBeGreaterThan(2);
      }
      for (const choice of sim.choices ?? []) {
        expect(choice.options.length).toBeGreaterThan(0);
        expect(choice.options).toContain(choice.default);
      }
    }
  });

  it("finds simulations and computes live readouts through the dispatcher", () => {
    const sim = findSimulation("sim-physics-electricity-1");
    expect(sim).toBeDefined();
    const readouts = computeById("sim-physics-electricity-1", { voltageV: 12, r1: 10, r2: 20 }, { mode: "series" });
    expect(readouts[0].valueAr).toContain("30");
    const gates = computeById("sim-physics-digital-1", {}, { inputA: "1", inputB: "0" });
    expect(gates.length).toBe(6);
    expect(gates.find((gate) => gate.labelAr === "XOR")?.valueAr).toBe("1");
    expect(computeById("missing-id", {})).toEqual([]);
  });

  it("ships 8 Arabic infographics with valid kinds and sim links", () => {
    expect(INFOGRAPHICS.length).toBe(8);
    const kinds = new Set(INFOGRAPHICS.map((info) => info.kind));
    expect(kinds.has("comparison")).toBe(true);
    expect(kinds.has("process")).toBe(true);
    expect(kinds.has("circle")).toBe(true);
    expect(kinds.has("timeline")).toBe(true);
    for (const info of INFOGRAPHICS) {
      expect(info.titleAr.length).toBeGreaterThan(8);
      if (info.kind === "timeline") {
        for (const event of info.timeline?.events ?? []) expect(event.titleAr.length).toBeGreaterThan(4);
      }
      if (info.kind === "process") {
        for (const step of info.process?.steps ?? []) expect(step.descriptionAr.length).toBeGreaterThan(10);
      }
    }
    expect(infographicsForSim("sim-physics-modern-1").length).toBe(1);
    expect(infographicsForSim("missing")).toEqual([]);
  });
});
