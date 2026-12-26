/**
 * Bilingual chrome labels for the CAS workbench route (`/school/labs/cas`).
 * The shell copy files are owned elsewhere, so this route owns its canonical
 * AR/EN dictionary (same pattern as the cheatsheets studio labels).
 */

export interface CasChromeLabels {
  badge: string;
  title: string;
  subtitle: string;
  breadcrumbSchool: string;
  breadcrumbLabs: string;
  inputLabel: string;
  inputPlaceholder: string;
  inputAria: string;
  keypadLabel: string;
  keypadHint: string;
  operationLabel: string;
  variableLabel: string;
  variableHint: string;
  orderLabel: string;
  order1: string;
  order2: string;
  runButton: string;
  clearButton: string;
  insertFromKeypad: string;
  presetsTitle: string;
  presetsHint: string;
  tryPreset: string;
  resultTitle: string;
  resultInput: string;
  resultOutput: string;
  resultPlain: string;
  whatHappened: string;
  errorTitle: string;
  solvedFor: string;
  solvedOrder2: string;
  solvedOrder1: string;
  copyHint: string;
  engineNote: string;
  hintBar: string;
}

export const CAS_LABELS: Readonly<Record<"ar" | "en", CasChromeLabels>> = {
  ar: {
    badge: "مختبر الجبر الرمزي",
    title: "آلة الجبر الرمزي — CAS Workbench",
    subtitle:
      "اكتب المقدار أو المعادلة بالكيبورد الرياضي أو من اللوحة المرئية، واختر العملية: تبسيط، فتح أقواس، تحليل، اشتقاق من الرتبة الأولى أو الثانية، تكامل، أو حل معادلة — والناتج يظهر بصيغة KaTeX مع شرح عربي لما تم عمله بالضبط، كما يُطلب في نموذج إجابة الثانوية.",
    breadcrumbSchool: "الثانوية العامة",
    breadcrumbLabs: "المعامل التفاعلية",
    inputLabel: "المقدار أو المعادلة",
    inputPlaceholder: "مثال: (x^2-1)/(x-1) أو x^2-5*x+6=0",
    inputAria: "خانة إدخال المقدار الرياضي",
    keypadLabel: "اللوحة الرياضية المرئية",
    keypadHint: "اضغط أي زر لإدراجه في موضع المؤشر داخل الخانة.",
    operationLabel: "العملية الرمزية",
    variableLabel: "المتغير",
    variableHint: "اختر الحرف الذي يشتق أو يُحل بالنسبة له.",
    orderLabel: "رتبة الاشتقاق",
    order1: "الرتبة الأولى",
    order2: "الرتبة الثانية",
    runButton: "نفّذ العملية",
    clearButton: "تفريغ",
    insertFromKeypad: "إدراج من اللوحة",
    presetsTitle: "أمثلة جاهزة من منهج الثانوية والهندسة",
    presetsHint: "اضغط أي مثال ليعمل فوراً — 12 حالة مختارة من أسئلة حقيقية.",
    tryPreset: "جرّب",
    resultTitle: "الناتج الرمزي",
    resultInput: "المدخل كما فُهم",
    resultOutput: "الناتج",
    resultPlain: "النص الحسابي",
    whatHappened: "ماذا فعل المحرك؟",
    errorTitle: "تعذّر تنفيذ العملية",
    solvedFor: "حل بالنسبة للمتغير",
    solvedOrder2: "اشتقاق من الرتبة الثانية",
    solvedOrder1: "اشتقاق من الرتبة الأولى",
    copyHint: "الناتج حتمي 100% من محرك الجبر الرمزي — بلا اتصال بأي خدمة خارجية.",
    engineNote: "محرك جبر رمزي حتمي يعمل بالكامل داخل المتصفح.",
    hintBar: "قسمة تُكتب بالشكل / والأس بالشكل ^ والضرب بنجمة * عند اللبس.",
  },
  en: {
    badge: "Symbolic Algebra Lab",
    title: "CAS Workbench — Symbolic Algebra",
    subtitle:
      "Type an expression or equation with the keyboard or the visual math keypad, then pick an operation: simplify, expand, factor, first/second-order differentiation, integration, or equation solving — the result renders in crisp KaTeX with a plain-language explanation of exactly what the engine applied.",
    breadcrumbSchool: "Thanaweya Amma",
    breadcrumbLabs: "Active-Learning Labs",
    inputLabel: "Expression or equation",
    inputPlaceholder: "e.g. (x^2-1)/(x-1) or x^2-5*x+6=0",
    inputAria: "Math expression input",
    keypadLabel: "Visual math keypad",
    keypadHint: "Click any key to insert it at the cursor position.",
    operationLabel: "Symbolic operation",
    variableLabel: "Variable",
    variableHint: "Pick the letter to differentiate, integrate or solve for.",
    orderLabel: "Derivative order",
    order1: "First order",
    order2: "Second order",
    runButton: "Run operation",
    clearButton: "Clear",
    insertFromKeypad: "Insert from keypad",
    presetsTitle: "Ready-made curriculum & engineering examples",
    presetsHint: "Click any example to run it instantly — 12 hand-picked real cases.",
    tryPreset: "Try",
    resultTitle: "Symbolic result",
    resultInput: "Input as understood",
    resultOutput: "Result",
    resultPlain: "Plain form",
    whatHappened: "What did the engine apply?",
    errorTitle: "Operation failed",
    solvedFor: "Solved for",
    solvedOrder2: "Second-order differentiation",
    solvedOrder1: "First-order differentiation",
    copyHint: "The result is 100% deterministic from a symbolic algebra engine — no external service involved.",
    engineNote: "A deterministic symbolic algebra engine running fully in your browser.",
    hintBar: "Write division as /, powers as ^, and use * for multiplication when in doubt.",
  },
};
