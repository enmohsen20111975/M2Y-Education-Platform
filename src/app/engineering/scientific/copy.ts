import type { Locale } from "@/lib/i18n";

/**
 * Bilingual copy for the engineering scientific & mechanical station
 * (P2-EQUATIONS-SCIENTIFIC). One shared module for the whole folder:
 * `shared` serves scientific-view.tsx and the remaining namespaces serve
 * their matching panels. Arabic strings are verbatim from the original
 * hardcoded UI; English mirrors them with natural engineering phrasing.
 *
 * Domain data (unit labels, constant names, table columns/rows, reaction
 * fields) stays exactly as exported by src/domains/engineering/scientific/*
 * and is never duplicated here.
 */
export interface ScientificCopy {
  shared: {
    badge: string;
    badges: readonly [string, string, string];
    title: string;
    description: string;
    equationsLink: string;
    tabsAria: string;
    tabs: Readonly<Record<"units" | "constants" | "solvers" | "chemistry", string>>;
  };
  converter: {
    categoriesAria: string;
    title: (categoryLabel: string) => string;
    baseLabel: string;
    description: string;
    valueLabel: string;
    fromLabel: string;
    invalidNumber: string;
  };
  constants: {
    searchPlaceholder: string;
    searchAria: string;
    constantsTitle: string;
    constantsDescription: (count: number) => string;
    columns: Readonly<Record<"constant" | "symbol" | "value" | "unit", string>>;
    tablesHeading: (visible: number, total: number) => string;
    showAll: string;
  };
  solvers: {
    title: string;
    description: string;
    tabs: Readonly<Record<"vector" | "equations" | "calculus", string>>;
    zeroDeps: string;
    calculus: {
      expressionLabel: string;
      pointLabel: string;
      lowerLabel: string;
      upperLabel: string;
      evalError: string;
      resultLabels: readonly [string, string, string];
      plotHint: string;
      plotAria: string;
    };
  };
  numeric: {
    vectorLabel: (name: string) => string;
    angleBetween: string;
    unitVector: string;
    invalidComponents: string;
    complexRoots: string;
    noRealRoots: string;
    noSolution: string;
  };
  chemistry: {
    molarMassTitle: string;
    molarMassDescription: string;
    formulaLabel: string;
    invalidFormula: string;
    balancerTitle: string;
    balancerDescription: string;
    unbalancedLabel: string;
    balancedLabel: string;
    coefficientsLabel: string;
    tryPropane: string;
    libraryTitle: (count: number) => string;
    libraryDescription: string;
    unbalanceableError: string;
  };
}

