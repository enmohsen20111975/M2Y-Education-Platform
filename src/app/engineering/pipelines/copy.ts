import type { Locale } from "@/lib/i18n";
import type {
  CheckStatus,
  PipelineDifficulty,
  PipelineDomain,
} from "@/domains/engineering/pipelines/types";
import type { StandardTable } from "@/domains/engineering/tables/types";

/**
 * Bilingual copy for the engineering pipelines portal (ENG-PIPELINES-AND-ACADEMY):
 * the pipelines grid view, the interactive step-by-step runner, and the
 * IEC/NEC reference-tables browser. Full ar/en key parity — Arabic strings
 * reuse the exact hardcoded text they replace; English strings are natural
 * professional engineering English.
 *
 * Domain-derived strings that exist only in Arabic (pipeline/step
 * descriptions, check labels & details, input help text, table descriptions,
 * `estimatedTimeAr`) are rendered straight from domain data in both locales by
 * design — they are intentionally NOT duplicated here. The table-category
 * chips are the one exception: short generic UI category names, keyed by the
 * domain `StandardTable["category"]` enum so new domain categories surface as
 * a compile error here.
 */

export interface PipelinesViewCopy {
  domainLabels: Record<PipelineDomain, string>;
  difficultyLabels: Record<PipelineDifficulty, string>;
  badge: string;
  chainsBadge: (count: number) => string;
  tablesBadge: (count: number) => string;
  title: string;
  subtitle: string;
  tabsAriaLabel: string;
  tabPipelines: string;
  tabTables: string;
  backToList: string;
  listAriaLabel: string;
  stepsBadge: (count: number) => string;
  standardRefLabel: string;
  runCta: string;
  academyTitle: string;
  academyDescription: string;
  academyCta: string;
}

export interface PipelineRunnerCopy {
  statusLabels: Record<CheckStatus, string>;
  stepBadge: (step: number) => string;
  autoFedBadge: (step: number) => string;
  overallStatus: (status: string) => string;
  timeHint: (time: string, steps: number) => string;
  stepInputsHeading: (step: number, name: string) => string;
  stepsListAriaLabel: string;
  runFailed: string;
}

export interface TablesBrowserCopy {
  /** Bilingual UI labels for the domain category enum (listTableCategories values). */
  tableCategories: Record<StandardTable["category"], string>;
  searchPlaceholder: string;
  searchAriaLabel: string;
  filterAriaLabel: string;
  allCategories: string;
  summary: (tables: number, rows: number) => string;
  listAriaLabel: string;
  rowsBadge: (rows: number) => string;
  openTable: string;
  closeTable: string;
  noMatchingRows: string;
}

export interface PipelinesCopy {
  pipelines: PipelinesViewCopy;
  runner: PipelineRunnerCopy;
  tables: TablesBrowserCopy;
}

