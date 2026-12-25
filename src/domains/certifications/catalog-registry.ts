import { z } from "zod";
import { certTrackSchema } from "./multi-cert-schema";

/**
 * Canonical registry of the 7 international certifications offered by the M2Y
 * certifications academy (single source of truth for catalog metadata — no
 * inline duplicates elsewhere). Static, serializable data: safe to pass from
 * server components to client views. Content availability (manifest/modules/
 * exam-bank/study-aids on disk) is resolved separately by multi-cert-content.
 *
 * Exam facts follow the no-fake-data rule: only officially published figures
 * are included (questions/duration); credentials whose bodies do not publish
 * fixed numeric pass scores show the official format description instead —
 * per-pack manifest.json (Wave CERT-ALL-CONTENT) remains the authoritative
 * per-pack exam contract.
 */

export const catalogEntrySchema = z.object({
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  code: z.string().min(2).max(24),
  track: certTrackSchema,
  titleAr: z.string().min(1),
  titleEn: z.string().min(1),
  issuingBodyAr: z.string().min(1),
  issuingBodyEn: z.string().min(1),
  badgeColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  summaryAr: z.string().min(1),
  summaryEn: z.string().min(1),
  targetAudienceAr: z.string().min(1),
  examInfo: z.object({
    questionsCount: z.number().int().min(1).optional(),
    durationMin: z.number().int().min(5).max(600).optional(),
    formatAr: z.string().min(1),
  }),
  pricing: z.object({
    displayPriceAr: z.string().min(1),
    displayPriceEn: z.string().min(1),
    productSlug: z.literal("CERTIFICATIONS"),
  }),
  /** CMRP only: rendered as the flagship card linking to the legacy experience. */
  flagship: z.boolean().optional(),
  legacyRoute: z.string().optional(),
});

export type CatalogEntry = z.infer<typeof catalogEntrySchema>;

export const CERTIFICATION_TRACK_LABELS = {
  reliability: "مسار الصيانة والاعتمادية وإدارة الأصول",
  management: "مسار إدارة المشاريع والجودة الشاملة",
} as const;

export type CertificationTrackId = keyof typeof CERTIFICATION_TRACK_LABELS;

