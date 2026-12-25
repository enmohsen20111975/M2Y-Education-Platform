/**
 * Educational infographics (Wave SCHOOL-SIMS-ARMY) — chart models ported from
 * the staged `infographics.ts` (ComparisonItem / ProcessStep / CircleSegment /
 * TimelineEvent) with curated Arabic-first entries supporting the lab chapters.
 */
import type { Infographic } from "./types";

export const INFOGRAPHICS: readonly Infographic[] = [
  {
    id: "info-photoelectric-timeline",
    titleAr: "رحلة اكتشاف التأثير الكهروضوئي",
    relatedSimId: "sim-physics-modern-1",
    kind: "timeline",
    timeline: {
      events: [
        { yearAr: "1887", titleAr: "هرتز يلاحظ الشرار", descriptionAr: "لاحظ هرتز أن الضوء يقذف شرارات من سطح فلز — الظاهرة بلا تفسير." },
        { yearAr: "1902", titleAr: "لينارد يقيس الطاقة", descriptionAr: "اكتشف أن طاقة الإلكترونات لا تعتمد على شدة الضوء بل على لونه — لغز يهزم الفيزياء الموجية." },
        { yearAr: "1905", titleAr: "أينشتاين يفسر بالكوانتا", descriptionAr: "افترض أن الضوء فوتونات طاقة hf: انبعاث لحظي وشروط تردد — نوبل 1921." },
        { yearAr: "1916", titleAr: "ميليكان يقيس بدقة", descriptionAr: "أثبت تجريبًا معادلة أينشتاين وقس ثابت بلانك بدقة — نظرية الكوانتا ترسخت." },
      ],
    },
  },
  {
    id: "info-ohm-materials",
    titleAr: "مقارنة الموصلات وفق المقاومة النوعية",
    relatedSimId: "sim-physics-electricity-1",
    kind: "comparison",
    comparison: {
      showValues: true,
      items: [
        { labelAr: "الفضة", value1: 1.6, value2: 100, label1: "ρ (نانو أوم·م)", label2: "نسبة التوصيلية" },
        { labelAr: "النحاس", value1: 1.7, value2: 94, label1: "ρ (نانو أوم·م)", label2: "نسبة التوصيلية" },
        { labelAr: "الألومنيوم", value1: 2.8, value2: 61, label1: "ρ (نانو أوم·م)", label2: "نسبة التوصيلية" },
        { labelAr: "الحديد", value1: 10, value2: 17, label1: "ρ (نانو أوم·م)", label2: "نسبة التوصيلية" },
        { labelAr: "النيكون (ألياف)", value1: 100, value2: 2, label1: "ρ (نانو أوم·م)", label2: "نسبة التوصيلية" },
      ],
    },
  },
  {
    id: "info-kirchhoff-steps",
    titleAr: "خطوات حل شبكة كيرشوف",
    relatedSimId: "sim-physics-circuit-2",
    kind: "process",
    process: {
      steps: [
        { step: 1, titleAr: "سمِّ التيارات", descriptionAr: "اختر اتجاهًا افتراضيًا لكل فرع؛ الاتجاه الخاطئ يعني قيمة سالبة فقط." },
        { step: 2, titleAr: "طبّق قانون العقدة", descriptionAr: "مجموع الداخل = مجموع الخارج عند كل عقدة (حفظ الشحنة)." },
        { step: 3, titleAr: "طبّق قانون الحلقة", descriptionAr: "Σε = ΣIR في كل مسار مغلق باتجاه ثابت." },
        { step: 4, titleAr: "حل المتزامنتين", descriptionAr: "بالتعويض أو قاعدة كرامر؛ ثم تحقق بإعادة القيم في قانون العقدة." },
      ],
    },
  },
  {
    id: "info-rlc-resonance",
    titleAr: "ماذا يحدث عند تردد الرنين؟",
    relatedSimId: "sim-physics-electricity-4",
    kind: "process",
    process: {
      steps: [
        { step: 1, titleAr: "تحت الرنين", descriptionAr: "X_C > X_L: الدائرة سعوية والتيار يسبق الجهد." },
        { step: 2, titleAr: "عند الرنين f₀", descriptionAr: "X_L = X_C: الممانعة = R فقط والتيار أقصاه والطور صفر." },
        { step: 3, titleAr: "فوق الرنين", descriptionAr: "X_L > X_C: الدائرة حاثية والجهد يسبق التيار." },
        { step: 4, titleAr: "أثر معامل Q", descriptionAr: "Q أعلى يعني منحنى رنين أنحف — انتقائية أعلى في ضبط المذياع." },
      ],
    },
  },
  {
    id: "info-gates-universe",
    titleAr: "من البوابات إلى الكمبيوتر",
    relatedSimId: "sim-physics-digital-1",
    kind: "comparison",
    comparison: {
      showValues: true,
      items: [
        { labelAr: "بوابة NAND في رقاقة معالج حديث", value1: 60, value2: 2, label1: "٪ من الترانزستورات", label2: "عدد البوابات لبناء NOT" },
        { labelAr: "أضواء الغرفة المنزلية (OR)", value1: 2, value2: 1, label1: "عدد المفاتيح", label2: "بوابة منطقية مكافئة" },
        { labelAr: "مقارن XOR الثنائي", value1: 12, value2: 9, label1: "ترانزستور CMOS تقريبًا", label2: "ترانزستور بأساليب حديثة" },
        { labelAr: "المجمع (Half Adder)", value1: 1, value2: 1, label1: "بوابة XOR", label2: "بوابة AND" },
      ],
    },
  },
  {
    id: "info-argand-anatomy",
    titleAr: "تشريح العدد المركب على مستوى أرجاند",
    relatedSimId: "sim-math-complex-1",
    kind: "circle",
    circle: {
      segments: [
        { labelAr: "الجزء الحقيقي a", value: 3, color: "#2563eb", descriptionAr: "الإسقاط على المحور الأفقي" },
        { labelAr: "الجزء التخيلي b", value: 4, color: "#7c3aed", descriptionAr: "الإسقاط على المحور الرأسي" },
        { labelAr: "المقياس |z| = 5", value: 5, color: "#17855c", descriptionAr: "طول المتجه من المبدأ" },
        { labelAr: "السعة θ ≈ 53.1°", value: 53, color: "#d97706", descriptionAr: "الزاوية مع المحور الحقيقي الموجب" },
      ],
    },
  },
  {
    id: "info-derivative-meaning",
    titleAr: "معاني المشتقة الثلاثة",
    relatedSimId: "sim-math-calculus-1",
    kind: "process",
    process: {
      steps: [
        { step: 1, titleAr: "هندسيًا", descriptionAr: "ميل المماس لمنحنى الدالة عند النقطة." },
        { step: 2, titleAr: "فيزيائيًا", descriptionAr: "معدل التغير اللحظي: السرعة مشتقة الموضع." },
        { step: 3, titleAr: "جبريًا", descriptionAr: "نهاية ناتج القسمة Δy/Δx عندما Δx تؤول للصفر." },
        { step: 4, titleAr: "تطبيقيًا", descriptionAr: "دراسة الصعود والهبوط والقيم العظمى والصغرى." },
      ],
    },
  },
  {
    id: "info-vector-tools",
    titleAr: "عدد القياسي أم الاتجاهي؟",
    relatedSimId: "sim-math-vectors-1",
    kind: "comparison",
    comparison: {
      showValues: true,
      items: [
        { labelAr: "الكتلة والزمن والطاقة", value1: 1, value2: 0, label1: "عدد قياسي (قيمة فقط)", label2: "يحتاج اتجاهًا" },
        { labelAr: "السرعة والقوة والعجلة", value1: 1, value2: 3, label1: "قيمة", label2: "مركبات اتجاهية في الفضاء" },
        { labelAr: "الضرب القياسي ينتج", value1: 1, value2: 0, label1: "عددًا (مقياسًا)", label2: "متجهًا" },
        { labelAr: "الضرب الاتجاهي ينتج", value1: 1, value2: 1, label1: "متجهًا عموديًا على الاثنين", label2: "ولها معنى مقياسًا" },
      ],
    },
  },
];

/** Finds an infographic by id (undefined-safe for the UI). */
export function findInfographic(id: string): Infographic | undefined {
  return INFOGRAPHICS.find((info) => info.id === id);
}

/** Infographics linked to a given simulation id. */
export function infographicsForSim(simId: string): readonly Infographic[] {
  return INFOGRAPHICS.filter((info) => info.relatedSimId === simId);
}
