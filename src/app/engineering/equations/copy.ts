import type { Discipline, EquationRecord } from "@/domains/engineering/equations/equations-service";
import type { Locale } from "@/lib/i18n";

type Difficulty = EquationRecord["difficulty"];

/**
 * Bilingual UI copy for the engineering equations encyclopedia (AR ↔ EN
 * parity — every key exists in both locales). Domain fields with a single
 * language (descriptionAr, variable nameEn, units) are rendered as-is by the
 * views; only shell/UI strings live here. "{count}" placeholders in
 * count-aware templates are substituted by the views with the live totals.
 */
export interface EquationsCopy {
  /** Discipline tab labels, keyed by the domain Discipline union. */
  disciplines: Record<Discipline, string>;
  /** Difficulty badge labels, keyed by the domain difficulty union. */
  difficulties: Record<Difficulty, string>;
  /** Badge + page heading. */
  title: string;
  /** "{count}" → corpus total. */
  documentedBadge: string;
  safeSolveBadge: string;
  intro: string;
  scientificStationLink: string;
  /** "{count}" → corpus total. */
  searchPlaceholder: string;
  searchAriaLabel: string;
  disciplineGroupAriaLabel: string;
  categoryGroupAriaLabel: string;
  /** "{count}" → active pack total. */
  allCategories: string;
  /** "{count}" → visible result count. */
  resultsCount: string;
  resultsListAriaLabel: string;
  resultsCapped: string;
  /** Fallback shown when the safe evaluator throws a non-Error value. */
  solveErrorFallback: string;
  resultLabel: string;
  resetDefaults: string;
}

export const EQUATIONS_COPY: Record<Locale, EquationsCopy> = {
  ar: {
    disciplines: {
      electrical: "كهربائية",
      mechanical: "ميكانيكية",
      civil: "مدني",
      chemical: "كيميائية",
      mathematics: "رياضيات",
    },
    difficulties: {
      beginner: "مبتدئ",
      intermediate: "متوسط",
      advanced: "متقدم",
    },
    title: "موسوعة المعادلات الهندسية",
    documentedBadge: "{count} معادلة موثقة",
    safeSolveBadge: "حل مباشر آمن بدون eval",
    intro:
      "مكتبة تفاعلية من معادلات هندسية تم التحقق من قابليتها للحل آلياً — اختر معادلة، أدخل القيم، وشاهد الناتج فوراً مع عرض المعادلة بـ KaTeX. المصدر: حزمة معادلات هندسية متحقق منها + ملحقات الآلة الحاسبة العلمية.",
    scientificStationLink: "المحطة العلمية الكاملة: وحدات وثوابت وحلّالات",
    searchPlaceholder: "ابحث في {count} معادلة: أوم، Reynolds، ampacity…",
    searchAriaLabel: "بحث في المعادلات",
    disciplineGroupAriaLabel: "التبويب حسب التخصص",
    categoryGroupAriaLabel: "التصفية حسب الفئة",
    allCategories: "كل الفئات ({count})",
    resultsCount: "{count} نتيجة",
    resultsListAriaLabel: "قائمة المعادلات",
    resultsCapped: "تُعرض أول 80 نتيجة — استخدم البحث لتضييق النطاق.",
    solveErrorFallback: "تعذر الحل — راجع القيم",
    resultLabel: "الناتج",
    resetDefaults: "إعادة القيم الافتراضية المحققة",
  },
  en: {
    disciplines: {
      electrical: "Electrical",
      mechanical: "Mechanical",
      civil: "Civil",
      chemical: "Chemical",
      mathematics: "Mathematics",
    },
    difficulties: {
      beginner: "Beginner",
      intermediate: "Intermediate",
      advanced: "Advanced",
    },
    title: "Engineering Equations Encyclopedia",
    documentedBadge: "{count} documented equations",
    safeSolveBadge: "Safe live solving — no eval",
    intro:
      "An interactive library of engineering equations verified as automatically solvable — choose an equation, enter the values, and see the result instantly, with the equation rendered in KaTeX. Source: a verified engineering-equations pack plus the scientific-calculator extensions.",
    scientificStationLink: "Full scientific station: units, constants & solvers",
    searchPlaceholder: "Search {count} equations: Ohm, Reynolds, ampacity…",
    searchAriaLabel: "Search equations",
    disciplineGroupAriaLabel: "Filter by discipline",
    categoryGroupAriaLabel: "Filter by category",
    allCategories: "All categories ({count})",
    resultsCount: "{count} results",
    resultsListAriaLabel: "Equations list",
    resultsCapped: "Showing the first 80 results — refine the search to narrow the list.",
    solveErrorFallback: "Could not solve — check the values",
    resultLabel: "Result",
    resetDefaults: "Reset verified defaults",
  },
};
