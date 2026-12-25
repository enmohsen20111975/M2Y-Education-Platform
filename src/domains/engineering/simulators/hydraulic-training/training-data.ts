/**
 * Bilingual interactive training modules (Wave SIM-PLC-ARMY) — the educational
 * structure of the 12 staged hydraulic/PLC lessons
 * (`staging-sources/sim-plc-ref/hydraulic/*.tsx`) extracted into clean typed
 * data for Arabic-first training cards. Pure data, zero dependencies.
 */

export type LessonInteractiveKind =
  | "pascal"
  | "cylinder"
  | "relief"
  | "pneumatics"
  | "pump-efficiency"
  | null;

export interface InteractiveParam {
  key: string;
  labelAr: string;
  min: number;
  max: number;
  step: number;
  default: number;
  unit: string;
}

export interface LessonInteractive {
  kind: Exclude<LessonInteractiveKind, null>;
  params: readonly InteractiveParam[];
}

export interface TrainingLesson {
  id: string;
  order: number;
  /** Source lesson file in the staged reference (traceability). */
  sourceFile: string;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  /** Key teaching points (Arabic-first). */
  keyPointsAr: readonly string[];
  formulaAr?: string;
  /** Null for read-only lessons without a live widget. */
  interactive: LessonInteractive | null;
}

const PASCAL: LessonInteractive = {
  kind: "pascal",
  params: [
    { key: "force1", labelAr: "القوة المطبقة F₁", min: 1, max: 100, step: 1, default: 10, unit: "نيوتن" },
    { key: "area1", labelAr: "مساحة المكبس الصغير A₁", min: 1, max: 10, step: 0.5, default: 1, unit: "سم²" },
    { key: "area2", labelAr: "مساحة المكبس الكبير A₂", min: 1, max: 50, step: 1, default: 10, unit: "سم²" },
  ],
};

const CYLINDER: LessonInteractive = {
  kind: "cylinder",
  params: [
    { key: "flowLpm", labelAr: "معدل التدفق", min: 2, max: 40, step: 1, default: 12, unit: "لتر/دقيقة" },
    { key: "boreCm", labelAr: "قطر المكبس", min: 2, max: 12, step: 0.5, default: 6, unit: "سم" },
    { key: "strokeCm", labelAr: "طول الشوط", min: 10, max: 100, step: 5, default: 40, unit: "سم" },
  ],
};

const RELIEF: LessonInteractive = {
  kind: "relief",
  params: [
    { key: "setBar", labelAr: "ضبط صمام التنفيس", min: 20, max: 210, step: 5, default: 80, unit: "بار" },
    { key: "systemBar", labelAr: "ضغط النظام", min: 0, max: 210, step: 5, default: 60, unit: "بار" },
  ],
};

const PNEUMATICS: LessonInteractive = {
  kind: "pneumatics",
  params: [
    { key: "pressureBar", labelAr: "ضغط الهواء", min: 1, max: 10, step: 0.5, default: 6, unit: "بار" },
    { key: "boreCm", labelAr: "قطر أسطوانة الهواء", min: 2, max: 20, step: 1, default: 8, unit: "سم" },
  ],
};

const PUMP_EFFICIENCY: LessonInteractive = {
  kind: "pump-efficiency",
  params: [
    { key: "inputKw", labelAr: "القدرة الميكانيكية الداخلة", min: 1, max: 30, step: 0.5, default: 11, unit: "كيلوواط" },
    { key: "efficiency", labelAr: "الكفاءة الحجمية-الميكانيكية", min: 40, max: 95, step: 1, default: 85, unit: "٪" },
  ],
};

