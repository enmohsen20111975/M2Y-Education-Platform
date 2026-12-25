import { describe, expect, it } from "vitest";
import {
  evaluateExpression,
  extractIdentifiers,
  MathParseError,
  splitAssignment,
} from "@/domains/engineering/equations/evaluator";
import {
  getAllEquations,
  getEquationById,
  getEquationPack,
  getEquationsCacheStats,
  listEquationPacks,
  searchEquations,
  solveEquation,
  usedVariables,
} from "@/domains/engineering/equations/equations-service";
import { convertUnit, listUnitCategories } from "@/domains/engineering/scientific/unit-converter";
import { PHYSICAL_CONSTANTS, MECHANICAL_TABLES } from "@/domains/engineering/scientific/constants-data";
import {
  numericalDerivative,
  numericalSecondDerivative,
  sampleFunction,
  simpsonIntegrate,
  solveCubic,
  solveQuadratic,
  vectorAngleDeg,
  vectorCross,
  vectorDot,
  vectorMagnitude,
  vectorUnit,
} from "@/domains/engineering/scientific/solvers";
import {
  balanceReaction,
  balanceStandardReaction,
  molarMass,
  STANDARD_REACTIONS,
} from "@/domains/engineering/scientific/chemistry";

/**
 * P2-EQUATIONS-SCIENTIFIC verification: safe math evaluator, the 5 harvested
 * equation packs (machine-verified solvable), unit conversion accuracy,
 * numeric/vector/polynomial solvers, and the chemistry engine.
 */

describe("safe recursive-descent math evaluator", () => {
  it("honors operator precedence and associativity", () => {
    expect(evaluateExpression("2 + 3 * 4")).toBe(14);
    expect(evaluateExpression("(2 + 3) * 4")).toBe(20);
    expect(evaluateExpression("-3^2")).toBeCloseTo(-9, 12); // unary minus binds looser than ^
    expect(evaluateExpression("(-3)^2")).toBe(9);
    expect(evaluateExpression("2^3^2")).toBe(512); // right-associative
    expect(evaluateExpression("2^-3")).toBeCloseTo(0.125, 12);
    expect(evaluateExpression("10 - 4 - 3")).toBe(3);
    expect(evaluateExpression("8 / 4 / 2")).toBe(1);
    expect(evaluateExpression("7 % 3")).toBe(1);
  });

  it("supports functions, constants and scientific notation", () => {
    expect(evaluateExpression("sin(pi / 2)")).toBeCloseTo(1, 12);
    expect(evaluateExpression("cos(0)")).toBeCloseTo(1, 12);
    expect(evaluateExpression("tan(pi / 4)")).toBeCloseTo(1, 10);
    expect(evaluateExpression("log(1000)")).toBeCloseTo(3, 12); // base-10
    expect(evaluateExpression("ln(e)")).toBeCloseTo(1, 12);
    expect(evaluateExpression("sqrt(16) + cbrt(27)")).toBe(7);
    expect(evaluateExpression("exp(0)")).toBe(1);
    expect(evaluateExpression("abs(-5)")).toBe(5);
    expect(evaluateExpression("min(3, 1, 2) + max(2, 5)")).toBe(6);
    expect(evaluateExpression("1.2e-3 * 2")).toBeCloseTo(0.0024, 12);
    expect(evaluateExpression("2E2")).toBe(200);
  });

  it("evaluates against an explicit variable scope", () => {
    expect(evaluateExpression("I * R", { I: 5, R: 10 })).toBe(50);
    expect(evaluateExpression("P / (V * pf)", { P: 1000, V: 400, pf: 0.8 })).toBeCloseTo(3.125, 12);
    expect(() => evaluateExpression("unknown_var + 1")).toThrow(MathParseError);
  });

  it("rejects unsafe syntax with Arabic diagnostics — zero eval/new Function", () => {
    expect(() => evaluateExpression("process.env")).toThrow(/رمز غير مسموح/);
    expect(() => evaluateExpression("eval('2+2')")).toThrow(/رمز غير مسموح/);
    expect(() => evaluateExpression("new Function('return 1')()")).toThrow(/رمز غير مسموح/);
    expect(() => evaluateExpression("1; 2")).toThrow(/رمز غير مسموح/);
    expect(() => evaluateExpression("2 +* 3")).toThrow();
    expect(() => evaluateExpression("(1 + 2")).toThrow();
    expect(() => evaluateExpression("")).toThrow(/فارغ/);
    expect(() => evaluateExpression("1 / 0")).toThrow(/قسمة على صفر/);
    expect(() => evaluateExpression("__proto__")).toThrow();
    expect(() => evaluateExpression("constructor")).toThrow();
  });

  it("splits single-assignment harvest equations and lists free identifiers", () => {
    const assignment = splitAssignment("A = (I * L * 2) / (k * VD_allowable)");
    expect(assignment?.output).toBe("A");
    expect(assignment?.rhs).toBe("(I * L * 2) / (k * VD_allowable)");
    expect(splitAssignment("a^2 + b^2 = c^2")).toBeNull(); // not single-assignment
    expect(extractIdentifiers("sqrt(x) + pi * y")).toEqual(["x", "y"]);
    expect(() => evaluateExpression("1 === 2")).toThrow();
  });
});

