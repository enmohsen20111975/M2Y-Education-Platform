/**
 * Canonical calculator contract helpers (shared engineering core, ready for
 * Wave 5). Pure, domain-agnostic: typed input schema, validation, unit-aware
 * formatting and equation rendering. Every Wave-5 calculator tool must define
 * itself with these primitives — no domain-specific duplicated engines.
 */

export type CalculatorFieldType = "number" | "select";

export type CalculatorUnit = {
  /** Canonical unit symbol, e.g. "mm", "bar", "kW". */
  symbol: string;
  /** Arabic display name for the unit. */
  nameAr: string;
};

export interface CalculatorNumberField {
  kind: "number";
  key: string;
  labelAr: string;
  labelEn?: string;
  unit?: CalculatorUnit;
  min?: number;
  max?: number;
  /** finite step for fine inputs; defaults to "any". */
  step?: number;
  required?: boolean;
  defaultValue?: number;
  helperTextAr?: string;
}

export interface CalculatorSelectField {
  kind: "select";
  key: string;
  labelAr: string;
  labelEn?: string;
  options: Array<{ value: string; labelAr: string; labelEn?: string }>;
  defaultValue?: string;
  required?: boolean;
  helperTextAr?: string;
}

export type CalculatorField = CalculatorNumberField | CalculatorSelectField;

export type CalculatorValue = number | string;

export type CalculatorValues = Record<string, CalculatorValue>;

export interface CalculatorOutputField {
  key: string;
  labelAr: string;
  labelEn?: string;
  unit?: CalculatorUnit;
  /** number of decimals to display; defaults to 2. */
  precision?: number;
}

export interface CalculatorResult {
  outputs: Array<CalculatorOutputField & { value: number }>;
  /** Canonical equation rows rendered under the results (formula + substitution). */
  equations: CalculatorEquationRow[];
  /** Machine-readable output values for save/export hooks. */
  values: Record<string, number>;
}

export interface CalculatorEquationRow {
  formula: string;
  substituted: string;
  result?: string;
}

export interface CalculatorDefinition {
  slug: string;
  titleAr: string;
  titleEn?: string;
  descriptionAr?: string;
  fields: CalculatorField[];
  /** Pure compute function — never calls network/DB. */
  compute: (values: CalculatorValues) => CalculatorResult;
  /** Minimum number of significant outputs for smoke tests. */
  category?: string;
}

// ─────────────────────────── Validation ───────────────────────────

export interface CalculatorInputErrors {
  /** field key -> Arabic error message (empty object when valid). */
  errors: Record<string, string>;
  /** Parsed numeric values for the compute call. */
  parsed: CalculatorValues;
  isValid: boolean;
}

function parseNumberField(field: CalculatorNumberField, raw: CalculatorValue | undefined): string | null {
  const isBlank = raw === undefined || raw === null || raw === "" ;
  if (isBlank) return field.required === false ? null : `${field.labelAr}: القيمة مطلوبة`;
  const value = typeof raw === "string" ? Number(raw.replace(/,/g, "")) : raw;
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return `${field.labelAr}: يجب إدخال رقم صحيح`;
  }
  if (field.min !== undefined && value < field.min) {
    return `${field.labelAr}: الحد الأدنى ${field.min}`;
  }
  if (field.max !== undefined && value > field.max) {
    return `${field.labelAr}: الحد الأقصى ${field.max}`;
  }
  return null;
}

function validateSelectField(field: CalculatorSelectField, raw: CalculatorValue | undefined): string | null {
  const isBlank = raw === undefined || raw === null || raw === "";
  if (isBlank) return field.required === false ? null : `${field.labelAr}: القيمة مطلوبة`;
  const exists = field.options.some((option) => option.value === raw);
  if (!exists) return `${field.labelAr}: الخيار غير معروف`;
  return null;
}

/**
 * Validates raw form values against the field schema. Returns per-field Arabic
 * errors plus the parsed values (numbers coerced) ready for compute().
 */
export function validateCalculatorInput(
  fields: readonly CalculatorField[],
  raw: CalculatorValues,
): CalculatorInputErrors {
  const errors: Record<string, string> = {};
  const parsed: CalculatorValues = {};
  for (const field of fields) {
    const value = raw[field.key];
    if (field.kind === "number") {
      const error = parseNumberField(field, value);
      if (error) {
        errors[field.key] = error;
        continue;
      }
      const isBlank = value === undefined || value === null || value === "";
      if (!isBlank) {
        parsed[field.key] = typeof value === "string" ? Number(value.replace(/,/g, "")) : (value as number);
      }
    } else {
      const error = validateSelectField(field, value);
      if (error) {
        errors[field.key] = error;
        continue;
      }
      const isBlank = value === undefined || value === null || value === "";
      if (!isBlank) parsed[field.key] = value as string;
    }
  }
  return { errors, parsed, isValid: Object.keys(errors).length === 0 };
}

/** Builds the initial (default) values map from the field schema. */
export function defaultCalculatorValues(fields: readonly CalculatorField[]): CalculatorValues {
  const values: CalculatorValues = {};
  for (const field of fields) {
    if (field.kind === "number") {
      values[field.key] = field.defaultValue ?? "";
    } else {
      values[field.key] = field.defaultValue ?? field.options[0]?.value ?? "";
    }
  }
  return values;
}

// ─────────────────────────── Formatting ───────────────────────────

/** Formats a number with fixed precision and thousands separators. */
export function formatCalcNumber(value: number, precision = 2): string {
  if (!Number.isFinite(value)) return "—";
  return value.toLocaleString("en-US", {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
}

/** Formats a numeric output together with its unit symbol, RTL-friendly. */
export function formatWithUnit(value: number, unit: CalculatorUnit | undefined, precision = 2): string {
  const number = formatCalcNumber(value, precision);
  return unit ? `${number} ${unit.symbol}` : number;
}

/** Renders an output row (label + formatted value) for result tables. */
export function formatOutputRow(
  output: CalculatorOutputField & { value: number },
): { labelAr: string; labelEn?: string; display: string } {
  return {
    labelAr: output.labelAr,
    labelEn: output.labelEn,
    display: formatWithUnit(output.value, output.unit, output.precision ?? 2),
  };
}

/** Builds a substituted equation row, e.g. formula "P = F / A". */
export function buildEquationRow(
  formula: string,
  substituted: string,
  result?: string,
): CalculatorEquationRow {
  return { formula, substituted, result };
}

/**
 * Serializes a calculator run for the Wave-5 save/export contract
 * (ToolRun.inputJson / outputJson). Pure JSON — no fake success states.
 */
export function serializeCalculatorRun(
  definition: Pick<CalculatorDefinition, "slug">,
  values: CalculatorValues,
  result: CalculatorResult,
): { toolSlug: string; inputJson: string; outputJson: string } {
  return {
    toolSlug: definition.slug,
    inputJson: JSON.stringify(values),
    outputJson: JSON.stringify({ outputs: result.outputs, values: result.values, equations: result.equations }),
  };
}
