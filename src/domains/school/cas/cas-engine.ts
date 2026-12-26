/**
 * Canonical CAS engine (Wave S3-EDGE) — a strict, validated wrapper around
 * the deterministic symbolic algebra library `nerdamer` (the ONLY new
 * dependency of this wave). Zero `eval()` / `new Function()` in our code:
 * the user string is validated character-by-character and token-by-token
 * BEFORE it ever reaches the parser, and the parser's own thrown errors are
 * converted into graceful bilingual failures — never surfaced raw.
 *
 * All six operations are pure functions: same input → same output, always.
 */

import nerdamer from "nerdamer";
import {
  CAS_OPERATION_META,
  type CasErrorCode,
  type CasRunFailure,
  type CasRunOutcome,
  type CasRunRequest,
} from "./cas-types";

// ─────────────────────────── Guards ───────────────────────────

/** Hard length guard — a Thanaweya expression never needs more than this. */
export const CAS_MAX_INPUT_LENGTH = 220;

/** Single-character whitelist: digits, Latin letters and safe math symbols. */
const ALLOWED_CHARS = /^[0-9a-zA-Z+\-*/^().,=!% ]+$/;

/** Reserved constants (not valid differentiation/integration variables). */
const RESERVED_TOKENS = new Set(["pi", "e", "i"]);

/** Function names the parser may call — everything else is rejected. */
const ALLOWED_FUNCTIONS = new Set([
  "sqrt", "sin", "cos", "tan", "sec", "csc", "cot",
  "asin", "acos", "atan", "sinh", "cosh", "tanh",
  "ln", "log", "exp", "abs",
]);

function failure(code: CasErrorCode, messageAr: string, messageEn: string): CasRunFailure {
  return { ok: false, code, messageAr, messageEn };
}

/** Splits the input into alphabetic tokens and single-letter variables. */
function scanTokens(input: string): { variables: Set<string>; functions: Set<string> } {
  const variables = new Set<string>();
  const functions = new Set<string>();
  const tokenRegex = /[a-zA-Z]+/g;
  let match = tokenRegex.exec(input);
  while (match !== null) {
    const token = match[0];
    const before = input[match.index - 1];
    const after = input[match.index + token.length];
    if (token.length === 1) {
      variables.add(token);
    } else if (after === "(" && (before === undefined || !/[a-zA-Z0-9]/.test(before))) {
      functions.add(token);
    } else if (!RESERVED_TOKENS.has(token)) {
      functions.add(token); // multi-letter word used as a value/unknown → validate below
    }
    match = tokenRegex.exec(input);
  }
  return { variables, functions };
}

export interface CasValidationContext {
  /** true when the operation accepts `lhs=rhs` (solve). */
  acceptsEquations: boolean;
  variable?: string;
  order?: number;
}

/**
 * Full pre-parse validation: length guard, character whitelist, function-name
 * whitelist, equation shape and variable/order sanity. Returns a failure or
 * null (valid). Exported for direct unit testing.
 */
export function validateCasInput(raw: string, context: CasValidationContext): CasRunFailure | null {
  const input = raw.trim();
  if (input.length === 0) {
    return failure("empty", "اكتب مقداراً جبرياً أولاً — الخانة فاضية.", "Write an expression first — the input is empty.");
  }
  if (input.length > CAS_MAX_INPUT_LENGTH) {
    return failure(
      "too-long",
      `المقدار أطول من الحد المسموح (${CAS_MAX_INPUT_LENGTH} حرفاً). قسّمه إلى خطوات أصغر.`,
      `The input exceeds the ${CAS_MAX_INPUT_LENGTH}-character limit. Split it into smaller steps.`,
    );
  }
  if (!ALLOWED_CHARS.test(input)) {
    return failure(
      "forbidden-char",
      "يوجد رمز غير مسموح؛ استخدم الأرقام والحروف اللاتينية والعمليات + - * / ^ والأقواس فقط.",
      "A disallowed character was found; use digits, Latin letters, + - * / ^ and brackets only.",
    );
  }
  const equationCount = (input.match(/=/g) ?? []).length;
  if (equationCount > 1) {
    return failure(
      "bad-equation",
      "توجد إشارة = أكثر من مرة؛ المعادلة لها طرفان فقط.",
      "More than one '=' was found; an equation has exactly two sides.",
    );
  }
  if (equationCount === 1 && !context.acceptsEquations) {
    return failure(
      "bad-equation",
      "هذه العملية تقبل مقادير جبرية فقط — احذف إشارة = أو انتقل إلى وضع حل المعادلة.",
      "This operation accepts expressions only — remove the '=' or switch to the solve operation.",
    );
  }
  const { functions } = scanTokens(input);
  for (const fn of functions) {
    if (!ALLOWED_FUNCTIONS.has(fn)) {
      return failure(
        "forbidden-word",
        `الرمز «${fn}» غير معروف في هذه الأداة؛ الدوال المتاحة: sqrt, sin, cos, tan, ln, log, exp, abs وغيرها من القائمة.`,
        `Unknown symbol "${fn}"; available functions: sqrt, sin, cos, tan, ln, log, exp, abs and the rest of the list.`,
      );
    }
  }
  if (context.variable !== undefined) {
    const variable = context.variable.trim();
    if (!/^[a-z]$/.test(variable)) {
      return failure(
        "bad-variable",
        "المتغير يجب أن يكون حرفاً لاتينياً واحداً (x, y, t ...).",
        "The variable must be a single Latin letter (x, y, t, ...).",
      );
    }
    if (RESERVED_TOKENS.has(variable)) {
      return failure(
        "bad-variable",
        "لا يمكن الاشتقاق أو التكامل بالنسبة للثوابت المحجوزة (pi, e, i).",
        "Differentiation/integration with respect to reserved constants (pi, e, i) is not allowed.",
      );
    }
    // Single-letter containment (no \b boundaries: `2x` must count as `x`).
    if (!input.includes(variable)) {
      return failure(
        "missing-variable",
        `المقدار لا يحتوي على المتغير «${variable}»؛ اختر المتغير الصحيح أو عدّل المقدار.`,
        `The expression does not contain the variable "${variable}"; choose the right variable or edit the expression.`,
      );
    }
  }
  if (context.order !== undefined) {
    const order = context.order;
    if (!Number.isInteger(order) || (order !== 1 && order !== 2)) {
      return failure(
        "bad-order",
        "رتبة الاشتقاق يجب أن تكون 1 أو 2 فقط كما في المنهج.",
        "The differentiation order must be 1 or 2 only.",
      );
    }
  }
  return null;
}

