/**
 * Deterministic unit conversion helpers for the engineering calculators
 * (Wave W5). This is the ONE canonical conversion implementation
 * (Constitution §4 — no second table may exist anywhere else).
 */

export class UnitConversionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnitConversionError";
  }
}

/**
 * Multiplicative factors: 1 [fromUnit] = factor [familyBaseUnit].
 * Factors are fixed constants — power uses the mechanical horsepower
 * 1 HP = 745.699872 W, pressure uses 1 psi = 6894.757293168361 Pa and
 * 1 US gallon = 3.785411784 L. Changing a factor is a breaking contract
 * change and must be covered by tests/engineering/units.test.ts.
 */
const CONVERSION_FAMILIES: Record<string, Record<string, number>> = {
  power: { W: 1, kW: 1000, HP: 745.699872 },
  pressure: { Pa: 1, kPa: 1000, bar: 100000, psi: 6894.757293168361 },
  length: { mm: 0.001, m: 1 },
  flow: { "m3/s": 60000, "m3/h": 1000 / 60, "L/min": 1, GPM: 3.785411784 },
  force: { N: 1, kN: 1000 },
};

type UnitFamily = keyof typeof CONVERSION_FAMILIES;

const UNIT_INDEX: Record<string, { family: UnitFamily; factor: number }> = {};
for (const [family, units] of Object.entries(CONVERSION_FAMILIES)) {
  for (const [unit, factor] of Object.entries(units)) {
    UNIT_INDEX[unit] = { family: family as UnitFamily, factor };
  }
}

export function isKnownUnit(unit: string): boolean {
  return unit in UNIT_INDEX;
}

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new UnitConversionError(`${label} must be a finite number.`);
  }
}

/**
 * Converts a value between units of the same family. Explicitly rejects
 * NaN/Infinity and incompatible families — never returns NaN silently.
 */
export function convertUnits(value: number, from: string, to: string): number {
  assertFinite(value, "Value");
  const source = UNIT_INDEX[from];
  const target = UNIT_INDEX[to];
  if (!source) throw new UnitConversionError(`Unknown unit: "${from}".`);
  if (!target) throw new UnitConversionError(`Unknown unit: "${to}".`);
  if (source.family !== target.family) {
    throw new UnitConversionError(
      `Incompatible units "${from}" and "${to}" (${source.family} vs ${target.family}).`,
    );
  }
  return (value * source.factor) / target.factor;
}

// ── Named helpers used by calculators/tests (thin, canonical wrappers) ──

export function toWatts(value: number, from: "W" | "kW" | "HP"): number {
  return convertUnits(value, from, "W");
}

export function toPascals(value: number, from: "Pa" | "kPa" | "bar" | "psi"): number {
  return convertUnits(value, from, "Pa");
}

export function toMeters(value: number, from: "mm" | "m"): number {
  return convertUnits(value, from, "m");
}

export function toNewtons(value: number, from: "N" | "kN"): number {
  return convertUnits(value, from, "N");
}

export function toCubicMetersPerHour(
  value: number,
  from: "m3/s" | "m3/h" | "L/min" | "GPM",
): number {
  return convertUnits(value, from, "m3/h");
}

export function toLitersPerMinute(
  value: number,
  from: "m3/s" | "m3/h" | "L/min" | "GPM",
): number {
  return convertUnits(value, from, "L/min");
}

// ── Temperature (offset-based, handled separately from factor families) ──

const ABSOLUTE_ZERO_OFFSET = 273.15;

export function celsiusToKelvin(celsius: number): number {
  assertFinite(celsius, "Temperature");
  return celsius + ABSOLUTE_ZERO_OFFSET;
}

export function kelvinToCelsius(kelvin: number): number {
  assertFinite(kelvin, "Temperature");
  return kelvin - ABSOLUTE_ZERO_OFFSET;
}
