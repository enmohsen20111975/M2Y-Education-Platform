import type { Locale } from "@/lib/i18n";
import type { ReportAggregate, ReportWidgetType } from "@/domains/free-tools/report-builder";

/**
 * Bilingual UI copy for the visual BI report builder
 * (/free-tools/report-builder — Wave S1 — Edge). Local to this folder because
 * the shared PlatformCopy keys belong to another wave's scope (zero overlap).
 * Domain template/data titles stay Arabic-only inside the domain module and
 * are rendered with dir="auto".
 */

export interface ReportBuilderCopy {
  title: string;
  badge: string;
  description: string;
  templatesLabel: string;
  templatesHint: string;
  templateLabels: Record<string, string>;
  titleLabel: string;
  subtitleLabel: string;
  csvLabel: string;
  widgetsHeading: (count: number) => string;
  widgetsHint: string;
  addWidgetAria: string;
  widgetLabels: Record<ReportWidgetType, string>;
  widgetTitleLabel: string;
  valueColumnLabel: string;
  aggregateLabel: string;
  aggregateLabels: Record<ReportAggregate, string>;
  categoryColumnLabel: string;
  textLabel: string;
  textPlaceholder: string;
  deleteWidget: string;
  exportJson: string;
  exportHtml: string;
  printPdf: string;
  invalidReport: string;
  previewTitle: string;
  previewMeta: (rows: number, columns: number) => string;
  sampleSizeSuffix: (count: number) => string;
}

export const REPORT_BUILDER_COPY: Record<Locale, ReportBuilderCopy> = {
  ar: {
    title: "منشئ التقارير التفاعلية (BI)",
    badge: "100% داخل المتصفح",
    description: "اختر قالباً جاهزاً أو ابدأ من صفر: اربط بيانات CSV، أضف ودجات (مؤشرات، رسوم، جداول، استنتاجات)، ثم صدّر JSON أو HTML أو اطبع مباشرة كـPDF — لا يُرفع أي شيء لأي خادم.",
    templatesLabel: "قوالب وأمثلة هندسية جاهزة",
    templatesHint: "اضغط أي قالب لتحميل مثال واقعي كامل ببيانات حقيقية الشكل قابلة للتعديل — طريقة سريعة لتجربة الأداة بضغطة واحدة.",
    templateLabels: {
      "plant-maintenance": "تقرير مؤشرات صيانة المصنع",
      "financial-summary": "الملخص المالي الفصلي",
      "exam-analytics": "تحليلات نتائج الامتحانات",
    },
    titleLabel: "عنوان التقرير",
    subtitleLabel: "العنوان الفرعي",
    csvLabel: "بيانات CSV (سطر أول = العناوين)",
    widgetsHeading: (count) => `الودجات (${count})`,
    widgetsHint: "أضف ودجات، اختر واحدة لتعديلها، وشاهد المعاينة الحية أسفل الصفحة.",
    addWidgetAria: "إضافة ودجة",
    widgetLabels: {
      kpi: "بطاقة مؤشر KPI",
      bar: "رسم أعمدة",
      line: "رسم خطي",
      pie: "رسم دائري",
      table: "جدول بيانات",
      text: "نص/استنتاجات",
    },
    widgetTitleLabel: "عنوان الودجة",
    valueColumnLabel: "عمود القيم",
    aggregateLabel: "التجميع",
    aggregateLabels: {
      sum: "المجموع",
      avg: "المتوسط",
      min: "الأدنى",
      max: "الأعلى",
      count: "العدد",
    },
    categoryColumnLabel: "عمود الفئات",
    textLabel: "نص الاستنتاجات",
    textPlaceholder: "اكتب استنتاجاتك هنا…",
    deleteWidget: "حذف الودجة",
    exportJson: "تصدير JSON",
    exportHtml: "تصدير HTML",
    printPdf: "طباعة / حفظ PDF",
    invalidReport: "تقرير غير صالح — تحقق من CSV والودجات.",
    previewTitle: "معاينة حية",
    previewMeta: (rows, columns) => `${rows} صف × ${columns} عمود`,
    sampleSizeSuffix: (count) => `${count} قيمة`,
  },
  en: {
    title: "Visual BI report builder",
    badge: "100% in your browser",
    description: "Pick a ready template or start from scratch: bind CSV data, add widgets (KPIs, charts, tables, findings), then export JSON or HTML or print straight to PDF — nothing is uploaded to any server.",
    templatesLabel: "Ready engineering templates & samples",
    templatesHint: "Press any template to load a complete realistic sample with realistic editable data — a one-click way to try the tool.",
    templateLabels: {
      "plant-maintenance": "Plant maintenance KPI report",
      "financial-summary": "Quarterly financial summary",
      "exam-analytics": "Exam results analytics",
    },
    titleLabel: "Report title",
    subtitleLabel: "Subtitle",
    csvLabel: "CSV data (first row = headers)",
    widgetsHeading: (count) => `Widgets (${count})`,
    widgetsHint: "Add widgets, select one to edit it, and watch the live preview below.",
    addWidgetAria: "Add widget",
    widgetLabels: {
      kpi: "KPI card",
      bar: "Bar chart",
      line: "Line chart",
      pie: "Pie chart",
      table: "Data table",
      text: "Text / findings",
    },
    widgetTitleLabel: "Widget title",
    valueColumnLabel: "Values column",
    aggregateLabel: "Aggregate",
    aggregateLabels: {
      sum: "Sum",
      avg: "Average",
      min: "Minimum",
      max: "Maximum",
      count: "Count",
    },
    categoryColumnLabel: "Categories column",
    textLabel: "Findings text",
    textPlaceholder: "Write your findings here…",
    deleteWidget: "Delete widget",
    exportJson: "Export JSON",
    exportHtml: "Export HTML",
    printPdf: "Print / save PDF",
    invalidReport: "Invalid report — check the CSV and widgets.",
    previewTitle: "Live preview",
    previewMeta: (rows, columns) => `${rows} rows × ${columns} columns`,
    sampleSizeSuffix: (count) => `${count} values`,
  },
};