export const PIPELINES_COPY: Record<Locale, PipelinesCopy> = {
  ar: {
    pipelines: {
      domainLabels: {
        electrical: "كهربائية",
        civil: "مدني",
        hvac: "تكييف",
      },
      difficultyLabels: {
        beginner: "مبتدئ",
        intermediate: "متوسط",
        advanced: "متقدم",
      },
      badge: "خطوط الأنابيب الهندسية",
      chainsBadge: (count) => `${count} سلسلة متكاملة`,
      tablesBadge: (count) => `${count} جدول مرجعي قياسي`,
      title: "خطوط الأنابيب الهندسية والجداول المرجعية",
      subtitle:
        "سلاسل حسابية متعددة الخطوات تُغذّي مخرجات كل خطوة تلقائياً في الخطوة التالية — من تحليل الحمل إلى اختيار الكابل والقاطع والتحقق من هبوط الجهد — مع فحوص استيفاء pass/warn/fail ومرجع معياري لكل خطوة.",
      tabsAriaLabel: "تبويبات البوابة",
      tabPipelines: "السلاسل الحسابية",
      tabTables: "الجداول المرجعية IEC/NEC",
      backToList: "رجوع إلى قائمة السلاسل",
      listAriaLabel: "قائمة السلاسل الحسابية",
      stepsBadge: (count) => `${count} خطوات`,
      standardRefLabel: "المعيار المرجعي:",
      runCta: "شغّل السلسلة خطوة بخطوة",
      academyTitle: "أكاديمية الأسس الهندسية",
      academyDescription:
        "22 مقرراً جامعياً كاملاً بمصادر جامعية موثقة تغطي الكهرباء والميكانيكا والمدني والكيمياء وأساسيات الهندسة العامة — تدعم فهم كل خطوة في السلاسل الحسابية.",
      academyCta: "افتح الأكاديمية",
    },
    runner: {
      statusLabels: { pass: "مستوفى", warn: "تحذير", fail: "مرفوض" },
      stepBadge: (step) => `خطوة ${step}`,
      autoFedBadge: (step) => `مُغذّى من الخطوة ${step}`,
      overallStatus: (status) => `الحالة العامة: ${status}`,
      timeHint: (time, steps) =>
        `الزمن التقديري: ${time} • ${steps} خطوات مترابطة — عدّل مدخلات الخطوة الأولى وستتحدث السلسلة كلها فوراً.`,
      stepInputsHeading: (step, name) => `مدخلات الخطوة ${step}: ${name}`,
      stepsListAriaLabel: "خطوات السلسلة",
      runFailed: "تعذر تشغيل السلسلة — راجع مدخلات الخطوة الأولى.",
    },
    tables: {
      tableCategories: {
        protection: "الحماية",
        motors: "المحركات",
        cables: "الكابلات",
        environments: "البيئات",
      },
      searchPlaceholder: "ابحث في الجداول: IP66، Class J، 192 أمبير، AC-3…",
      searchAriaLabel: "بحث في الجداول المرجعية",
      filterAriaLabel: "تصفية حسب التصنيف",
      allCategories: "الكل",
      summary: (tables, rows) =>
        `${tables} جدولاً قياسياً • ${rows} صفاً بيانات موثقاً من IEC/NEC/Eurocode`,
      listAriaLabel: "قائمة الجداول",
      rowsBadge: (rows) => `${rows} صف`,
      openTable: "اعرض الجدول",
      closeTable: "أغلق الجدول",
      noMatchingRows: "لا توجد صفوف مطابقة لبحثك في هذا الجدول.",
    },
  },
  en: {
    pipelines: {
      domainLabels: {
        electrical: "Electrical",
        civil: "Civil",
        hvac: "HVAC",
      },
      difficultyLabels: {
        beginner: "Beginner",
        intermediate: "Intermediate",
        advanced: "Advanced",
      },
      badge: "Engineering Pipelines",
      chainsBadge: (count) => `${count} end-to-end chains`,
      tablesBadge: (count) => `${count} standard reference tables`,
      title: "Engineering Pipelines & Reference Tables",
      subtitle:
        "Multi-step calculation chains that automatically feed each step's outputs into the next — from load analysis through cable and breaker sizing to voltage-drop verification — with pass/warn/fail compliance checks and a governing standard for every step.",
      tabsAriaLabel: "Portal tabs",
      tabPipelines: "Calculation Chains",
      tabTables: "IEC/NEC Reference Tables",
      backToList: "Back to the pipeline list",
      listAriaLabel: "Calculation chains list",
      stepsBadge: (count) => `${count} steps`,
      standardRefLabel: "Governing standard:",
      runCta: "Run the pipeline step by step",
      academyTitle: "Engineering Fundamentals Academy",
      academyDescription:
        "22 full university-level courses from documented sources covering electrical, mechanical, civil, chemical and general engineering foundations — they support understanding of every step in the calculation chains.",
      academyCta: "Open the Academy",
    },
    runner: {
      statusLabels: { pass: "Pass", warn: "Warn", fail: "Fail" },
      stepBadge: (step) => `Step ${step}`,
      autoFedBadge: (step) => `Auto-fed from step ${step}`,
      overallStatus: (status) => `Overall status: ${status}`,
      timeHint: (time, steps) =>
        `Estimated time: ${time} • ${steps} interlinked steps — edit the first step's inputs and the whole chain updates instantly.`,
      stepInputsHeading: (step, name) => `Step ${step} inputs: ${name}`,
      stepsListAriaLabel: "Pipeline steps",
      runFailed: "The pipeline could not run — review the first step's inputs.",
    },
    tables: {
      tableCategories: {
        protection: "Protection",
        motors: "Motors",
        cables: "Cables",
        environments: "Environments",
      },
      searchPlaceholder: "Search the tables: IP66, Class J, 192 A, AC-3…",
      searchAriaLabel: "Search the reference tables",
      filterAriaLabel: "Filter by category",
      allCategories: "All",
      summary: (tables, rows) =>
        `${tables} standard tables • ${rows} data rows documented from IEC/NEC/Eurocode`,
      listAriaLabel: "Reference tables list",
      rowsBadge: (rows) => `${rows} rows`,
      openTable: "Show table",
      closeTable: "Hide table",
      noMatchingRows: "No rows match your search in this table.",
    },
  },
};
