import { parseDatasetCsv } from "./report-service";
import type { ReportDataset, ReportDoc } from "./types";

/**
 * The three ready BI report templates (P2-Pro-Tools wave, adapted from the
 * staged TemplateManager): Plant Maintenance KPI, Financial Summary and Exam
 * Analytics — each a complete ReportDoc with realistic seed data, fully
 * editable in the builder.
 */

const MAINTENANCE_CSV = `الجهاز,ساعات التوقف,أوامر العمل,التوفر%,تكلفة الصيانة
مضخة التغذية P-101,14,9,97.1,4200
مضخة الطرد P-202,26,14,94.4,6100
ضاغط الهواء C-301,9,6,98.2,3800
مبادل حراري E-401,5,3,99.0,2100
حزام النقل B-501,18,11,95.6,2900`;

const FINANCE_CSV = `الشهر,الإيراد,المصروف,الربح
يناير,128000,92000,36000
فبراير,134500,88500,46000
مارس,142000,96000,46000
أبريل,139000,101500,37500
مايو,151000,97000,54000`;

const EXAM_CSV = `الفصل,عدد الطلاب,المتوسط,نسبة النجاح%,الغائبين
العاشر أ,32,78.5,87.5,2
العاشر ب,30,74.2,80.0,3
الحادي عشر أ,28,81.3,92.9,1
الحادي عشر ب,31,69.8,74.2,4
الثاني عشر أ,26,85.1,96.2,0`;

function doc(title: string, subtitle: string, csv: string, widgets: ReportDoc["widgets"]): ReportDoc {
  const dataset: ReportDataset = parseDatasetCsv(csv);
  return { title, subtitle, dataset, widgets };
}

export const PLANT_MAINTENANCE_REPORT: ReportDoc = doc(
  "تقرير مؤشرات صيانة المصنع",
  "أداء الأجهزة الحيوية: التوقف والتوفر وتكلفة الصيانة — دورة مايو 2026",
  MAINTENANCE_CSV,
  [
    { id: "w1", type: "kpi", title: "إجمالي ساعات التوقف", column: "ساعات التوقف", aggregate: "sum" },
    { id: "w2", type: "kpi", title: "متوسط التوفر", column: "التوفر%", aggregate: "avg" },
    { id: "w3", type: "bar", title: "ساعات التوقف حسب الجهاز", categoryColumn: "الجهاز", column: "ساعات التوقف", aggregate: "sum" },
    { id: "w4", type: "pie", title: "توزيع تكلفة الصيانة", categoryColumn: "الجهاز", column: "تكلفة الصيانة", aggregate: "sum" },
    { id: "w5", type: "table", title: "جدول الأجهزة التفصيلي" },
    {
      id: "w6",
      type: "text",
      title: "الاستنتاجات والتوصيات",
      text: "مضخة الطرد P-202 تسجل أعلى توقف (26 ساعة) وتكلفة (6,100) — يُوصى بجدولة إصلاح شامل وإعادة معايرة الحماية الحرارية. متوسط التوفر العام 96.9% وهو ضمن المستهدف (≥95%) مع رفع أولوية الجهازين B-501 وP-202 في خطة الصيانة الوقائية للربع القادم.",
    },
  ],
);

export const FINANCIAL_SUMMARY_REPORT: ReportDoc = doc(
  "الملخص المالي الفصلي",
  "الإيراد والمصروف والربح على مدى خمسة أشهر — مقارنة الأداء",
  FINANCE_CSV,
  [
    { id: "w1", type: "kpi", title: "إجمالي الإيراد", column: "الإيراد", aggregate: "sum" },
    { id: "w2", type: "kpi", title: "أعلى ربح شهري", column: "الربح", aggregate: "max" },
    { id: "w3", type: "line", title: "اتجاه الإيراد الشهري", categoryColumn: "الشهر", column: "الإيراد", aggregate: "sum" },
    { id: "w4", type: "bar", title: "الربح الشهري", categoryColumn: "الشهر", column: "الربح", aggregate: "sum" },
    { id: "w5", type: "table", title: "الجدول المالي التفصيلي" },
    {
      id: "w6",
      type: "text",
      title: "قراءة مالية",
      text: "الإيراد في اتجاه صاعد بثبات (+18% من يناير إلى مايو) مع قفزة الربح في مايو (54,000) نتيجة انخفاض المصروف رغم أعلى إيراد — استمرار انضباط المصروفات تحت 100,000 يحافظ على هامش الربح فوق 30%.",
    },
  ],
);

export const EXAM_ANALYTICS_REPORT: ReportDoc = doc(
  "تحليلات نتائج الامتحانات",
  "متوسطات ونسب النجاح والغياب حسب الفصل — الفصل الدراسي الأول",
  EXAM_CSV,
  [
    { id: "w1", type: "kpi", title: "متوسط المجموع العام", column: "المتوسط", aggregate: "avg" },
    { id: "w2", type: "kpi", title: "إجمالي الطلاب", aggregate: "count" },
    { id: "w3", type: "bar", title: "المتوسط حسب الفصل", categoryColumn: "الفصل", column: "المتوسط", aggregate: "sum" },
    { id: "w4", type: "pie", title: "توزيع الطلاب على الفصول", categoryColumn: "الفصل", column: "عدد الطلاب", aggregate: "sum" },
    { id: "w5", type: "table", title: "الجدول التفصيلي للفصول" },
    {
      id: "w6",
      type: "text",
      title: "خلاصة الأداء",
      text: "الثاني عشر أ يتصدر (متوسط 85.1 ونجاح 96.2%) بينما الحادي عشر ب يحتاج تدخلاً (متوسط 69.8 ونجاح 74.2% و4 غيابات) — يُوصى بخطة دعم رياضيات صباحية وربط الغياب بمتابعة أولياء الأمور.",
    },
  ],
);

export const REPORT_TEMPLATES: readonly { id: string; title: string; doc: ReportDoc }[] = [
  { id: "plant-maintenance", title: "تقرير مؤشرات صيانة المصنع", doc: PLANT_MAINTENANCE_REPORT },
  { id: "financial-summary", title: "الملخص المالي الفصلي", doc: FINANCIAL_SUMMARY_REPORT },
  { id: "exam-analytics", title: "تحليلات نتائج الامتحانات", doc: EXAM_ANALYTICS_REPORT },
];
