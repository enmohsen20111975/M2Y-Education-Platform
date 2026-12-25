import { z } from "zod";
import type {
  CalculatorDefinition,
  CalculatorIssueDetail,
  CalculatorRunError,
  CalculatorRunOutcome,
} from "./types";

/**
 * Generic Zod-validated calculator runner (Wave W5 — the ONE execution path
 * for every calculator; Constitution §4). Flow:
 *   1. shape/type validation via Zod (strict — rejects unknown fields, NaN,
 *      Infinity and non-number types explicitly),
 *   2. explicit min/max range validation per field,
 *   3. deterministic solver execution,
 *   4. explicit finiteness check on outputs.
 * Every failure returns a structured Arabic-first error — never a silent one.
 */

function buildInputsSchema(definition: CalculatorDefinition): z.ZodType<Record<string, number>> {
  const shape: Record<string, z.ZodType<number>> = {};
  for (const field of definition.inputFields) {
    shape[field.key] = z.number().finite();
  }
  return z.object(shape).strict();
}

function invalidInputError(details: CalculatorIssueDetail[]): CalculatorRunError {
  return {
    code: "INVALID_INPUT",
    messageAr:
      "مدخلات غير صالحة: يجب أن تكون كل القيم أرقاماً محدودة (بدون NaN أو Infinity) وبأسماء حقول معروفة.",
    details,
  };
}

function mapZodIssues(error: z.ZodError): CalculatorIssueDetail[] {
  return error.issues.map((issue) => {
    const field = issue.path.length > 0 ? String(issue.path[0]) : undefined;
    return {
      field,
      reason: issue.message,
    };
  });
}

function rangeCheck(
  definition: CalculatorDefinition,
  inputs: Record<string, number>,
): CalculatorRunError | null {
  const details: CalculatorIssueDetail[] = [];
  for (const field of definition.inputFields) {
    const value = inputs[field.key];
    if (value < field.min || value > field.max) {
      details.push({
        field: field.key,
        value,
        min: field.min,
        max: field.max,
        reason: `القيمة خارج المدى المسموح [${field.min}, ${field.max}] ${field.unit}.`,
      });
    }
  }
  if (details.length === 0) return null;
  return {
    code: "OUT_OF_RANGE",
    messageAr: "أحد المدخلات خارج المدى الهندسي المسموح به للحاسبة.",
    details,
  };
}

function finiteOutputsCheck(
  definition: CalculatorDefinition,
  outputs: Record<string, number>,
): CalculatorRunError | null {
  const details: CalculatorIssueDetail[] = [];
  for (const key of Object.keys(outputs)) {
    const value = outputs[key];
    if (!Number.isFinite(value)) {
      details.push({ field: key, reason: `المخرج "${key}" ليس رقماً محدودة (${String(value)}).` });
    }
  }
  if (details.length === 0) return null;
  return {
    code: "SOLVER_FAILED",
    messageAr: "أنتج الحل قيماً غير محدودة — تم رفض النتيجة صراحةً (لا قيم وهمية).",
    details,
  };
}

/** Runs one calculator definition through the canonical validated pipeline. */
export function runCalculator(
  definition: CalculatorDefinition,
  rawInputs: unknown,
): CalculatorRunOutcome {
  const parsed = buildInputsSchema(definition).safeParse(rawInputs);
  if (!parsed.success) {
    return { ok: false, error: invalidInputError(mapZodIssues(parsed.error)) };
  }
  const inputs = parsed.data as Record<string, number>;

  const rangeError = rangeCheck(definition, inputs);
  if (rangeError) return { ok: false, error: rangeError };

  let outputs: Record<string, number>;
  try {
    outputs = definition.solve(inputs);
  } catch (error) {
    return {
      ok: false,
      error: {
        code: "SOLVER_FAILED",
        messageAr: "فشل الحل الحسابي وتم رفضه صراحةً — لا نتائج مزورة.",
        details: [
          {
            reason: error instanceof Error ? error.message : "خطأ حسابي غير معروف.",
          },
        ],
      },
    };
  }

  const finiteError = finiteOutputsCheck(definition, outputs);
  if (finiteError) return { ok: false, error: finiteError };

  return {
    ok: true,
    result: {
      slug: definition.slug,
      discipline: definition.discipline,
      inputs,
      outputs,
      equations: definition.equations,
      ranAt: new Date().toISOString(),
    },
  };
}
