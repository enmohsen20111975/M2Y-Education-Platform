/**
 * The interactive simulation registry (Wave SCHOOL-SIMS-ARMY) — ten Thanaweya
 * chapters (6 physics + 4 math) modeled on the staged reference registry style
 * (sim ids & lesson mapping), each with slider params, a KaTeX formula, an SVG
 * visualization kind and an Arabic takeaway. Pure data; computations live in
 * `calc-helpers.ts`.
 */
import type { InteractiveSimulation } from "./types";

export const SIMULATIONS: readonly InteractiveSimulation[] = [
  {
    id: "sim-physics-electricity-1",
    lessonId: "lesson-physics-ohm",
    titleAr: "قانون أوم وتوصيل المقاومات",
    titleEn: "Ohm's Law & Resistor Networks",
    descriptionAr:
      "غيّر الجهد والمقاومات وشاهد التيار والقدرة، وبدّل بين التوصيل التسلسلي والتوازي لتكتشف لماذا يُقاس التوازي بتقسيم التيار.",
    subject: "physics",
    category: "experiment",
    formulaLatex: "I = \\dfrac{V}{R_{eq}} \\qquad P = V \\cdot I",
    params: [
      { key: "voltageV", labelAr: "الجهد V", min: 1, max: 220, step: 1, default: 12, unit: "فولت" },
      { key: "r1", labelAr: "المقاومة R₁", min: 1, max: 100, step: 1, default: 10, unit: "أوم" },
      { key: "r2", labelAr: "المقاومة R₂", min: 1, max: 100, step: 1, default: 20, unit: "أوم" },
    ],
    choices: [
      {
        key: "mode",
        labelAr: "نوع التوصيل",
        options: ["series", "parallel"],
        default: "series",
      },
    ],
    viz: "resistors",
    takeawayAr:
      "التسلسل يجمع المقاومات فيزيد المقاومة الكلية ويقل التيار، والتوازي يجعل المقاومة الكلية أصغر من أصغر مقاومة — لذا توزع المقابس المنزلية على التوازي.",
  },
  {
    id: "sim-physics-circuit-2",
    lessonId: "lesson-physics-kirchhoff",
    titleAr: "قانونا كيرشوف في شبكة حلقتين",
    titleEn: "Kirchhoff's Two-Loop Circuit",
    descriptionAr:
      "شبكة كلاسيكية بمولّدين وثلاث مقاومات: عيّن القوى الدافعة والمقاومات وشاهد التيارات الثلاثة محسوبة بقاعدة كرامر خطوة بخطوة.",
    subject: "physics",
    category: "calculator",
    formulaLatex: "\\sum I_{in} = \\sum I_{out} \\qquad \\sum \\varepsilon = \\sum I R",
    params: [
      { key: "emf1V", labelAr: "المولد الأول E₁", min: 1, max: 24, step: 0.5, default: 10, unit: "فولت" },
      { key: "emf2V", labelAr: "المولد الثاني E₂", min: 1, max: 24, step: 0.5, default: 6, unit: "فولت" },
      { key: "r1", labelAr: "المقاومة R₁", min: 1, max: 20, step: 0.5, default: 4, unit: "أوم" },
      { key: "r2", labelAr: "المقاومة R₂", min: 1, max: 20, step: 0.5, default: 6, unit: "أوم" },
      { key: "r3", labelAr: "R₃ (الفرع المشترك)", min: 1, max: 20, step: 0.5, default: 2, unit: "أوم" },
    ],
    viz: "kirchhoff",
    takeawayAr:
      "قانون العقدة يحفظ الشحنة وقانون الحلقة يحفظ الطاقة؛ حل المعادلتين المتزامنتين بقاعدة كرامر يعطي التيارات الثلاثة بدقة.",
  },
  {
    id: "sim-physics-electromagnetism-3",
    lessonId: "lesson-physics-faraday",
    titleAr: "التأثير المغناطيسي والحث عند فاراداي",
    titleEn: "Faraday's Electromagnetic Induction",
    descriptionAr:
      "ملف يدور في مجال مغناطيسي: عيّن عدد اللفات وشدة المجال والمساحة وسرعة الدوران وزاوية البدء وشاهد القمة المستحثة وشدة الفيض.",
    subject: "physics",
    category: "experiment",
    formulaLatex: "\\Phi = B A \\cos\\theta \\qquad \\varepsilon_{peak} = N B A \\omega",
    params: [
      { key: "turnsN", labelAr: "عدد اللفات N", min: 1, max: 500, step: 1, default: 100, unit: "لفة" },
      { key: "fluxBT", labelAr: "شدة المجال B", min: 0.01, max: 2, step: 0.01, default: 0.5, unit: "تسلا" },
      { key: "areaM2", labelAr: "مساحة الملف A", min: 0.01, max: 1, step: 0.01, default: 0.2, unit: "م²" },
      { key: "omega", labelAr: "السرعة الزاوية ω", min: 1, max: 100, step: 1, default: 50, unit: "راد/ث" },
      { key: "angleDeg", labelAr: "الزاوية θ", min: 0, max: 90, step: 1, default: 0, unit: "درجة" },
    ],
    viz: "faraday",
    takeawayAr:
      "الموجه المغير هو سرعة تغير الفيض لا قيمة الفيض نفسها: مضاعفة ω أو N أو B تضاعف القمة المستحثة فورًا — هذا هو مبدأ المولدات.",
  },
  {
    id: "sim-physics-electricity-4",
    lessonId: "lesson-physics-rlc",
    titleAr: "دائرة RLC والرنين الكهربي",
    titleEn: "Series RLC Resonance",
    descriptionAr:
      "غيّر التردد ومكونات الدائرة وشاهد المفاعلتين X_L و X_C والممانعة وزاوية الطور، وحدد تردد الرنين الذي يتساوى عنده المفاعلان.",
    subject: "physics",
    category: "visualization",
    formulaLatex: "Z = \\sqrt{R^2 + (X_L - X_C)^2} \\qquad f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}",
    params: [
      { key: "rOhm", labelAr: "المقاومة R", min: 1, max: 100, step: 1, default: 10, unit: "أوم" },
      { key: "lH", labelAr: "الملف L", min: 0.01, max: 1, step: 0.01, default: 0.1, unit: "هنري" },
      { key: "cF", labelAr: "المكثف C", min: 1e-6, max: 100e-6, step: 1e-6, default: 10e-6, unit: "فاراد" },
      { key: "freqHz", labelAr: "التردد f", min: 10, max: 500, step: 5, default: 100, unit: "هرتز" },
    ],
    viz: "rlc",
    takeawayAr:
      "عند الرنين X_L = X_C فتكون الممانعة أضعف ما يمكن (= R) والتيار أقصاه — نفس مبدأ ضبط أجهزة الراديو، ومعامل الجودة Q يقيس حدّة الرنين.",
  },
  {
    id: "sim-physics-modern-1",
    lessonId: "lesson-physics-photoelectric",
    titleAr: "التأثير الكهروضوئي وأينشتاين",
    titleEn: "The Photoelectric Effect",
    descriptionAr:
      "اختر الفلز وطول الموجة وشاهد طاقة الفوتون والحد الأعلى لطاقة الإلكترون الخارج، ولماذا يفشل الموجي وتنقذ نظرية الكوانتا.",
    subject: "physics",
    category: "experiment",
    formulaLatex: "E = \\dfrac{h c}{\\lambda} \\qquad KE_{max} = h f - \\varphi",
    params: [
      { key: "wavelengthNm", labelAr: "طول الموجة λ", min: 200, max: 800, step: 5, default: 400, unit: "نانومتر" },
    ],
    choices: [
      {
        key: "metal",
        labelAr: "الفلز (دالة الشغل φ)",
        options: ["sodium", "potassium", "calcium", "zinc", "copper"],
        default: "sodium",
      },
    ],
    viz: "photoelectric",
    takeawayAr:
      "انبعاث الإلكترون يتوقف على التردد لا شدة الضوء: إذا كان E أقل من φ لا إلكترون خارجًا مهما زادت الشدة — الدليل الحاسم على طبيعة الفوتون.",
  },
  {
    id: "sim-physics-digital-1",
    lessonId: "lesson-physics-logic-gates",
    titleAr: "البوابات المنطقية الرقمية",
    titleEn: "Digital Logic Gates",
    descriptionAr:
      "بدّل المدخلين A و B وشاهد خرج كل بوابة من AND و OR و NOT و NAND و NOR و XOR لحظيًا مع جدول الحقيقة الكامل.",
    subject: "physics",
    category: "experiment",
    formulaLatex: "XOR = A \\oplus B \\qquad NAND = \\overline{A \\cdot B}",
    params: [],
    choices: [
      { key: "inputA", labelAr: "المدخل A", options: ["0", "1"], default: "0" },
      { key: "inputB", labelAr: "المدخل B", options: ["0", "1"], default: "0" },
    ],
    viz: "gates",
    takeawayAr:
      "كل الدوائر الرقمية تُبنى من هذه البوابات: XOR يكتشف الاختلاف بين المدخلين، وNOT مع AND يصنع NAND وهي بوابة الكون في الرقائق.",
  },
  {
    id: "sim-math-calculus-1",
    lessonId: "lesson-math-derivative",
    titleAr: "ميل المماس والمشتقة",
    titleEn: "Tangent Slope & the Derivative",
    descriptionAr:
      "اختر الدالة وحرّك نقطة التماس x₀ وشاهد المماس يرسم نفسه والمشتقة العددية تتطابق مع القيمة التحليلية.",
    subject: "math",
    category: "visualization",
    formulaLatex: "f'(x_0) = \\lim_{h \\to 0} \\dfrac{f(x_0+h) - f(x_0-h)}{2h}",
    params: [
      { key: "x0", labelAr: "نقطة التماس x₀", min: -3, max: 3, step: 0.1, default: 1, unit: "" },
    ],
    choices: [
      {
        key: "kind",
        labelAr: "الدالة f(x)",
        options: ["square", "cubic", "sine", "inverse"],
        default: "square",
      },
    ],
    viz: "tangent",
    takeawayAr:
      "المشتقة هي ميل المماس لحظة بلحظة: الموجبة دالة صاعدة والسالبة هابطة والصفرية قمة أو قاع — أساس كل تحليل الدوال.",
  },
  {
    id: "sim-math-calculus-5",
    lessonId: "lesson-math-integral",
    titleAr: "التكامل المحدد والمساحة تحت المنحنى",
    titleEn: "Definite Integral & Area",
    descriptionAr:
      "حدّد طرفي التكامل وشاهد مستطيلات ريمان تملأ المساحة والقيمة العددية تلتقي مع الناتج التحليلي بدقة سيمبسون.",
    subject: "math",
    category: "visualization",
    formulaLatex: "\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum f(x_i)\\,\\Delta x",
    params: [
      { key: "a", labelAr: "الطرف الأدنى a", min: 0, max: 4, step: 0.25, default: 0, unit: "" },
      { key: "b", labelAr: "الطرف الأعلى b", min: 1, max: 5, step: 0.25, default: 2, unit: "" },
    ],
    choices: [
      {
        key: "kind",
        labelAr: "الدالة f(x)",
        options: ["square", "cubic", "sine", "inverse"],
        default: "square",
      },
    ],
    viz: "riemann",
    takeawayAr:
      "التكامل المحدد هو مجموع مساحات مستطيلات تتناهى رقتها: قاعدة سيمبسون بـ1000 مجال تعطي دقة تفوق المتوقعة يدويًا.",
  },
  {
    id: "sim-math-complex-1",
    lessonId: "lesson-math-argand",
    titleAr: "الأعداد المركبة على مستوى أرجاند",
    titleEn: "Argand Plane & Complex Numbers",
    descriptionAr:
      "حرّك الجزء الحقيقي والتخيلي وشاهد النقطة والمقياس والسعة والمترافق — كل قواعد الجبر التخيلي في رسمة واحدة.",
    subject: "math",
    category: "visualization",
    formulaLatex: "|z| = \\sqrt{a^2 + b^2} \\qquad \\theta = \\tan^{-1}\\!\\dfrac{b}{a}",
    params: [
      { key: "real", labelAr: "الجزء الحقيقي a", min: -5, max: 5, step: 0.5, default: 3, unit: "" },
      { key: "imag", labelAr: "الجزء التخيلي b", min: -5, max: 5, step: 0.5, default: 4, unit: "" },
    ],
    viz: "argand",
    takeawayAr:
      "العدد المركب متجه في المستوى: المقياس طوله والسعة زاويته، والمترافق انعكاسه حول المحور الحقيقي — وضربه i دوران 90 درجة.",
  },
  {
    id: "sim-math-vectors-1",
    lessonId: "lesson-math-vectors",
    titleAr: "المتجهات في الفضاء",
    titleEn: "Vectors in Space",
    descriptionAr:
      "غيّر مركبات المتجهين في الفضاء وشاهد أطوالهما وحاصل الضرب القياسي والزاوية بينهما — من العمودية إلى التوازي.",
    subject: "math",
    category: "calculator",
    formulaLatex: "\\vec{u} \\cdot \\vec{v} = u_x v_x + u_y v_y + u_z v_z = |\\vec{u}||\\vec{v}|\\cos\\theta",
    params: [
      { key: "ux", labelAr: "المركبة x للمتجه u", min: -5, max: 5, step: 1, default: 1, unit: "" },
      { key: "uy", labelAr: "المركبة y للمتجه u", min: -5, max: 5, step: 1, default: 2, unit: "" },
      { key: "uz", labelAr: "المركبة z للمتجه u", min: -5, max: 5, step: 1, default: 2, unit: "" },
      { key: "vx", labelAr: "المركبة x للمتجه v", min: -5, max: 5, step: 1, default: 2, unit: "" },
      { key: "vy", labelAr: "المركبة y للمتجه v", min: -5, max: 5, step: 1, default: 1, unit: "" },
      { key: "vz", labelAr: "المركبة z للمتجه v", min: -5, max: 5, step: 1, default: -1, unit: "" },
    ],
    viz: "vectors",
    takeawayAr:
      "الضرب القياسي صفر ⇒ المتجهان عموديان؛ والزاوية بين المتجهين هي مفتاح إثبات التعامد والاستقامة في الهندسة الفراغية.",
  },
];

/** All simulations in showcase order (physics then math as authored). */
export function listSimulations(): readonly InteractiveSimulation[] {
  return SIMULATIONS;
}

/** Filters by subject; undefined returns everything. */
export function filterSimulations(subject?: "physics" | "math"): readonly InteractiveSimulation[] {
  return subject ? SIMULATIONS.filter((sim) => sim.subject === subject) : SIMULATIONS;
}

/** Finds a simulation by id, or undefined-safe for the UI. */
export function findSimulation(id: string): InteractiveSimulation | undefined {
  return SIMULATIONS.find((sim) => sim.id === id);
}

/** Default parameter values snapshot for a simulation. */
export function defaultValues(sim: InteractiveSimulation): Record<string, number> {
  const values: Record<string, number> = {};
  for (const param of sim.params) values[param.key] = param.default;
  return values;
}

/** Default choice snapshot (first-choice default of each choice group). */
export function defaultChoices(sim: InteractiveSimulation): Record<string, string> {
  const choices: Record<string, string> = {};
  for (const choice of sim.choices ?? []) choices[choice.key] = choice.default;
  return choices;
}