const COPY_AR: ScientificCopy = {
  shared: {
    badge: "المحطة العلمية والميكانيكية",
    badges: ["14 فئة وحدات", "20 ثابتاً CODATA + 7 جداول ميكانيكية", "موازن تفاعلات كيميائية خوارزمي"],
    title: "المحطة العلمية والميكانيكية",
    description:
      "محطة عمل متكاملة تعمل بالكامل في المتصفح: تحويل وحدات دقيق بما فيه مقاييس الحرارة ذات الإزاحة، ثوابت فيزيائية موثقة وجداول مواد وبراغٍ وأنابيب حقيقية، حلّال متجهات ومعادلات وتفاضل وتكامل عددي، ومختبر كيمياء يوازن أي تفاعل خوارزمياً ويحسب الكتل المولية.",
    equationsLink: "موسوعة المعادلات التفاعلية (298 معادلة)",
    tabsAria: "تبويبات المحطة",
    tabs: {
      units: "محول الوحدات الهندسي",
      constants: "الثوابت الفيزيائية والجداول الميكانيكية",
      solvers: "المتجهات والمعادلات والتفاضل/التكامل",
      chemistry: "مختبر الكيمياء والتفاعلات",
    },
  },
  converter: {
    categoriesAria: "فئات الوحدات",
    title: (categoryLabel) => `محول ${categoryLabel}`,
    baseLabel: "الأساس:",
    description:
      "أدخل القيمة واختر الوحدة المصدر — تُحوَّل لحظياً إلى جميع وحدات الفئة عبر عامل SI الأساسي (ومع الإزاحة المناسبة لمقاييس الحرارة).",
    valueLabel: "القيمة",
    fromLabel: "من وحدة",
    invalidNumber: "أدخل رقماً صالحاً للتحويل.",
  },
  constants: {
    searchPlaceholder: "ابحث: ثابت بلانك، 7850، Grade 8، ASME…",
    searchAria: "بحث في الثوابت والجداول",
    constantsTitle: "الثوابت الفيزيائية القياسية (CODATA 2018)",
    constantsDescription: (count) => `${count} ثابتاً — القيم الدقيقة وفق تعريف النظام الدولي 2019 مؤشرة بعلامة ✓.`,
    columns: { constant: "الثابت", symbol: "الرمز", value: "القيمة", unit: "الوحدة" },
    tablesHeading: (visible, total) => `الجداول الميكانيكية المرجعية (${visible}/${total})`,
    showAll: "إظهار الكل",
  },
  solvers: {
    title: "الحلّالات العددية والرمزية",
    description:
      "جبر متجهات كامل، حل خطية/تربيعية (بجذور مركبة) وتكعيبية بطريقة Cardano، واشتقاق مركزي وتكامل Simpson — كل التعبيرات عبر مقيّم آمن.",
    tabs: {
      vector: "المتجهات (2D/3D)",
      equations: "الخطية/التربيعية/التكعيبية",
      calculus: "التفاضل والتكامل العددي",
    },
    zeroDeps: "صفر اعتماديات خارجية — TypeScript خالص",
    calculus: {
      expressionLabel: "f(x) — تعبير آمن",
      pointLabel: "نقطة الاشتقاق x",
      lowerLabel: "الحد الأدنى",
      upperLabel: "الحد الأعلى",
      evalError: "تعذر التقييم",
      resultLabels: ["f′(x) مركزي", "f″(x) بخمس نقاط", "∫ Simpson 1/3"],
      plotHint: "معاينة سريعة للدالة (SVG خفيف)",
      plotAria: "معاينة الدالة",
    },
  },
  numeric: {
    vectorLabel: (name) => `المتجه ${name}`,
    angleBetween: "الزاوية بينهما",
    unitVector: "â (موحد)",
    invalidComponents: "أدخل مركبات رقمية صالحة.",
    complexRoots: "جذور مركبة: ",
    noRealRoots: "لا جذور حقيقية — راجع المعاملات",
    noSolution: "لا حل",
  },
  chemistry: {
    molarMassTitle: "الكتلة المولية",
    molarMassDescription:
      "أدخل صيغة كيميائية (تدعم الأقواس المتداخلة مثل Ca(OH)2 و Al2(SO4)3) — الأوزاء الذرية القياسية IUPAC.",
    formulaLabel: "الصيغة الكيميائية",
    invalidFormula: "صيغة غير صالحة",
    balancerTitle: "موازن التفاعلات الخوارزمي",
    balancerDescription:
      "موازنة قاطعة عبر مصفوفة العناصر وحل الفضاء الصفري النسبي — اكتب المتفاعات والنواتج مفصولة بـ + و السهم ->، وسيُعاد المعاملات الصحيحة فوراً.",
    unbalancedLabel: "المعادلة غير الموزونة",
    balancedLabel: "المعادلة الموزونة:",
    coefficientsLabel: "المعاملات:",
    tryPropane: "جرّب: احتراق البروبان",
    libraryTitle: (count) => `مكتبة التفاعلات القياسية (${count})`,
    libraryDescription:
      "تفاعلات قياسية حقيقية بحيوية حرارية موثقة عند 25°م و 1 ضغط جوي — الموازنة تُحسب لحظياً بالخوارزمية أعلاه.",
    unbalanceableError: "معادلة غير قابلة للموازنة",
  },
};

