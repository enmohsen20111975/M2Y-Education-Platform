/**
 * Engineering unit converter (P2-EQUATIONS-SCIENTIFIC): pure, dependency-free
 * conversion across 14 physical categories including temperature offsets
 * (°C/°F/K/R). Factors convert unit → category SI base; temperature uses
 * affine transforms instead of a linear factor.
 */

export type UnitCategory =
  | "length" | "area" | "volume" | "mass" | "force" | "pressure" | "energy"
  | "power" | "temperature" | "velocity" | "flowRate" | "torque" | "angle"
  | "electrical" | "time";

export interface UnitDefinition {
  /** Canonical unit id (lowercase, unique per category). */
  id: string;
  /** Arabic display label. */
  labelAr: string;
  /** Common symbol. */
  symbol: string;
  /** Multiply the value by `toSI` to reach the SI base unit (linear units). */
  toSI: number;
  /** Affine forward transform (offset scales): base = toSI·x + offset. */
  offset?: number;
  /** Explicit forward transform (e.g. temperature): base = toBase(x). */
  toBase?: (value: number) => number;
  /** Explicit inverse transform: x = fromBase(base). */
  fromBase?: (base: number) => number;
}

export interface UnitCategoryDefinition {
  id: UnitCategory;
  labelAr: string;
  /** SI base unit symbol. */
  base: string;
  units: readonly UnitDefinition[];
}

const u = (id: string, labelAr: string, symbol: string, toSI: number, offset?: number): UnitDefinition =>
  ({ id, labelAr, symbol, toSI, ...(offset !== undefined ? { offset } : {}) });

/** Temperature needs true affine transforms: base = (x + shift)·scale. */
const t = (
  id: string,
  labelAr: string,
  symbol: string,
  toBase: (value: number) => number,
  fromBase: (base: number) => number,
): UnitDefinition => ({ id, labelAr, symbol, toSI: 1, toBase, fromBase });

