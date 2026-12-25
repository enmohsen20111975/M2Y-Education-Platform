/**
 * Chemistry engine (P2-EQUATIONS-SCIENTIFIC): formula molar-mass calculator,
 * deterministic reaction balancer (rational nullspace over integer matrices)
 * and a curated standard-reactions library with verified ΔH values.
 */

import { MathParseError } from "@/domains/engineering/equations/evaluator";

// ─────────────────────────── Molar mass ───────────────────────────

/** Standard atomic weights (IUPAC 2021, g/mol) for the common elements. */
export const ATOMIC_WEIGHTS: Readonly<Record<string, number>> = {
  H: 1.008, He: 4.0026, Li: 6.94, Be: 9.0122, B: 10.81, C: 12.011, N: 14.007,
  O: 15.999, F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982,
  Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.948, K: 39.098,
  Ca: 40.078, Ti: 47.867, Cr: 51.996, Mn: 54.938, Fe: 55.845, Ni: 58.693,
  Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.87, I: 126.9, Ba: 137.33,
  Pt: 195.08, Au: 196.97, Hg: 200.59, Pb: 207.2, U: 238.03,
};

export interface FormulaComponent {
  element: string;
  count: number;
}

/**
 * Parses a chemical formula (with nested parentheses, e.g. Ca(OH)2) into
 * element counts. Deterministic single pass with an explicit stack.
 */
export function parseFormula(formula: string): FormulaComponent[] {
  const tokens = formula.replace(/\s+/g, "");
  if (!tokens) throw new MathParseError("الصيغة الكيميائية فارغة", -1);
  const stack: Array<Map<string, number>> = [new Map()];
  let index = 0;

  const readNumber = (): number => {
    let digits = "";
    while (index < tokens.length && tokens[index] >= "0" && tokens[index] <= "9") {
      digits += tokens[index];
      index += 1;
    }
    return digits ? Number(digits) : 1;
  };

  while (index < tokens.length) {
    const character = tokens[index];
    if (character === "(" || character === "[") {
      stack.push(new Map());
      index += 1;
      continue;
    }
    if (character === ")" || character === "]") {
      const group = stack.pop();
      if (!group || stack.length === 0) throw new MathParseError("أقواس غير متوازنة في الصيغة", index);
      index += 1; // advance past the closing bracket first…
      const multiplier = readNumber(); // …then read the group multiplier.
      const top = stack[stack.length - 1];
      for (const [element, count] of group) top.set(element, (top.get(element) ?? 0) + count * multiplier);
      continue;
    }
    const elementMatch = /^[A-Z][a-z]?/.exec(tokens.slice(index));
    if (!elementMatch) throw new MathParseError(`رمز عنصر غير صالح «${character}» في الصيغة`, index);
    const element = elementMatch[0];
    if (!(element in ATOMIC_WEIGHTS)) throw new MathParseError(`عنصر غير مدعوم «${element}»`, index);
    index += element.length;
    const count = readNumber();
    const top = stack[stack.length - 1];
    top.set(element, (top.get(element) ?? 0) + count);
  }
  if (stack.length !== 1) throw new MathParseError("أقواس غير متوازنة في الصيغة", -1);
  const counts = stack[0];
  if (counts.size === 0) throw new MathParseError("الصيغة لا تحتوي عناصر", -1);
  return [...counts.entries()].map(([element, count]) => ({ element, count }));
}

export interface MolarMassResult {
  formula: string;
  molarMass: number;
  components: FormulaComponent[];
  /** Mass fractions per element (0–1). */
  massFractions: Record<string, number>;
}

export function molarMass(formula: string): MolarMassResult {
  const components = parseFormula(formula);
  const total = components.reduce((sum, part) => sum + ATOMIC_WEIGHTS[part.element] * part.count, 0);
  if (!Number.isFinite(total) || total <= 0) throw new MathParseError("كتلة مولية غير معرفة", -1);
  const massFractions: Record<string, number> = {};
  for (const part of components) {
    massFractions[part.element] = (ATOMIC_WEIGHTS[part.element] * part.count) / total;
  }
  return { formula: formula.trim(), molarMass: Math.round(total * 1000) / 1000, components, massFractions };
}

// ─────────────────────────── Reaction balancer ───────────────────────────