describe("harvested equation encyclopedia (5 discipline packs)", () => {
  const packs = listEquationPacks();

  it("ships ≥100 real equations across exactly five disciplines", () => {
    expect(packs.map((pack) => pack.discipline).sort()).toEqual(
      ["chemical", "civil", "electrical", "mathematics", "mechanical"].sort(),
    );
    const total = packs.reduce((sum, pack) => sum + pack.total, 0);
    expect(total).toBeGreaterThanOrEqual(100);
    expect(getAllEquations().length).toBe(total);
  });

  it("every harvested equation solves cleanly with its verified default inputs", () => {
    for (const equation of getAllEquations()) {
      const result = solveEquation(equation);
      expect(Number.isFinite(result.value), `${equation.id} must solve`).toBe(true);
      expect(result.formatted.length, `${equation.id} formats`).toBeGreaterThan(0);
    }
  });

  it("recomputes known engineering values correctly", () => {
    const ampacity = getEquationById("eq_cable_ampacity_basic");
    expect(ampacity).toBeDefined();
    expect(solveEquation(ampacity!).value).toBeCloseTo(100 * 0.9 * 0.8 * 0.9, 6); // 64.8 A

    const ohm = getAllEquations().find((equation) => /ohm/i.test(equation.nameEn));
    if (ohm) {
      const symbols = ohm.variables.map((variable) => variable.symbol);
      if (symbols.includes("I") && symbols.includes("R") && ohm.output.symbol === "V") {
        expect(solveEquation(ohm, { I: 5, R: 10 }).value).toBeCloseTo(50, 6);
      }
    }
  });

  it("search + solve respect inputs, ranges and caches", () => {
    const ampacityHits = searchEquations("ampacity");
    expect(ampacityHits.some((equation) => equation.id === "eq_cable_ampacity_basic")).toBe(true);
    expect(searchEquations("Reynolds").length).toBeGreaterThanOrEqual(1);
    expect(searchEquations("", "mechanical").every((equation) => equation.discipline === "mechanical")).toBe(true);

    const equation = getEquationById("eq_cable_ampacity_basic")!;
    const relevant = usedVariables(equation);
    expect(relevant.map((variable) => variable.symbol)).toEqual(equation.variables.map((variable) => variable.symbol));
    expect(() => solveEquation(equation, { I_base: 0.05 })).toThrow(/الحد الأدنى/);

    getEquationPack("electrical");
    getEquationPack("electrical");
    const stats = getEquationsCacheStats();
    expect(stats.hits).toBeGreaterThanOrEqual(1);
    expect(stats.name).toBe("eng-equations-packs");
  });
});