export const UNIT_CATEGORIES: readonly UnitCategoryDefinition[] = [
  {
    id: "length", labelAr: "الطول", base: "m",
    units: [
      u("mm", "ملم", "mm", 0.001), u("cm", "سم", "cm", 0.01), u("m", "متر", "m", 1),
      u("km", "كيلومتر", "km", 1000), u("in", "بوصة", "in", 0.0254),
      u("ft", "قدم", "ft", 0.3048), u("yd", "ياردة", "yd", 0.9144),
      u("mi", "ميل", "mi", 1609.344), u("nmi", "ميل بحري", "nmi", 1852),
    ],
  },
  {
    id: "area", labelAr: "المساحة", base: "m²",
    units: [
      u("mm2", "مم²", "mm²", 1e-6), u("cm2", "سم²", "cm²", 1e-4), u("m2", "م²", "m²", 1),
      u("ha", "هكتار", "ha", 1e4), u("km2", "كم²", "km²", 1e6),
      u("in2", "بوصة²", "in²", 0.00064516), u("ft2", "قدم²", "ft²", 0.09290304),
      u("acre", "فدان (acre)", "acre", 4046.8564224),
    ],
  },
  {
    id: "volume", labelAr: "الحجم", base: "m³",
    units: [
      u("ml", "مل", "mL", 1e-6), u("l", "لتر", "L", 0.001), u("m3", "م³", "m³", 1),
      u("cm3", "سم³", "cm³", 1e-6), u("in3", "بوصة³", "in³", 1.6387064e-5),
      u("ft3", "قدم³", "ft³", 0.028316846592), u("galus", "جالون أمريكي", "gal (US)", 0.003785411784),
      u("galuk", "جالون بريطاني", "gal (UK)", 0.00454609), u("bbl", "برميل نفط", "bbl", 0.158987294928),
    ],
  },
  {
    id: "mass", labelAr: "الكتلة", base: "kg",
    units: [
      u("mg", "ملغ", "mg", 1e-6), u("g", "جرام", "g", 0.001), u("kg", "كيلوجرام", "kg", 1),
      u("ton", "طن متري", "t", 1000), u("oz", "أونصة", "oz", 0.028349523125),
      u("lb", "رطل", "lb", 0.45359237), u("ston", "طن أمريكي", "ton (US)", 907.18474),
    ],
  },
  {
    id: "force", labelAr: "القوة", base: "N",
    units: [
      u("n", "نيوتن", "N", 1), u("kn", "كيلونيوتن", "kN", 1000),
      u("kgf", "كيلوجرام-قوة", "kgf", 9.80665), u("lbf", "رطل-قوة", "lbf", 4.4482216152605),
      u("kip", "كيب", "kip", 4448.2216152605), u("dyn", "داين", "dyn", 1e-5),
    ],
  },
  {
    id: "pressure", labelAr: "الضغط", base: "Pa",
    units: [
      u("pa", "باسكال", "Pa", 1), u("kpa", "كيلوباسكال", "kPa", 1000),
      u("mpa", "ميجاباسكال", "MPa", 1e6), u("bar", "بار", "bar", 1e5),
      u("psi", "رطل/بوصة²", "psi", 6894.757293168), u("ksi", "كيلو رطل/بوصة²", "ksi", 6.894757293168e6),
      u("atm", "ضغط جوي", "atm", 101325), u("mmhg", "مم زئبق", "mmHg", 133.322387415),
      u("mwc", "متر عمود ماء", "mH₂O", 9806.65),
    ],
  },
  {
    id: "energy", labelAr: "الطاقة", base: "J",
    units: [
      u("j", "جول", "J", 1), u("kj", "كيلوجول", "kJ", 1000),
      u("cal", "سعرة حرارية صغيرة", "cal", 4.184), u("kcal", "كيلو سعرة", "kcal", 4184),
      u("wh", "واط-ساعة", "Wh", 3600), u("kwh", "كيلوواط-ساعة", "kWh", 3.6e6),
      u("btu", "وحدة حرارية بريطانية", "BTU", 1055.05585262), u("ev", "إلكترون فولت", "eV", 1.602176634e-19),
    ],
  },
  {
    id: "power", labelAr: "القدرة", base: "W",
    units: [
      u("w", "واط", "W", 1), u("kw", "كيلوواط", "kW", 1000), u("mw", "ميجاوات", "MW", 1e6),
      u("hp", "حصان ميكانيكي", "hp", 745.6998715823), u("ps", "حصان متري", "PS", 735.49875),
      u("btuh", "BTU/ساعة", "BTU/h", 0.29307107017), u("tr", "طن تبريد", "TR", 3516.8528),
    ],
  },
  {
    id: "temperature", labelAr: "الحرارة", base: "K",
    units: [
      t("c", "مئوية", "°C", (x) => x + 273.15, (k) => k - 273.15),
      t("k", "كلفن", "K", (x) => x, (k) => k),
      t("f", "فهرنهايت", "°F", (x) => ((x + 459.67) * 5) / 9, (k) => (k * 9) / 5 - 459.67),
      t("r", "رانكين", "°R", (x) => (x * 5) / 9, (k) => (k * 9) / 5),
    ],
  },
  {
    id: "velocity", labelAr: "السرعة", base: "m/s",
    units: [
      u("ms", "م/ث", "m/s", 1), u("kmh", "كم/س", "km/h", 1 / 3.6),
      u("fts", "قدم/ث", "ft/s", 0.3048), u("mph", "ميل/س", "mph", 0.44704),
      u("knot", "عقدة", "kn", 0.514444), u("c_light", "سرعة الضوء", "c", 299792458),
    ],
  },
  {
    id: "flowRate", labelAr: "معدل التدفق", base: "m³/s",
    units: [
      u("m3s", "م³/ث", "m³/s", 1), u("m3h", "م³/ساعة", "m³/h", 1 / 3600),
      u("ls", "لتر/ث", "L/s", 0.001), u("lmin", "لتر/دقيقة", "L/min", 1 / 60000),
      u("gpm", "جالون أمريكي/دقيقة", "gpm", 0.0000630901964), u("cfs", "قدم³/ث", "ft³/s", 0.028316846592),
      u("mgd", "مليون جالون/يوم", "MGD", 0.043812636),
    ],
  },
  {
    id: "torque", labelAr: "العزم", base: "N·m",
    units: [
      u("nm", "نيوتن-متر", "N·m", 1), u("knm", "كيلونيوتن-متر", "kN·m", 1000),
      u("kgfm", "كجم-قوة-متر", "kgf·m", 9.80665), u("ftlb", "قدم-رطل-قوة", "ft·lbf", 1.3558179483),
      u("inlb", "بوصة-رطل-قوة", "in·lbf", 0.112984829),
    ],
  },
  {
    id: "angle", labelAr: "الزاوية", base: "rad",
    units: [
      u("rad", "راديان", "rad", 1), u("deg", "درجة", "°", Math.PI / 180),
      u("grad", "غراد", "grad", Math.PI / 200), u("rev", "دورة كاملة", "rev", 2 * Math.PI),
      u("arcmin", "دقيقة قوسية", "′", Math.PI / 10800),
    ],
  },
  {
    id: "electrical", labelAr: "الكهربائية", base: "A (SI: varies)",
    units: [
      u("a", "أمبير", "A", 1), u("ma", "ميلي أمبير", "mA", 0.001), u("ka", "كيلو أمبير", "kA", 1000),
      u("v", "فولت", "V", 1), u("kv", "كيلو فولت", "kV", 1000), u("mv", "ميلي فولت", "mV", 0.001),
      u("ohm", "أوم", "Ω", 1), u("kohm", "كيلو أوم", "kΩ", 1000),
      u("farad", "فاراد", "F", 1), u("uf", "ميكروفاراد", "µF", 1e-6),
      u("c_charge", "كولوم", "C", 1), u("ah", "أمبير-ساعة", "Ah", 3600),
    ],
  },
  {
    id: "time", labelAr: "الزمن", base: "s",
    units: [
      u("s", "ثانية", "s", 1), u("ms", "ميلي ثانية", "ms", 0.001), u("min", "دقيقة", "min", 60),
      u("h", "ساعة", "h", 3600), u("d", "يوم", "d", 86400), u("week", "أسبوع", "wk", 604800),
    ],
  },
];