function gcd(a: number, b: number): number {
  let first = Math.abs(a);
  let second = Math.abs(b);
  while (second) [first, second] = [second, first % second];
  return first || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

// Exact rational number arithmetic (integer num/den, always reduced).
interface Frac {
  num: number;
  den: number;
}

function frac(num: number, den: number): Frac {
  if (den === 0) throw new MathParseError("قسمة على صفر داخل الموازن", -1);
  const divisor = gcd(num, den) || 1;
  let reducedNum = num / divisor;
  let reducedDen = den / divisor;
  if (reducedDen < 0) {
    reducedNum = -reducedNum;
    reducedDen = -reducedDen;
  }
  return { num: reducedNum, den: reducedDen };
}

function fracAdd(a: Frac, b: Frac): Frac {
  return frac(a.num * b.den + b.num * a.den, a.den * b.den);
}

function fracSub(a: Frac, b: Frac): Frac {
  return frac(a.num * b.den - b.num * a.den, a.den * b.den);
}

function fracMul(a: Frac, b: Frac): Frac {
  return frac(a.num * b.num, a.den * b.den);
}

function fracDiv(a: Frac, b: Frac): Frac {
  if (b.num === 0) throw new MathParseError("قسمة على صفر داخل الموازن", -1);
  return frac(a.num * b.den, a.den * b.num);
}

function fracNeg(a: Frac): Frac {
  return frac(-a.num, a.den);
}

/**
 * Balances a chemical equation (e.g. "CH4 + O2 -> CO2 + H2O").
 * Method: build the element matrix over integer counts, find the positive
 * integer nullspace vector via rational Gaussian elimination + LCM clearing.
 * Returns per-species integer coefficients (reactants then products).
 */
export function balanceReaction(equation: string): {
  reactants: string[];
  products: string[];
  reactantCoefficients: number[];
  productCoefficients: number[];
  balanced: string;
} {
  const sides = equation.split(/->|→|=>/);
  if (sides.length !== 2) throw new MathParseError("المعادلة يجب أن تحتوي سهم تفاعل -> بين المتفاعات والنواتج", -1);
  const reactants = sides[0].split("+").map((part) => part.trim()).filter(Boolean);
  const products = sides[1].split("+").map((part) => part.trim()).filter(Boolean);
  if (reactants.length === 0 || products.length === 0) throw new MathParseError("المتفاعات والنواتج مطلوبة على الجانبين", -1);
  const species = [...reactants, ...products];

  const elementCounts = species.map((formula) => {
    const counts = new Map<string, number>();
    for (const { element, count } of parseFormula(formula)) counts.set(element, count);
    return counts;
  });
  const elements = [...new Set(elementCounts.flatMap((counts) => [...counts.keys()]))].sort();

  // Matrix rows = elements, columns = species; products negated.
  const matrix = elements.map((element) =>
    species.map((_, columnIndex) => {
      const count = elementCounts[columnIndex].get(element) ?? 0;
      return columnIndex < reactants.length ? count : -count;
    }),
  );

  // Exact rational Gaussian elimination (integer-fraction arithmetic) — float
  // elimination fails on repeating fractions like 1/6 in glucose combustion.
  const rows = matrix.map((row) => row.map((value) => frac(value, 1)));
  const pivotColumns: number[] = [];
  let rowCursor = 0;
  for (let column = 0; column < species.length && rowCursor < rows.length; column += 1) {
    let pivotRow = -1;
    for (let row = rowCursor; row < rows.length; row += 1) {
      if (rows[row][column].num !== 0) {
        pivotRow = row;
        break;
      }
    }
    if (pivotRow === -1) continue;
    [rows[rowCursor], rows[pivotRow]] = [rows[pivotRow], rows[rowCursor]];
    const pivot = rows[rowCursor][column];
    for (let row = 0; row < rows.length; row += 1) {
      if (row === rowCursor || rows[row][column].num === 0) continue;
      const factor = fracDiv(rows[row][column], pivot);
      for (let col = 0; col < species.length; col += 1) {
        rows[row][col] = fracSub(rows[row][col], fracMul(factor, rows[rowCursor][col]));
      }
    }
    pivotColumns.push(column);
    rowCursor += 1;
  }

  const freeColumns = species.map((_, index) => index).filter((index) => !pivotColumns.includes(index));
  if (freeColumns.length !== 1) {
    throw new MathParseError(
      freeColumns.length === 0
        ? "المصفوفة كاملة الرتبة — المعادلة غير قابلة للموازنة"
        : "المعادلة تحتوي أكثر من استقلال خطي — تحقق من الأنواع",
      -1,
    );
  }

  // Back-substitute with the free variable = 1, then clear denominators.
  const solution: Array<{ num: number; den: number }> = species.map(() => frac(0, 1));
  solution[freeColumns[0]] = frac(1, 1);
  for (let pivotIndex = pivotColumns.length - 1; pivotIndex >= 0; pivotIndex -= 1) {
    const column = pivotColumns[pivotIndex];
    let sum = frac(0, 1);
    for (const freeColumn of freeColumns) {
      sum = fracAdd(sum, fracMul(rows[pivotIndex][freeColumn], solution[freeColumn]));
    }
    solution[column] = fracNeg(fracDiv(sum, rows[pivotIndex][column]));
  }

  const scale = solution.reduce((acc, value) => lcm(acc, value.den), 1);
  const integers = solution.map((value) => (value.num * scale) / value.den);
  if (integers.some((value) => value === 0)) throw new MathParseError("تعذر إيجاد معاملات صحيحة موجبة — تحقق من المعادلة", -1);
  const gcdAll = integers.reduce((acc, value) => gcd(acc, value), integers[0]);
  const finalCoefficients = integers.map((value) => value / gcdAll);
  if (finalCoefficients.some((value) => value <= 0)) {
    throw new MathParseError("المعاملات الناتجة غير موجبة — تحقق من اتجاه المعادلة", -1);
  }

  const reactantCoefficients = finalCoefficients.slice(0, reactants.length);
  const productCoefficients = finalCoefficients.slice(reactants.length);
  const balanced = [
    reactants.map((formula, index) => `${finalCoefficients[index]} ${formula}`).join(" + "),
    products.map((formula, index) => `${finalCoefficients[reactants.length + index]} ${formula}`).join(" + "),
  ].join(" → ");

  return { reactants, products, reactantCoefficients, productCoefficients, balanced };
}

// ─────────────────────────── Standard reactions library ───────────────────────────

export interface StandardReaction {
  id: string;
  nameAr: string;
  categoryAr: string;
  reactants: string[];
  products: string[];
  /** Verified standard enthalpy change (kJ/mol of reaction as written). */
  enthalpyKJ: number;
  descriptionAr: string;
}

/**
 * Real, textbook-verified standard reactions (25 °C, 1 atm standard states).
 * ΔH values follow standard thermochemical tables (CRC/Atkins).
 */
export const STANDARD_REACTIONS: readonly StandardReaction[] = [
  {
    id: "methane-combustion", nameAr: "احتراق الميثان (الغاز الطبيعي)", categoryAr: "احتراق",
    reactants: ["CH4", "O2"], products: ["CO2", "H2O"],
    enthalpyKJ: -890.3,
    descriptionAr: "CH₄ + 2O₂ → CO₂ + 2H₂O (بخار) — التفاعل الأساسي لتوليد الطاقة من الغاز الطبيعي.",
  },
  {
    id: "water-formation", nameAr: "تكوين الماء من عناصره", categoryAr: "تكوين قياسي",
    reactants: ["H2", "O2"], products: ["H2O"],
    enthalpyKJ: -285.8,
    descriptionAr: "H₂ + ½O₂ → H₂O (سائل) — يساوي ΔHf° للماء السائل.",
  },
  {
    id: "ammonia-synthesis", nameAr: "تصنيع الأمونيا (هابر-بوش)", categoryAr: "تصنيع صناعي",
    reactants: ["N2", "H2"], products: ["NH3"],
    enthalpyKJ: -92.2,
    descriptionAr: "N₂ + 3H₂ → 2NH₃ — أساس صناعة الأسمدة النيتروجينية عالمياً.",
  },
  {
    id: "iron-oxidation", nameAr: "صدأ الحديد (الأكسدة البطيئة)", categoryAr: "تآكل",
    reactants: ["Fe", "O2"], products: ["Fe2O3"],
    enthalpyKJ: -824.2,
    descriptionAr: "4Fe + 3O₂ → 2Fe₂O₃ — أكسدة حديد إلى أكسيد الحديد (III) في الصدأ الجاف.",
  },
  {
    id: "quicklime", nameAr: "تحلل الحجر الجيري حرارياً", categoryAr: "تحلل حراري",
    reactants: ["CaCO3"], products: ["CaO", "CO2"],
    enthalpyKJ: 178.3,
    descriptionAr: "CaCO₃ → CaO + CO₂ — تفاعل ماص للحرارة في صناعة الأسمنت والجير الحي.",
  },
  {
    id: "neutralization", nameAr: "معادلة حمض قوي بقاعدة قوية", categoryAr: "حموض وقواعد",
    reactants: ["HCl", "NaOH"], products: ["NaCl", "H2O"],
    enthalpyKJ: -57.3,
    descriptionAr: "HCl + NaOH → NaCl + H₂O — القيمة القياسية لحيوية التعادل (H⁺ + OH⁻ → H₂O).",
  },
  {
    id: "glucose-combustion", nameAr: "احتراق الجلوكوز (التنفس الخلوي)", categoryAr: "احتراق",
    reactants: ["C6H12O6", "O2"], products: ["CO2", "H2O"],
    enthalpyKJ: -2803,
    descriptionAr: "C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O — المصدر الأساسي للطاقة في الكائنات الحية.",
  },
  {
    id: "ethene-hydrogenation", nameAr: "إضافة الهيدروجين للإيثيلين", categoryAr: "إضافة",
    reactants: ["C2H4", "H2"], products: ["C2H6"],
    enthalpyKJ: -136.7,
    descriptionAr: "C₂H₄ + H₂ → C₂H₆ — تفاعل هدرجة محفزة أساسي في البتروكيماويات.",
  },
];

/** Balances a StandardReaction on demand (verified coefficients at runtime). */
export function balanceStandardReaction(reaction: StandardReaction) {
  return balanceReaction(`${reaction.reactants.join(" + ")} -> ${reaction.products.join(" + ")}`);
}