const COPY_EN: ScientificCopy = {
  shared: {
    badge: "Scientific & Mechanical Station",
    badges: [
      "14 unit categories",
      "20 CODATA constants + 7 mechanical tables",
      "Algorithmic chemical reaction balancer",
    ],
    title: "Scientific & Mechanical Station",
    description:
      "A complete workbench that runs entirely in the browser: precise unit conversion including offset-based temperature scales, documented physical constants plus real material, bolt and pipe tables, a vector / equation / numerical calculus solver, and a chemistry lab that balances any reaction algorithmically and computes molar masses.",
    equationsLink: "Interactive equations encyclopedia (298 equations)",
    tabsAria: "Station tabs",
    tabs: {
      units: "Engineering unit converter",
      constants: "Physical constants & mechanical tables",
      solvers: "Vectors, equations & calculus",
      chemistry: "Chemistry & reactions lab",
    },
  },
  converter: {
    categoriesAria: "Unit categories",
    title: (categoryLabel) => `Converter — ${categoryLabel}`,
    baseLabel: "base:",
    description:
      "Enter a value and pick the source unit — every unit in the category updates instantly through the SI base factor (with the appropriate offset for temperature scales).",
    valueLabel: "Value",
    fromLabel: "From unit",
    invalidNumber: "Enter a valid number to convert.",
  },
  constants: {
    searchPlaceholder: "Search: Planck constant, 7850, Grade 8, ASME…",
    searchAria: "Search constants and tables",
    constantsTitle: "Standard physical constants (CODATA 2018)",
    constantsDescription: (count) => `${count} constants — exact values per the 2019 SI definition are marked with ✓.`,
    columns: { constant: "Constant", symbol: "Symbol", value: "Value", unit: "Unit" },
    tablesHeading: (visible, total) => `Reference mechanical tables (${visible}/${total})`,
    showAll: "Show all",
  },
  solvers: {
    title: "Numerical & symbolic solvers",
    description:
      "Full vector algebra, linear/quadratic solving (with complex roots) and Cardano cubic solving, plus central-difference derivatives and Simpson integration — every expression runs through the safe evaluator.",
    tabs: {
      vector: "Vectors (2D/3D)",
      equations: "Linear / quadratic / cubic",
      calculus: "Numerical differentiation & integration",
    },
    zeroDeps: "Zero external dependencies — pure TypeScript",
    calculus: {
      expressionLabel: "f(x) — safe expression",
      pointLabel: "Derivative point x",
      lowerLabel: "Lower bound",
      upperLabel: "Upper bound",
      evalError: "Evaluation failed",
      resultLabels: ["f′(x) central", "f″(x) five-point", "∫ Simpson 1/3"],
      plotHint: "Quick function preview (lightweight SVG)",
      plotAria: "Function preview",
    },
  },
  numeric: {
    vectorLabel: (name) => `Vector ${name}`,
    angleBetween: "Angle between",
    unitVector: "â (unit)",
    invalidComponents: "Enter valid numeric components.",
    complexRoots: "Complex roots: ",
    noRealRoots: "No real roots — check the coefficients",
    noSolution: "No solution",
  },
  chemistry: {
    molarMassTitle: "Molar mass",
    molarMassDescription:
      "Enter a chemical formula (nested parentheses such as Ca(OH)2 and Al2(SO4)3 are supported) — standard IUPAC atomic weights.",
    formulaLabel: "Chemical formula",
    invalidFormula: "Invalid formula",
    balancerTitle: "Algorithmic reaction balancer",
    balancerDescription:
      "Decisive balancing via the element matrix and the relative nullspace — write reactants and products separated by + and the -> arrow, and the correct coefficients are restored instantly.",
    unbalancedLabel: "Unbalanced equation",
    balancedLabel: "Balanced equation:",
    coefficientsLabel: "coefficients:",
    tryPropane: "Try: propane combustion",
    libraryTitle: (count) => `Standard reactions library (${count})`,
    libraryDescription:
      "Real standard reactions with documented enthalpies at 25 °C and 1 atm — balancing is computed instantly by the algorithm above.",
    unbalanceableError: "Equation cannot be balanced",
  },
};

export const SCIENTIFIC_COPY: Record<Locale, ScientificCopy> = { ar: COPY_AR, en: COPY_EN };