describe("engineering unit converter (14 categories, offset-aware)", () => {
  it("registers ≥12 categories with SI base units", () => {
    const categories = listUnitCategories();
    expect(categories.length).toBeGreaterThanOrEqual(12);
    for (const category of categories) {
      expect(category.units.length, category.id).toBeGreaterThanOrEqual(2);
    }
  });

  it("converts pressure bar↔psi↔atm accurately", () => {
    expect(convertUnit("pressure", 1, "bar", "psi").value).toBeCloseTo(14.503773773, 6);
    expect(convertUnit("pressure", 100, "psi", "bar").value).toBeCloseTo(6.894757293, 6);
    expect(convertUnit("pressure", 2, "atm", "pa").value).toBeCloseTo(202650, 3);
    expect(convertUnit("pressure", 101325, "pa", "atm").value).toBeCloseTo(1, 9);
  });

  it("handles temperature offsets °C↔°F↔K↔R exactly", () => {
    expect(convertUnit("temperature", 100, "c", "f").value).toBeCloseTo(212, 9);
    expect(convertUnit("temperature", 32, "f", "c").value).toBeCloseTo(0, 9);
    expect(convertUnit("temperature", -40, "c", "f").value).toBeCloseTo(-40, 9);
    expect(convertUnit("temperature", 273.15, "k", "c").value).toBeCloseTo(0, 9);
    expect(convertUnit("temperature", 0, "c", "k").value).toBeCloseTo(273.15, 9);
    expect(convertUnit("temperature", 0, "c", "r").value).toBeCloseTo(491.67, 6);
    expect(convertUnit("temperature", 491.67, "r", "f").value).toBeCloseTo(32, 6);
  });

  it("converts power, force, length and torque", () => {
    expect(convertUnit("power", 1, "kw", "hp").value).toBeCloseTo(1.3410220896, 6);
    expect(convertUnit("power", 745.6998715823, "w", "hp").value).toBeCloseTo(1, 6);
    expect(convertUnit("force", 1, "lbf", "n").value).toBeCloseTo(4.4482216153, 6);
    expect(convertUnit("length", 1, "ft", "m").value).toBeCloseTo(0.3048, 9);
    expect(convertUnit("length", 1, "mi", "km").value).toBeCloseTo(1.609344, 6);
    expect(convertUnit("torque", 100, "ftlb", "nm").value).toBeCloseTo(135.58179483, 6);
    expect(convertUnit("flowRate", 1, "gpm", "m3h").value).toBeCloseTo(0.2271247, 6);
  });

  it("rejects cross-category and invalid conversions", () => {
    expect(() => convertUnit("pressure", 1, "bar", "m")).toThrow(/وحدة غير معروفة/);
    expect(() => convertUnit("energy", 1, "j", "x")).toThrow(/وحدة غير معروفة/);
    expect(() => convertUnit("mass", Number.NaN, "kg", "g")).toThrow(/رقماً صالحاً/);
  });
});

describe("constants & mechanical reference tables", () => {
  it("ships exact CODATA SI constants", () => {
    const byKey = Object.fromEntries(PHYSICAL_CONSTANTS.map((constant) => [constant.key, constant]));
    expect(byKey.c?.value).toBe(299792458);
    expect(byKey.g?.value).toBeCloseTo(9.80665, 9);
    expect(byKey.NA?.value).toBeCloseTo(6.02214076e23, 10);
    expect(byKey.kB?.value).toBeCloseTo(1.380649e-23, 30);
    expect(PHYSICAL_CONSTANTS.length).toBeGreaterThanOrEqual(15);
  });

  it("carries the real mechanical tables harvested verbatim", () => {
    expect(MECHANICAL_TABLES.length).toBeGreaterThanOrEqual(6);
    const materials = MECHANICAL_TABLES.find((table) => table.id === "common-materials")!;
    expect(materials.rows.some((row) => row[0] === "فولاذ إنشائي (A36)" && row[1] === "200")).toBe(true);
    const bolts = MECHANICAL_TABLES.find((table) => table.id === "bolt-grades")!;
    expect(bolts.rows.some((row) => row[0] === "ISO Class 12.9" && row[4] === "1220")).toBe(true);
  });
});

describe("vector, polynomial and numerical calculus solvers", () => {
  it("vector algebra: magnitude, dot, cross, angle, unit", () => {
    expect(vectorMagnitude([3, 4])).toBe(5);
    expect(vectorDot([1, 2, 3], [4, 5, 6])).toBe(32);
    expect(vectorCross([1, 0, 0], [0, 1, 0])).toEqual([0, 0, 1]);
    expect(vectorCross([1, 2, 3], [4, 5, 6])).toEqual([-3, 6, -3]);
    expect(vectorAngleDeg([1, 0, 0], [0, 1, 0])).toBeCloseTo(90, 9);
    expect(vectorAngleDeg([1, 0], [2, 0])).toBeCloseTo(0, 9);
    expect(vectorUnit([0, 3, 4])).toEqual([0, 0.6, 0.8]);
    expect(() => vectorUnit([0, 0])).toThrow();
  });

  it("quadratic solver: real + complex branches", () => {
    const roots = solveQuadratic(1, -5, 6);
    expect(roots.realRoots).toEqual([2, 3]);
    expect(roots.discriminant).toBe(1);
    const complex = solveQuadratic(1, 0, 4);
    expect(complex.realRoots).toEqual([]);
    expect(complex.complexRoots).toEqual([
      { re: 0, im: 2 },
      { re: 0, im: -2 },
    ]);
    expect(solveQuadratic(0, 2, -8).realRoots).toEqual([4]); // degrades to linear
    expect(() => solveQuadratic(0, 0, 5)).toThrow();
  });

  it("cubic solver (Cardano): x³-6x²+11x-6 → {1,2,3}", () => {
    const roots = solveCubic(1, -6, 11, -6);
    expect(roots.realRoots).toEqual([1, 2, 3]);
    expect(solveCubic(1, 0, 0, -8).realRoots).toEqual([2]);
  });

  it("numerical differentiation and Simpson integration", () => {
    expect(numericalDerivative("x^2", 3)).toBeCloseTo(6, 4);
    expect(numericalDerivative("sin(x)", 0)).toBeCloseTo(1, 6);
    expect(numericalSecondDerivative("x^3", 2)).toBeCloseTo(12, 3);
    expect(simpsonIntegrate("x^2", 0, 1)).toBeCloseTo(1 / 3, 9);
    expect(simpsonIntegrate("sin(x)", 0, Math.PI)).toBeCloseTo(2, 6);
    expect(simpsonIntegrate("exp(x)", 0, 1)).toBeCloseTo(Math.E - 1, 6);
    expect(sampleFunction("x^2", 0, 2, 41).length).toBe(41);
  });
});