function findCategory(category: string): UnitCategoryDefinition | undefined {
  return UNIT_CATEGORIES.find((definition) => definition.id === category);
}

export function listUnitCategories(): UnitCategoryDefinition[] {
  return [...UNIT_CATEGORIES];
}

export function getCategoryUnits(category: string): UnitDefinition[] {
  return findCategory(category)?.units.slice() ?? [];
}

export interface ConversionResult {
  value: number;
  unitId: string;
  symbol: string;
}

/** Converts a value between two units of the same category (offset-aware). */
export function convertUnit(
  category: string,
  value: number,
  fromUnitId: string,
  toUnitId: string,
): ConversionResult {
  const definition = findCategory(category);
  if (!definition) throw new Error(`فئة وحدات غير معروفة «${category}»`);
  const from = definition.units.find((unit) => unit.id === fromUnitId);
  const to = definition.units.find((unit) => unit.id === toUnitId);
  if (!from || !to) throw new Error("وحدة غير معروفة في هذه الفئة");
  if (!Number.isFinite(value)) throw new Error("القيمة يجب أن تكون رقماً صالحاً");

  let siBase: number;
  if (from.toBase) siBase = from.toBase(value);
  else siBase = value * from.toSI + (from.offset ?? 0);

  let result: number;
  if (to.fromBase) result = to.fromBase(siBase);
  else {
    const inverseOffset = -(to.offset ?? 0) / to.toSI;
    result = (siBase + inverseOffset) / to.toSI;
  }
  return { value: result, unitId: to.id, symbol: to.symbol };
}

/** All conversions from one unit to its category peers (UI list builder). */
export function convertToAllPeers(category: string, value: number, fromUnitId: string): ConversionResult[] {
  const definition = findCategory(category);
  if (!definition) throw new Error(`فئة وحدات غير معروفة «${category}»`);
  return definition.units
    .filter((unit) => unit.id !== fromUnitId)
    .map((unit) => convertUnit(category, value, fromUnitId, unit.id));
}
