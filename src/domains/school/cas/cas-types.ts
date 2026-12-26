/**
 * CAS workbench domain contract (Wave S3-EDGE, Constitution §4/§8). The six
 * symbolic operations, their bilingual human explanations ("what was done")
 * and the graceful failure shape live here — the engine (cas-engine.ts) is the
 * single canonical implementation and the UI renders outcomes verbatim.
 *
 * Honesty rule (docs/08 §1): the engine is a deterministic symbolic algebra
 * wrapper — it never markets itself as "AI" anywhere.
 */

export const CAS_OPERATIONS = [
  "simplify",
  "expand",
  "factor",
  "diff",
  "integrate",
  "solve",
] as const;

export type CasOperation = (typeof CAS_OPERATIONS)[number];

export interface CasOperationMeta {
  id: CasOperation;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
  /** Human explanation of what the engine applied — shown with the result. */
  explanationAr: string;
  explanationEn: string;
  requiresVariable: boolean;
  supportsOrder: boolean;
  acceptsEquations: boolean;
}

export const CAS_OPERATION_META: Readonly<
  Record<CasOperation, CasOperationMeta>
> = {
  simplify: {
    id: "simplify",
    labelAr: "تبسيط",
    labelEn: "Simplify",
    descAr: "جمع الحدود المتشابهة وتقليل الكسور إلى أبسط صورة مقبولة رياضياً.",
    descEn: "Collect like terms and reduce the expression to its simplest accepted form.",
    explanationAr:
      "طبّقنا قواعد الجمع والضرب والقسمة على المقادير الجبرية وألغينا العوامل المشتركة حتى وصل المقادير إلى أبسط صورة مكافئة.",
    explanationEn:
      "Applied algebraic addition, multiplication and cancellation of common factors until the expression reached its simplest equivalent form.",
    requiresVariable: false,
    supportsOrder: false,
    acceptsEquations: false,
  },
  expand: {
    id: "expand",
    labelAr: "فتح الأقواس",
    labelEn: "Expand",
    descAr: "فتح الأقواس وتوزيع الضرب على كل حد داخلها حرفياً.",
    descEn: "Open brackets and distribute every product literally over each term.",
    explanationAr:
      "فتّحنا الأقواس بتوزيع الضرب على كل حد، ورتبنا الناتج تنازلياً في أس المتغير كما يُطلب في امتحانات الثانوية.",
    explanationEn:
      "Expanded the brackets by distributing every factor, then ordered the result by descending power of the variable.",
    requiresVariable: false,
    supportsOrder: false,
    acceptsEquations: false,
  },
  factor: {
    id: "factor",
    labelAr: "التحليل إلى عوامل",
    labelEn: "Factor",
    descAr: "تحليل المقادير إلى حاصل ضرب عوامله الأولية.",
    descEn: "Factor the expression into a product of its prime factors.",
    explanationAr:
      "حللنا المقادير إلى عواملها — الطريق الأسرع لإيجاد الجذور واختصار الكسور الجبرية في المسألة.",
    explanationEn:
      "Decomposed the expression into factors — the fastest route to roots and to cancelling algebraic fractions.",
    requiresVariable: false,
    supportsOrder: false,
    acceptsEquations: false,
  },
  diff: {
    id: "diff",
    labelAr: "الاشتقاق الرمزي",
    labelEn: "Differentiate",
    descAr: "اشتقاق رمزي من الرتبة الأولى أو الثانية بالنسبة للمتغير.",
    descEn: "Symbolic first- or second-order differentiation with respect to a variable.",
    explanationAr:
      "اشتققنا بالنسبة للمتغير المختار طبقاً لقواعد القوة والضرب والقسمة وقاعدة السلسلة؛ اختر الرتبة الثانية لاشتقاق الناتج مرة أخرى.",
    explanationEn:
      "Differentiated with respect to the chosen variable using the power, product, quotient and chain rules; pick order 2 to differentiate the result once more.",
    requiresVariable: true,
    supportsOrder: true,
    acceptsEquations: false,
  },
  integrate: {
    id: "integrate",
    labelAr: "التكامل الرمزي",
    labelEn: "Integrate",
    descAr: "تكامل رمزي غير محدد بالنسبة للمتغير.",
    descEn: "Indefinite symbolic integration with respect to a variable.",
    explanationAr:
      "أوجدنا الدالة الأصلية (المشتقة العكسية) بالنسبة للمتغير؛ ثابت التكامل +C يُفهم ضمنياً في كل تكامل غير محدد فلا تنسَ إضافته في الحل النموذجي.",
    explanationEn:
      "Found the antiderivative with respect to the chosen variable; the constant of integration +C is implied in every indefinite integral, so add it in your model answer.",
    requiresVariable: true,
    supportsOrder: false,
    acceptsEquations: false,
  },
  solve: {
    id: "solve",
    labelAr: "حل المعادلة",
    labelEn: "Solve",
    descAr: "حل المعادلة رمزياً وإرجاع مجموعة الحلول كاملة.",
    descEn: "Solve the equation symbolically and return the complete solution set.",
    explanationAr:
      "حللنا المعادلة رمزياً وأعدنا مجموعة الحلول؛ الحلول المثلثية تظهر بصورة دورية بالشكل العام 2πn، والجذور المركبة تظهر بالوحدة i كما في المنهج.",
    explanationEn:
      "Solved the equation symbolically and returned the solution set; trigonometric solutions appear in periodic general form with 2πn and complex roots appear with the unit i.",
    requiresVariable: true,
    supportsOrder: false,
    acceptsEquations: true,
  },
};

export type CasErrorCode =
  | "empty"
  | "too-long"
  | "forbidden-char"
  | "forbidden-word"
  | "bad-equation"
  | "missing-variable"
  | "bad-variable"
  | "bad-order"
  | "parse-error";

export interface CasRunRequest {
  op: CasOperation;
  /** Expression (or equation for solve) in plain math syntax, e.g. `(x+1)^2`. */
  input: string;
  /** Required for diff / integrate / solve. Single Latin letter. */
  variable?: string;
  /** diff only: 1 or 2. */
  order?: number;
}

export interface CasRunResult {
  ok: true;
  op: CasOperation;
  inputLatex: string;
  resultLatex: string;
  resultText: string;
  explanationAr: string;
  explanationEn: string;
  variable: string | null;
  order: number | null;
}

export interface CasRunFailure {
  ok: false;
  code: CasErrorCode;
  messageAr: string;
  messageEn: string;
}

export type CasRunOutcome = CasRunResult | CasRunFailure;

export function isCasRunFailure(outcome: CasRunOutcome): outcome is CasRunFailure {
  return outcome.ok === false;
}
