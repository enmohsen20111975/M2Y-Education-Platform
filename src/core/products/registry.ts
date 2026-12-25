export type ProductId = "certifications" | "engineering" | "school";

export interface ProductDefinition {
  id: ProductId;
  href: string;
  priority: 1 | 2 | 3;
  badgeAr: string;
  titleAr: string;
  titleEn: string;
  descriptionAr: string;
  highlightsAr: string[];
  monetizationModelAr: string;
}

/**
 * Canonical registry of the three commercial verticals (Constitution §7 & §8).
 * Ordered by launch priority: CMRP Certifications -> Engineering Tools -> School.
 */
export const PRODUCTS: readonly ProductDefinition[] = [
  {
    id: "certifications",
    href: "/certifications",
    priority: 1,
    badgeAr: "الأولوية الأولى — منتج مدفوع",
    titleAr: "الشهادات المهنية (CMRP)",
    titleEn: "Professional Certifications",
    descriptionAr:
      "مسار احترافي متكامل لاجتياز شهادة CMRP يضم خطط الدراسة، بنوك الأسئلة الموثقة، والامتحانات التجريبية وتحليل الأداء.",
    highlightsAr: ["بنك أسئلة CMRP مصفى بدون تكرار", "امتحانات تجريبية وتصحيح فوري", "تحليل نقاط القوة والضعف"],
    monetizationModelAr: "باقة مدفوعة / اشتراك محدد المدة",
  },
  {
    id: "engineering",
    href: "/engineering",
    priority: 2,
    badgeAr: "الأولوية الثانية — Freemium + Pro",
    titleAr: "الأدوات والحاسبات الهندسية",
    titleEn: "Engineering Tools & Simulators",
    descriptionAr:
      "حاسبات كهرباء وميكانيكا ومحاكيات دوائر وهيدروليك وأدوات صيانة واعتمادية بعقد تشغيل وحفظ تقارير موحد.",
    highlightsAr: ["حاسبات كهرباء وميكانيكا مرجعية", "محاكاة كهربائية وهيدروليكية", "حفظ المشاريع وتصدير التقارير"],
    monetizationModelAr: "أدوات مجانية + اشتراك Pro للحفظ والتقارير",
  },
  {
    id: "school",
    href: "/school",
    priority: 3,
    badgeAr: "الأولوية الثالثة — اشتراك دراسي",
    titleAr: "الثانوية العامة (علمي رياضة)",
    titleEn: "High School — Math & Physics",
    descriptionAr:
      "منهج منظم للرياضيات والفيزياء يشمل الدروس والفيديوهات والتدريبات والامتحانات التفاعلية ومتابعة تقدم الطالب.",
    highlightsAr: ["الرياضيات (جبر، تفاضل، هندسة)", "الفيزياء والمحاكاة التفاعلية", "امتحانات ومتابعة مستوى مستمرة"],
    monetizationModelAr: "اشتراك أو باقة فصل دراسي",
  },
] as const;

export function getProductById(id: ProductId): ProductDefinition {
  const product = PRODUCTS.find((item) => item.id === id);
  if (!product) {
    throw new Error(`Unknown product id: ${id}`);
  }
  return product;
}