export const CERTIFICATION_CATALOG: readonly CatalogEntry[] = [
  {
    slug: "cmrp",
    code: "CMRP",
    track: "reliability",
    titleAr: "محترف الصيانة والاعتمادية المعتمد",
    titleEn: "Certified Maintenance & Reliability Professional",
    issuingBodyAr: "جمعية الصيانة والاعتمادية (SMRP)",
    issuingBodyEn: "Society for Maintenance & Reliability Professionals",
    badgeColor: "#2563eb",
    summaryAr:
      "الشهادة الأعلى اعتماداً عالمياً لمحترفي الصيانة والاعتمادية، مبنية على محاور SMRP الخمسة: إدارة الأعمال، عمليات الصيانة، المعرفة الإجرائية، كفاءات الموارد البشرية، وأدوات التشخيص.",
    summaryEn:
      "The globally recognized credential for maintenance & reliability professionals, built on the five SMRP pillars.",
    targetAudienceAr:
      "مهندسو الصيانة ومدراء الاعتمادية والمشرفون الفنيون الراغبون في اعتماد دولي معترف به في أكثر من 70 دولة.",
    examInfo: {
      questionsCount: 150,
      durationMin: 150,
      formatAr: "اختيار من متعدد — 150 سؤالاً خلال 150 دقيقة عبر مراكز CBT",
    },
    pricing: {
      displayPriceAr: "حزمة تحضير كاملة — اطلب السعر",
      displayPriceEn: "Full preparation pack — request pricing",
      productSlug: "CERTIFICATIONS",
    },
    flagship: true,
    legacyRoute: "/certifications/cmrp",
  },
  {
    slug: "cama",
    code: "CAMA",
    track: "reliability",
    titleAr: "مقيّم إدارة الأصول المعتمد",
    titleEn: "Certified Asset Management Assessor",
    issuingBodyAr: "الشراكة العالمية لإدارة الأصول (WPiAM)",
    issuingBodyEn: "World Partners in Asset Management",
    badgeColor: "#0d9488",
    summaryAr:
      "شهادة متخصصة في تقييم أنظمة إدارة الأصول وفق سلسلة معايير ISO 55000، وتؤهلك لقيادة ومشاركة عمليات التقييم والمراجعة الداخلية لأنظمة الأصول.",
    summaryEn:
      "Credential for assessing asset management systems against the ISO 55000 family of standards.",
    targetAudienceAr:
      "مدراء الأصول والمراجعون الداخليون والمستشارون المسؤولون عن مطابقة أنظمة المؤسسات لمعايير ISO 55001.",
    examInfo: {
      formatAr: "امتحان تقييمي عبر CBT يغطي دورة حياة إدارة الأصول ومعايير ISO 55001",
    },
    pricing: {
      displayPriceAr: "حزمة تحضير كاملة — اطلب السعر",
      displayPriceEn: "Full preparation pack — request pricing",
      productSlug: "CERTIFICATIONS",
    },
  },
  {
    slug: "cre",
    code: "CRE",
    track: "reliability",
    titleAr: "مهندس الاعتمادية المعتمد",
    titleEn: "Certified Reliability Engineer",
    issuingBodyAr: "الجمعية الأمريكية للجودة (ASQ)",
    issuingBodyEn: "American Society for Quality",
    badgeColor: "#7c3aed",
    summaryAr:
      "شهادة ASQ المتخصصة في مبادئ الاعتمادية الهندسية: التنبؤ والتقدير، تحليل الأعطال (FMEA/FTA)، اختبارات الإجهاد، والتخطيط للاعتمادية عبر دورة حياة المنتج.",
    summaryEn:
      "ASQ credential covering reliability prediction, failure analysis, testing and lifecycle planning.",
    targetAudienceAr:
      "مهندسو الاعتمادية والجودة والتصميم العاملون على تحسين موثوقية المنتجات والأنظمة الصناعية.",
    examInfo: {
      questionsCount: 165,
      durationMin: 270,
      formatAr: "اختيار من متعدد — 165 سؤالاً خلال 4.5 ساعات عبر CBT",
    },
    pricing: {
      displayPriceAr: "حزمة تحضير كاملة — اطلب السعر",
      displayPriceEn: "Full preparation pack — request pricing",
      productSlug: "CERTIFICATIONS",
    },
  },
  {
    slug: "mlt",
    code: "MLT",
    track: "reliability",
    titleAr: "فني تزييت الآلات المعتمد",
    titleEn: "Machine Lubricant Technician",
    issuingBodyAr: "المجلس الدولي لتزييت الآلات (ICML)",
    issuingBodyEn: "International Council for Machinery Lubrication",
    badgeColor: "#dc2626",
    summaryAr:
      "شهادة ICML العملية لفنيي التشحيم: أساسيات الزيوت والشحوم، ممارسات التشحيم الصحيحة، تحليل زيوت التشغيل، وربط التشحيم بتقليل تلف المعدات ورفع الاعتمادية.",
    summaryEn:
      "ICML hands-on credential for machinery lubrication practice and oil analysis fundamentals.",
    targetAudienceAr:
      "فنيو التشحيم والصيانة الميدانية ومهندسو تحليل الزيوت في المصانع والمنشآت الصناعية.",
    examInfo: {
      formatAr: "امتحان اختيار من متعدد حسب المستوى (MLT I/II) عبر CBT",
    },
    pricing: {
      displayPriceAr: "حزمة تحضير كاملة — اطلب السعر",
      displayPriceEn: "Full preparation pack — request pricing",
      productSlug: "CERTIFICATIONS",
    },
  },
  {
    slug: "crl",
    code: "CRL",
    track: "reliability",
    titleAr: "قائد الاعتمادية المعتمد",
    titleEn: "Certified Reliability Leader",
    issuingBodyAr: "جمعية محترفي إدارة الأصول (AMP)",
    issuingBodyEn: "Association of Asset Management Professionals",
    badgeColor: "#db2777",
    summaryAr:
      "شهادة القيادة في الاعتمادية المؤسسية: ثقافة الاعتمادية عبر المؤسسة، إدارة الأصول الاستراتيجية، الذاكرة المعرفية للمنشآت، وقياس الأداء الاعتمادي على مستوى القرار التنفيذي.",
    summaryEn:
      "AMP credential for enterprise reliability leadership, culture and strategic asset management.",
    targetAudienceAr:
      "قادة الصيانة والاعتمادية ومدراء المنشآت الراغبون في ترسيخ ثقافة الاعتمادية على مستوى المؤسسة.",
    examInfo: {
      formatAr: "امتحان قيادة اعتمادية عبر CBT يغطي المبادئ الستة لـ Reliability Leadership",
    },
    pricing: {
      displayPriceAr: "حزمة تحضير كاملة — اطلب السعر",
      displayPriceEn: "Full preparation pack — request pricing",
      productSlug: "CERTIFICATIONS",
    },
  },
  {
    slug: "pmp",
    code: "PMP",
    track: "management",
    titleAr: "محترف إدارة المشاريع",
    titleEn: "Project Management Professional",
    issuingBodyAr: "معهد إدارة المشاريع (PMI)",
    issuingBodyEn: "Project Management Institute",
    badgeColor: "#d97706",
    summaryAr:
      "أشهر شهادة إدارة مشاريع عالمياً وفق الدليل السابع لـ PMBOK ونهج PMI: المنهجيات التنبؤية والرشيقة، الجدولة والتكلفة، إدارة المخاطر وأصحاب المصلحة، وقيادة الفرق.",
    summaryEn:
      "The world's leading project management credential covering predictive and agile approaches.",
    targetAudienceAr:
      "مدراء المشاريع ومنسقو المشاريع الهندسية والصناعية الساعون لاعتماد دولي معترف به عالمياً.",
    examInfo: {
      questionsCount: 180,
      durationMin: 230,
      formatAr: "اختيار من متعدد — 180 سؤالاً خلال 230 دقيقة عبر CBT",
    },
    pricing: {
      displayPriceAr: "حزمة تحضير كاملة — اطلب السعر",
      displayPriceEn: "Full preparation pack — request pricing",
      productSlug: "CERTIFICATIONS",
    },
  },
  {
    slug: "six-sigma",
    code: "LSS",
    track: "management",
    titleAr: "لين سيك سيغما — تحسين العمليات",
    titleEn: "Lean Six Sigma",
    issuingBodyAr: "الاتحاد الدولي لاعتماد سيك سيغما (IASSC) / الجمعية الأمريكية للجودة (ASQ)",
    issuingBodyEn: "IASSC / ASQ",
    badgeColor: "#16a34a",
    summaryAr:
      "منهجية تحسين العمليات ورفع الجودة عبر منهج DMAIC وأدوات اللين: تقليل الهدر، تحليل البيانات، خرائط العملية، والتحكم الإحصائي — بمستويات الحزام الأخضر والأسود.",
    summaryEn:
      "Lean Six Sigma process-improvement methodology (DMAIC) at Green/Black belt levels.",
    targetAudienceAr:
      "مهندسو الجودة والعمليات والمحللون الراغبون في قياس وتحسين أداء العمليات الصناعية والإدارية.",
    examInfo: {
      formatAr: "امتحان اختيار من متعدد حسب المستوى (Green/Black Belt) عبر CBT",
    },
    pricing: {
      displayPriceAr: "حزمة تحضير كاملة — اطلب السعر",
      displayPriceEn: "Full preparation pack — request pricing",
      productSlug: "CERTIFICATIONS",
    },
  },
];

/** Validated once at module load — a broken registry entry fails loudly. */
for (const entry of CERTIFICATION_CATALOG) {
  catalogEntrySchema.parse(entry);
}

export const CERTIFICATION_SLUGS: readonly string[] = CERTIFICATION_CATALOG.map(
  (entry) => entry.slug,
);

export function listCertificationCatalog(): readonly CatalogEntry[] {
  return CERTIFICATION_CATALOG;
}

export function getCatalogEntry(slug: string): CatalogEntry | null {
  return CERTIFICATION_CATALOG.find((entry) => entry.slug === slug) ?? null;
}

export function isRegisteredCertification(slug: string): boolean {
  return CERTIFICATION_CATALOG.some((entry) => entry.slug === slug);
}