/** The 12 staged lessons in teaching order (Arabic-first). */
export const TRAINING_LESSONS: readonly TrainingLesson[] = [
  {
    id: "pascals-law",
    order: 1,
    sourceFile: "PascalsLaw.tsx",
    titleAr: "قانون باسكال: مضاعفة القوة",
    titleEn: "Pascal's Law: Force Multiplication",
    summaryAr:
      "الضغط المطبَّق على سائل محصور غير قابل للانضغاط ينتقل بالتساوي إلى كل نقاط السائل؛ فإذا زادت مساحة المكبس الثاني تتضاعف القوة الناتجة بنفس النسبة — أساس كل المعدات الهيدروليكية.",
    keyPointsAr: [
      "الضغط P = F / A متساوٍ في كل نقاط السائل المحصور.",
      "قوة الخرج تُضاعَف بنسبة المساحتين: F₂ = P × A₂.",
      "المكسب في القوة يُقابَل بخسارة في المسافة (الحجم متحفظ).",
    ],
    formulaAr: "P = F₁ / A₁ = F₂ / A₂",
    interactive: PASCAL,
  },
  {
    id: "basic-circuit",
    order: 2,
    sourceFile: "BasicCircuit.tsx",
    titleAr: "بناء الدائرة الهيدروليكية الأساسية",
    titleEn: "Building a Basic Circuit",
    summaryAr:
      "الدائرة الأساسية تتكون من خزان ومضخة وصمام أمان وصمام توجيه ومحرك تشغيل (أسطوانة) مع أنابيب موصولة بشكل مغلق؛ فهم مسار الزيت من الخزان عائدًا إليه هو مفتاح قراءة أي دائرة.",
    keyPointsAr: [
      "المضخة لا تصنع ضغطًا بل تخلق تدفقًا؛ المقاومة هي التي تولّد الضغط.",
      "صمام الأمان يحمي الدائرة من الضغط الزائد دائمًا على مجرى الخروج.",
      "الصمام التوجيهي يحدد اتجاه حركة الأسطوانة وموضع التوقف.",
    ],
    interactive: null,
  },
  {
    id: "cylinder-animation",
    order: 3,
    sourceFile: "CylinderAnimation.tsx",
    titleAr: "كيف تعمل الأسطوانة ذي الفعّين",
    titleEn: "How a Double-Acting Cylinder Works",
    summaryAr:
      "الأسطوانة ذي الفعّين تُنشَّط بالزيت من الجهتين: زيت الضغط يدفع المكبس في اتجاه، والزيت في الجهة المقابلة يعود للخزان عبر الصمام التوجيهي؛ وسرعة المكبس تتناسب مع التدفق عكسيًا مع المساحة.",
    keyPointsAr: [
      "السرعة v = التدفق ÷ مساحة المكبس الفعلية.",
      "الجهة ذات القضيب لها مساحة فعّالة أصغر ⇒ سرعة عودة أعلى وقوة أقل.",
      "زمن الشوط = الشوط ÷ السرعة، ويحدد إنتاجية الآلة.",
    ],
    formulaAr: "v = Q / A",
    interactive: CYLINDER,
  },
  {
    id: "pump-principles",
    order: 4,
    sourceFile: "HydraulicPumpPrinciples.tsx",
    titleAr: "مبادئ المضخات الهيدروليكية",
    titleEn: "Hydraulic Pump Principles",
    summaryAr:
      "أربع عائلات من المضخات الإزاحية الموجب: الترس (بسيطة ومتينة)، الريشة (هدوء وثبات)، المكابس (ضغوط عالية ودقة)، واللولب (تدفق متصل بلا نبض) — ولكلٍّ منحنى كفاءة وضجيج وسعر مختلف.",
    keyPointsAr: [
      "الإزاحة cc/rev × سرعة الدوران = التدفق النظري.",
      "الكفاءة الحجمية تتراجع مع تآكل الفراغات الداخلية (الملائمات).",
      "القدرة الهيدروليكية = ضغط × تدفق ÷ كفاءة المضخة.",
    ],
    formulaAr: "Q = V_d × n × η_v",
    interactive: PUMP_EFFICIENCY,
  },
  {
    id: "valve-types",
    order: 5,
    sourceFile: "ValveTypes.tsx",
    titleAr: "أنواع الصمامات التوجيهية",
    titleEn: "Directional Valve Types",
    summaryAr:
      "الصمامات التوجيهية تُوصف بعدد المنافذ والمواضع (مثل 4/3): مركز مغلقة يحبس الأسطوانة، ومركز عائم يسمح بالانزلاق، ومركز تمرير يفرغ الضغط للخزان — اختيار المركز يحدد سلوك التوقف والسلامة.",
    keyPointsAr: [
      "الرمز 4/3 يعني 4 منافذ و3 مواضع تشغيل.",
      "مركز مغلقة (Closed Center) يحفظ الضغط ويوقف الأسطوانة تمامًا.",
      "مركز تمرير (Tandem) يخفّض استهلاك الطاقة في وضع الانتظار.",
    ],
    interactive: null,
  },
  {
    id: "pressure-valves",
    order: 6,
    sourceFile: "PressureValvesExplained.tsx",
    titleAr: "صمامات الضغط: التنفيس والتخفيض",
    titleEn: "Pressure Control Valves",
    summaryAr:
      "صمام التنفيس يفتح عند ضبط الضغط ليعيد الزيت للخزان ويحمي المضخة، وصمام التخفيض يمنح فرعًا ثانويًا ضغطًا أقل ثابتًا، وصمام التتابع يرتب ترتيب الحركات في الدائرة.",
    keyPointsAr: [
      "لا يتدفق شيء عبر صمام التنفيس إلا إذا تجاوز الضغط الضبط.",
      "فارق الضغط على الصمام عند التفتيح = حرارة مهدرة في الخزان.",
      "صمام التخفيض يثبت ضغط الفرع مهما ارتفع ضغط المصدر (ضمن المدى).",
    ],
    formulaAr: "P_loss = (P_system − P_crack) × Q",
    interactive: RELIEF,
  },
  {
    id: "series-parallel",
    order: 7,
    sourceFile: "SeriesParallel.tsx",
    titleAr: "الدوائر التسلسلية والتوازية",
    titleEn: "Series & Parallel Circuits",
    summaryAr:
      "في التسلسل تتحرك الأسطوانات بالتتابع (حركة واحدة تفتح الطريق للثانية)، وفي التوازن تتحرك الأقل ضغطًا أولًا؛ فهم ذلك يحدد تزامن الآلات وترتيب خطواتها في المناولة الأوتوماتيكية.",
    keyPointsAr: [
      "التسلسل يفرض ترتيبًا منطقيًا للحركات (قفل ثم ضغط مثلًا).",
      "التوازن يعطي حركة مستقلة لكن الأسطوانات تنافس على التدفق.",
      "موازن الضغط بين الفروع يتم بصمامات تخفيض أو مقسمات تدفق.",
    ],
    interactive: null,
  },
  {
    id: "relay-logic",
    order: 8,
    sourceFile: "RelayLogic.tsx",
    titleAr: "منطق المراتب الكهربائية",
    titleEn: "Electrical Relay Logic",
    summaryAr:
      "قبل PLCs كانت دوائر التحكم تُبنى بمراتيب وملفات ومماسات: تثبيت ذاتي، تتابع زمني بمؤقتات، وتشابك أمان بين الاتجاهات — كل مفاهيم السلم (Ladder) الحديثة وُلدت هنا.",
    keyPointsAr: [
      "التثبيت الذاتي: مماس موازٍ لزر البدء يحفظ تشغيل الملف.",
      "التشابك: مماس NC من ملف الاتجاه الآمن يمنع الاشتعال المزدوج.",
      "المؤقتات المراتبية أنتجت تأخيرات التحكم قبل عصر البرمجة.",
    ],
    interactive: null,
  },
  {
    id: "plc-integration",
    order: 9,
    sourceFile: "PlcIntegration.tsx",
    titleAr: "تحكم PLC في الأنظمة الهيدروليكية",
    titleEn: "PLC Control of Hydraulics",
    summaryAr:
      "قراءات المضخة والمستوى والضغط تدخل PLC كمداخل رقمية/تماثلية، ومنطق السلم يقود الصمامات عبر مخارج ترانزستورية؛ وربط المحاكيين (السلم + الهيدروليكا) هو جوهر المختبر هنا.",
    keyPointsAr: [
      "Q0.x يقود ملف صمام توجيهي، وI0.x يقرأ مفاتيح المستوى والضغط.",
      "التأخير الزمني بين المخرج والاستجابة الميكانيكية يجب احتسابه.",
      "حلقة HMI تغلق بعرض الحالة وإتاحة التدخل اليدوي الآمن.",
    ],
    interactive: null,
  },
  {
    id: "safety-circuit",
    order: 10,
    sourceFile: "SafetyCircuit.tsx",
    titleAr: "دائرة السلامة والتوقف الطارئ",
    titleEn: "Safety Circuit & E-Stop",
    summaryAr:
      "دائرة الأمان تُبنى بمبدأ «البطاقة المعمِّقة»: زر طوارئ وحارس مكتشفان في مسار NC يغذّي مرتب أمان؛ فأي قطع سلك يُقرأ كحالة خطر ويُقطع التمكين فورًا لا كحالة تشغيل.",
    keyPointsAr: [
      "الأزرار الطارئة توصَّل NC لا NO — القطع يعني الخطر.",
      "الحارس مغلق + الطوارئ سليم ⇒ إذن التشغيل فقط حينها.",
      "الفشل الآمن (Fail-Safe) يفرض إعادة تأكيد يدوية بعد كل توقف.",
    ],
    interactive: null,
  },
  {
    id: "reading-schematics",
    order: 11,
    sourceFile: "ReadingSchematics.tsx",
    titleAr: "قراءة المخططات والرموز ISO 1219",
    titleEn: "Reading Schematics (ISO 1219)",
    summaryAr:
      "الرمز الموحد يلخّص كل عنصر: الدائرة مضخة، والمثلث اتجاه التدفق، والمربعات مواضع الصمام، والخطوط المتصلة مجاري تشغيل والمنقّطة تصريف — التمرين على ترقيم المنافذ يكشف مسار الزيت في أي مخطط.",
    keyPointsAr: [
      "ترقيم المنافذ 1=مصدر، 2/4=استخدام، 3/5=تصريف، 12/14=تحكم.",
      "الأسهم داخل المربعات تُظهر المسار النشط في كل موضع.",
      "مخطط القوى يُقرأ من أعلى (الضغط) إلى أسفل (الخزان).",
    ],
    interactive: null,
  },
  {
    id: "pneumatics-101",
    order: 12,
    sourceFile: "Pneumatics101.tsx",
    titleAr: "مقدمة الهوائيات (Pneumatics 101)",
    titleEn: "Pneumatics vs. Hydraulics",
    summaryAr:
      "الهواء المضغوط مرن وسريع ونظيف ورخيص لكن ضغطه التشغيلي منخفض (6–8 بار) وتحكمه الدقيق أصعب؛ الهيدروليكا تمنح قوى هائلة وتحكمًا صارمًا مقابل تكلّفة وصيانة أعلى — والاختيار هندسي لا أذواقي.",
    keyPointsAr: [
      "قوة أسطوانة هوائية F = الضغط × المساحة (ضغوط منخفضة).",
      "الهواء قابل للانضغاط ⇒ حركة أقل صرامة وثباتًا.",
      "التكامل النموذجي: هوائيات للحركات السريعة، هيدروليكا للقوى العالية.",
    ],
    formulaAr: "F = P × A",
    interactive: PNEUMATICS,
  },
];

