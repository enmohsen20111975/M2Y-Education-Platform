/**
 * Bilingual chrome labels for the ECharts Engineering Curves Workbench
 * (S3-OPERA). Engine titles, axis names, parameters and series names are
 * bilingual inside the domain spec; this dictionary covers the studio chrome
 * only — one canonical source consumed by the client view.
 */

export interface ChartsChromeLabels {
  badge: string;
  title: string;
  subtitle: string;
  enginesAria: string;
  paramsTitle: string;
  formulasTitle: string;
  summaryTitle: string;
  downloadPng: string;
  downloadSvg: string;
  downloadCsv: string;
  reset: string;
  exportHint: string;
  computeError: string;
  liveBadge: string;
  deterministicNote: string;
}

export const CHARTS_LABELS: Readonly<Record<"ar" | "en", ChartsChromeLabels>> = {
  ar: {
    badge: "منحنيات هندسية تفاعلية",
    title: "منضدة منحنيات الهندسة — Apache ECharts",
    subtitle:
      "أربعة محركات حسابية حتمية 100% تعمل في متصفحك: أداء المضخة الطردية ونقطة التشغيل، موثوقية Weibull ومعدل الخطر، عزم وتيار المحرك الحثي، ومخططات بود — حرّك المعاملات وشاهد المنحنى يتغير لحظيًا، وصدّر PNG/SVG أو CSV للجداول.",
    enginesAria: "اختيار المحرك الهندسي",
    paramsTitle: "معاملات المحرك",
    formulasTitle: "المعادلات المستخدمة",
    summaryTitle: "نتائج الحساب اللحظية",
    downloadPng: "تحميل PNG",
    downloadSvg: "تحميل SVG",
    downloadCsv: "تصدير CSV",
    reset: "إعادة الضبط",
    exportHint: "التصدير يتم بالكامل داخل متصفحك بلا خوادم — المنحنى يُرسم بمحرك SVG نقي ليكوّن حادًا بأي دقة.",
    computeError: "المعاملات الحالية خارج النطاق الفيزيائي للمحرك — اضبط القيم ثم أعد المحاولة.",
    liveBadge: "حتمي — بلا خادم",
    deterministicNote: "كل القيم محسوبة بمعادلات مغلقة الصيغة في متصفحك — نفس المدخلات تعطي نفس النتائج دائمًا.",
  },
  en: {
    badge: "Interactive engineering curves",
    title: "Engineering Curves Workbench — Apache ECharts",
    subtitle:
      "Four 100% deterministic in-browser engines: centrifugal pump performance with the operating point, Weibull reliability & hazard, induction motor torque-speed, and Bode plots — move the sliders and watch the curves update live, then export PNG/SVG or CSV.",
    enginesAria: "Select the engineering engine",
    paramsTitle: "Engine parameters",
    formulasTitle: "Formulas used",
    summaryTitle: "Live computed results",
    downloadPng: "Download PNG",
    downloadSvg: "Download SVG",
    downloadCsv: "Export CSV",
    reset: "Reset",
    exportHint: "Exports run 100% in your browser — no servers; charts render through a pure SVG engine for crisp output at any resolution.",
    computeError: "Current parameters are outside the engine's physical range — adjust the sliders and retry.",
    liveBadge: "Deterministic — serverless",
    deterministicNote: "Every value is computed with closed-form equations in your browser — same inputs always give the same outputs.",
  },
};

export function chartsLabels(locale: string): ChartsChromeLabels {
  return CHARTS_LABELS[locale === "en" ? "en" : "ar"];
}