describe("chemistry engine: molar mass & reaction balancer", () => {
  it("computes molar masses with nested parentheses (IUPAC weights)", () => {
    expect(molarMass("H2O").molarMass).toBeCloseTo(18.015, 2);
    expect(molarMass("H2SO4").molarMass).toBeCloseTo(98.072, 2);
    expect(molarMass("Ca(OH)2").molarMass).toBeCloseTo(74.092, 1);
    expect(molarMass("Al2(SO4)3").molarMass).toBeCloseTo(342.14, 1);
    expect(molarMass("C6H12O6").molarMass).toBeCloseTo(180.156, 1);
    const water = molarMass("H2O");
    expect(water.massFractions.O).toBeCloseTo(0.888, 2);
    expect(() => molarMass("Ca(OH)2")).not.toThrow();
    expect(() => molarMass("Xx2")).toThrow(/عنصر غير مدعوم/);
    expect(() => molarMass("(OH")).toThrow(/أقواس/);
    expect(() => molarMass("")).toThrow(/فارغ/);
  });

  it("balances combustion, synthesis and oxidation reactions to integers", () => {
    expect(balanceReaction("CH4 + O2 -> CO2 + H2O").balanced).toBe("1 CH4 + 2 O2 → 1 CO2 + 2 H2O");
    expect(balanceReaction("C3H8 + O2 -> CO2 + H2O").balanced).toBe("1 C3H8 + 5 O2 → 3 CO2 + 4 H2O");
    expect(balanceReaction("N2 + H2 -> NH3").balanced).toBe("1 N2 + 3 H2 → 2 NH3");
    expect(balanceReaction("Fe + O2 -> Fe2O3").balanced).toBe("4 Fe + 3 O2 → 2 Fe2O3");
    expect(balanceReaction("Al + O2 -> Al2O3").balanced).toBe("4 Al + 3 O2 → 2 Al2O3");
    expect(balanceReaction("CaCO3 -> CaO + CO2").balanced).toBe("1 CaCO3 → 1 CaO + 1 CO2");
    expect(balanceReaction("C6H12O6 + O2 -> CO2 + H2O").balanced).toBe("1 C6H12O6 + 6 O2 → 6 CO2 + 6 H2O");
    const coefficients = balanceReaction("C2H4 + H2 -> C2H6");
    expect(coefficients.reactantCoefficients).toEqual([1, 1]);
    expect(coefficients.productCoefficients).toEqual([1]);
  });

  it("rejects malformed or non-balanceable equations", () => {
    expect(() => balanceReaction("CH4 + O2")).toThrow(/سهم/);
    expect(() => balanceReaction("NaCl")).toThrow(/سهم/);
    expect(() => balanceReaction("H2O -> H2O2")).toThrow(); // impossible without external O2/H2
  });

  it("all 8 standard reactions balance consistently with verified ΔH", () => {
    expect(STANDARD_REACTIONS.length).toBeGreaterThanOrEqual(8);
    const methane = STANDARD_REACTIONS.find((reaction) => reaction.id === "methane-combustion")!;
    const balanced = balanceStandardReaction(methane);
    expect(balanced.productCoefficients).toEqual([1, 2]);
    expect(methane.enthalpyKJ).toBeLessThan(0);
    for (const reaction of STANDARD_REACTIONS) {
      const result = balanceStandardReaction(reaction);
      expect(result.balanced).toMatch(/→/);
      expect([...result.reactantCoefficients, ...result.productCoefficients].every((value) => value >= 1)).toBe(true);
    }
  });
});