// ─────────────────────────── LaTeX helpers ───────────────────────────

/**
 * nerdamer's runtime expressions expose `toTeX()`, but the shipped type
 * union omits it for some entity variants — cast once, guarded, here.
 */
function toTeXSafe(expression: { toString(): string }): string {
  const candidate = expression as { toTeX?: () => string };
  if (typeof candidate.toTeX === "function") {
    try {
      return candidate.toTeX();
    } catch {
      // fall through to plain text
    }
  }
  return expression.toString();
}

/** LaTeX for one plain expression side; falls back to escaped text. */
function expressionLatex(side: string): string {
  try {
    return toTeXSafe(nerdamer(side));
  } catch {
    return side;
  }
}

/** LaTeX for the raw input, equations rendered side-by-side. */
function inputLatex(raw: string): string {
  const parts = raw.split("=");
  return parts.map((side) => expressionLatex(side.trim())).join(" = ");
}

/** LaTeX for the nerdamer result, tolerating set-like solution output. */
function resultLatexOf(expression: ReturnType<typeof nerdamer>): string {
  return toTeXSafe(expression);
}

// ─────────────────────────── Engine ───────────────────────────

/**
 * Runs one symbolic operation. Never throws: every path returns a
 * `CasRunOutcome`, and parser internals never leak to the learner.
 */
export function runCasOperation(request: CasRunRequest): CasRunOutcome {
  const meta = CAS_OPERATION_META[request.op];
  const input = request.input.trim();

  const validationFailure = validateCasInput(input, {
    acceptsEquations: meta.acceptsEquations,
    variable: meta.requiresVariable ? request.variable : undefined,
    order: meta.supportsOrder ? request.order : undefined,
  });
  if (validationFailure) return validationFailure;

  const variable = request.variable?.trim();
  if (meta.requiresVariable && !variable) {
    return failure(
      "missing-variable",
      "اختر المتغير أولاً (x افتراضياً) قبل تنفيذ العملية.",
      "Choose a variable first (x by default) before running the operation.",
    );
  }
  const order = meta.supportsOrder ? (request.order ?? 1) : undefined;

  let call: string;
  switch (request.op) {
    case "simplify":
      call = `simplify(${input})`;
      break;
    case "expand":
      call = `expand(${input})`;
      break;
    case "factor":
      call = `factor(${input})`;
      break;
    case "diff":
      call = order === 2 ? `diff(${input}, ${variable}, 2)` : `diff(${input}, ${variable})`;
      break;
    case "integrate":
      call = `integrate(${input}, ${variable})`;
      break;
    case "solve":
      call = `solve(${input}, ${variable})`;
      break;
  }

  let expression: ReturnType<typeof nerdamer>;
  try {
    expression = nerdamer(call);
  } catch {
    return failure(
      "parse-error",
      "لم نستطع قراءة الصيغة؛ تأكد من توازن الأقواس وصحة العمليات مثل 2*x بدلاً من 2**.",
      "The syntax could not be parsed; check balanced brackets and valid operators such as 2*x.",
    );
  }

  const resultText = expression.toString().trim();
  if (resultText.length === 0) {
    return failure(
      "parse-error",
      "لم يُنتج المحرك ناتجاً؛ جرّب صيغة أبسط.",
      "The engine produced no output; try a simpler expression.",
    );
  }

  return {
    ok: true,
    op: request.op,
    inputLatex: inputLatex(input),
    resultLatex: resultLatexOf(expression),
    resultText,
    explanationAr: meta.explanationAr,
    explanationEn: meta.explanationEn,
    variable: variable ?? null,
    order: order ?? null,
  };
}
