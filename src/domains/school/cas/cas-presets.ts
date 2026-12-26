/**
 * Ready-to-run preset expressions for the CAS workbench (Wave S3-EDGE).
 * Every preset is a real Thanaweya Amma or engineering-flavoured case with a
 * one-line human note about what the operation teaches. Presets run through
 * the same validated engine — no bypass path exists.
 */

import type { CasOperation } from "./cas-types";

export interface CasPreset {
  id: string;
  op: CasOperation;
  input: string;
  variable?: string;
  order?: number;
  labelAr: string;
  labelEn: string;
  noteAr: string;
  noteEn: string;
}

export const CAS_PRESETS: readonly CasPreset[] = [
  {
    id: "cancel-fraction",
    op: "simplify",
    input: "(x^2-1)/(x-1)",
    labelAr: "اختصار كسر جبري",
    labelEn: "Cancel an algebraic fraction",
    noteAr: "حلّل البسط فرق مربعين ثم ألغِ العامل المشترك مع المقام.",
    noteEn: "Factor the difference of squares, then cancel the common factor.",
  },
  {
    id: "perfect-square",
    op: "expand",
    input: "(2x-3)^2",
    labelAr: "المربع الكامل",
    labelEn: "Perfect square",
    noteAr: "لاحظ الحد الأوسط 12x — أشهر فخ في امتحان فتح الأقواس.",
    noteEn: "Watch the middle term 12x — the classic expansion trap.",
  },
  {
    id: "factor-quadratic",
    op: "factor",
    input: "x^2-5*x+6",
    labelAr: "تحليل ثلاثي حدود",
    labelEn: "Factor a quadratic",
    noteAr: "الجذران 2 و3 — تحقق أنهما مجموعهما 5 وحاصل ضربهما 6.",
    noteEn: "Roots 2 and 3 — verify their sum is 5 and product is 6.",
  },
  {
    id: "cubes-difference",
    op: "factor",
    input: "x^3-1",
    labelAr: "الفرق بين مكعبين",
    labelEn: "Difference of cubes",
    noteAr: "الناتج (x-1)(x^2+x+1) — القاعدة التي تنقذ أسئلة التحليل.",
    noteEn: "The result (x-1)(x^2+x+1) — the rule that saves factoring questions.",
  },
  {
    id: "product-rule",
    op: "diff",
    input: "x*sin(x)",
    variable: "x",
    labelAr: "قاعدة الضرب",
    labelEn: "Product rule",
    noteAr: "المشتقة = الأول × مشتقة الثاني + الثاني × مشتقة الأول.",
    noteEn: "Derivative = first × derivative of second + second × derivative of first.",
  },
  {
    id: "chain-rule",
    op: "diff",
    input: "sin(2*x)",
    variable: "x",
    labelAr: "قاعدة السلسلة",
    labelEn: "Chain rule",
    noteAr: "مشتقة الدالة الداخلية 2 تضرب مشتقة الدالة الخارجية.",
    noteEn: "The inner derivative 2 multiplies the outer derivative.",
  },
  {
    id: "velocity-to-acceleration",
    op: "diff",
    input: "3*t^2+2*t",
    variable: "t",
    order: 1,
    labelAr: "من السرعة إلى التسارع",
    labelEn: "Velocity to acceleration",
    noteAr: "معادلة سرعة متحرك؛ اشتقاقها بالنسبة للزمن يعطي التسارع اللحظي.",
    noteEn: "A velocity equation; differentiating with respect to time gives instantaneous acceleration.",
  },
  {
    id: "second-order",
    op: "diff",
    input: "x^3-6*x^2+4",
    variable: "x",
    order: 2,
    labelAr: "المشتقة الثانية والانقلاب",
    labelEn: "Second derivative & inflection",
    noteAr: "ضع الناتج = 0 لإيجاد نقطة الانقلاب — سؤال امتحانات متكرر.",
    noteEn: "Set the result to zero to find the inflection point — a recurring exam question.",
  },
  {
    id: "power-integral",
    op: "integrate",
    input: "x^2+3*x",
    variable: "x",
    labelAr: "تكامل قاعدة القوة",
    labelEn: "Power-rule integral",
    noteAr: "ارفع الأس واحداً واقسم عليه، وأضف +C في الحل النموذجي.",
    noteEn: "Raise the power by one, divide by it, and add +C in the model answer.",
  },
  {
    id: "trig-integral",
    op: "integrate",
    input: "sin(x)",
    variable: "x",
    labelAr: "تكامل دالة مثلثية",
    labelEn: "Trigonometric integral",
    noteAr: "تكامل جيب الزاوية هو نفي جيب التمام — احفظ الجدول الأساسي.",
    noteEn: "The integral of sine is minus cosine — memorise the basic table.",
  },
  {
    id: "solve-linear",
    op: "solve",
    input: "2*x+7=3*x-5",
    variable: "x",
    labelAr: "معادلة خطية",
    labelEn: "Linear equation",
    noteAr: "اجمع الحروف في طرف والأرقام في الطرف المقابل ثم اقسم.",
    noteEn: "Collect the letters on one side, numbers on the other, then divide.",
  },
  {
    id: "complex-roots",
    op: "solve",
    input: "x^2+4=0",
    variable: "x",
    labelAr: "جذور مركبة",
    labelEn: "Complex roots",
    noteAr: "الجذور 2i و-2i بالوحدة المركبة i — درس العدد المركب كاملاً.",
    noteEn: "Roots 2i and -2i with the imaginary unit i — the complex-number lesson in one call.",
  },
];