/** Hydraulic component glossary (from HydraulicComponentDefinitions.js). */
export interface GlossaryEntry {
  id: string;
  nameAr: string;
  nameEn: string;
  symbolAr: string;
  descriptionAr: string;
}

export const COMPONENT_GLOSSARY: readonly GlossaryEntry[] = [
  { id: "tank", nameAr: "الخزان", nameEn: "Reservoir", symbolAr: "مستطيل مفتوح", descriptionAr: "يخزن الزيت ويبرد ويسبّ الشوائب؛ سعة وفُتحات تنفس مصمّمة." },
  { id: "pump", nameAr: "المضخة", nameEn: "Pump", symbolAr: "دائرة بسهم خارج", descriptionAr: "تحول الطاقة الميكانيكية إلى تدفق زيت؛ أنواع ترس/ريشة/مكابس/لولب." },
  { id: "relief", nameAr: "صمام الأمان", nameEn: "Relief Valve", symbolAr: "سهم مائل ونابض", descriptionAr: "يحد الضغط الأعلى بإعادة الزيت للخزان عند التجاوز." },
  { id: "directional", nameAr: "الصمام التوجيهي", nameEn: "Directional Valve", symbolAr: "مربعات بأسهم", descriptionAr: "يوجه الزيت للجهة المطلوبة ويحدد موضع التوقف بالمركز." },
  { id: "cylinder", nameAr: "الأسطوانة الهيدروليكية", nameEn: "Actuator Cylinder", symbolAr: "مستطيل بمكبس", descriptionAr: "تحول الضغط لقوة وحركة خطية بفعّين أو فعّ واحد." },
  { id: "motor", nameAr: "المحرك الهيدروليكي", nameEn: "Hydraulic Motor", symbolAr: "دائرة بسهمين", descriptionAr: "تحول التدفق إلى دوران مستمر للعجلات أو البراميل." },
  { id: "filter", nameAr: "المرشح", nameEn: "Filter", symbolAr: "معين متقطع", descriptionAr: "يحرس النظام من الجسيمات؛ صيانته تمنع 70٪ من الأعطال." },
  { id: "accumulator", nameAr: "المجمّع", nameEn: "Accumulator", symbolAr: "شكل بيضاوي مُعبّأ", descriptionAr: "يخزن طاقة مضغوطة لامتصاص الصدمات ودعم الذروات." },
];

/** Finds a lesson by id (undefined-safe for the UI). */
export function findLesson(id: string): TrainingLesson | undefined {
  return TRAINING_LESSONS.find((lesson) => lesson.id === id);
}
