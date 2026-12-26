import type { Locale } from "@/lib/i18n";

/**
 * Bilingual UI copy for the dedicated calculator workspace
 * (/engineering/[slug] — Wave S1 — Edge). Local to this folder because the
 * shared PlatformCopy keys belong to another wave's scope (zero overlap).
 */

export interface SlugCopy {
  referenceExamplesBadge: string;
  inputsTitle: string;
  inputsHint: string;
  running: string;
  runCta: string;
  saving: string;
  saveCta: string;
  savedTitle: string;
  savedMessage: string;
  runFailed: string;
  saveFailed: string;
  validationFailed: string;
  emptyResultMessage: string;
  equationsTitle: string;
  examplesTitle: string;
  examplesHint: string;
  loginCta: string;
  historyTitle: string;
  historyHint: string;
  exportCsv: string;
  refresh: string;
  refreshAria: string;
  historyCaption: string;
  historyEmptyTitle: string;
  historyEmptyMessage: string;
  colStatus: string;
  colInputs: string;
  colOutputs: string;
  retry: string;
  pdfBusy: string;
  pdfExportCta: string;
  pdfExportHint: string;
  pdfLockedTitle: string;
  pdfLockedMessage: string;
  pdfLockedAnonymous: string;
  pdfLockedUpgrade: string;
  pdfLoginCta: string;
  pdfUpgradeCta: string;
  pdfFailed: string;
}

export const SLUG_COPY: Record<Locale, SlugCopy> = {
  ar: {
    referenceExamplesBadge: "مثال مرجعي",
    inputsTitle: "مدخلات الحساب",
    inputsHint: "كل القيم بالوحدات القياسية الموضحة بجانب كل حقل.",
    running: "جارٍ الحساب...",
    runCta: "احسب عبر الخادم",
    saving: "جارٍ الحفظ...",
    saveCta: "حفظ النتيجة",
    savedTitle: "تم حفظ النتيجة",
    savedMessage: "أُضيفت هذه النتيجة إلى سجل عملياتك.",
    runFailed: "تعذر تنفيذ الحساب، حاول مرة أخرى.",
    saveFailed: "تعذر حفظ النتيجة، حاول مرة أخرى.",
    validationFailed: "تحقق من القيم المدخلة قبل الحساب.",
    emptyResultMessage: "أدخل القيم المطلوبة ثم اضغط زر الحساب — يتم التنفيذ عبر واجهة الخادم المعتمدة.",
    equationsTitle: "المعادلات المستخدمة",
    examplesTitle: "أمثلة مرجعية مقاسة",
    examplesHint: "اضغط على أي مثال لتعبئة مدخلاته المعتمدة من المراجع.",
    loginCta: "تسجيل الدخول",
    historyTitle: "سجل العمليات المحفوظة لهذه الحاسبة",
    historyHint: "نتائجك المحفوظة عبر حساب موحد — تصدير CSV متاح للحساب المسجل.",
    exportCsv: "تصدير CSV",
    refresh: "تحديث",
    refreshAria: "تحديث السجل",
    historyCaption: "سجل عمليات حاسبة",
    historyEmptyTitle: "لا توجد عمليات محفوظة بعد",
    historyEmptyMessage: "اضغط «حفظ النتيجة» بعد أي حساب لتظهر هنا.",
    colStatus: "الحالة",
    colInputs: "المدخلات",
    colOutputs: "المخرجات",
    retry: "إعادة المحاولة",
    pdfBusy: "جارٍ توليد التقرير...",
    pdfExportCta: "تصدير تقرير PDF هندسي",
    pdfExportHint: "ورقة حسابية رسمية بالمدخلات والنتائج والوحدات — جاهزة للإرفاق في مستندات العملاء والمصانع.",
    pdfLockedTitle: "تقارير PDF الهندسية الاحترافية",
    pdfLockedMessage: "ميزة اشتراك Engineering Pro: صدّر كل حساب كورقة حسابية هندسية منسقة بعنوان الحاسبة والمدخلات والنتائج والتحذيرات —",
    pdfLockedAnonymous: "سجّل الدخول أولاً لتفعيل الميزة.",
    pdfLockedUpgrade: "ترقية الاشتراك من لوحة المتعلم.",
    pdfLoginCta: "تسجيل الدخول",
    pdfUpgradeCta: "ترقية الاشتراك",
    pdfFailed: "تعذر توليد تقرير الـ PDF، حاول تشغيل الحساب مرة أخرى.",
  },
  en: {
    referenceExamplesBadge: "reference example",
    inputsTitle: "Calculation inputs",
    inputsHint: "All values use the standard units shown next to each field.",
    running: "Computing...",
    runCta: "Run on server",
    saving: "Saving...",
    saveCta: "Save result",
    savedTitle: "Result saved",
    savedMessage: "This run was added to your run history.",
    runFailed: "The calculation failed, please try again.",
    saveFailed: "Could not save the result, please try again.",
    validationFailed: "Check the entered values before running.",
    emptyResultMessage: "Enter the required values and press the run button — execution goes through the canonical server API.",
    equationsTitle: "Equations used",
    examplesTitle: "Measured reference examples",
    examplesHint: "Press any example to fill in its textbook-verified inputs.",
    loginCta: "Sign in",
    historyTitle: "Saved run history for this calculator",
    historyHint: "Your saved runs under one unified account — CSV export for signed-in accounts.",
    exportCsv: "Export CSV",
    refresh: "Refresh",
    refreshAria: "Refresh history",
    historyCaption: "Run history",
    historyEmptyTitle: "No saved runs yet",
    historyEmptyMessage: "Press “Save result” after any run and it will appear here.",
    colStatus: "Status",
    colInputs: "Inputs",
    colOutputs: "Outputs",
    retry: "Retry",
    pdfBusy: "Generating report...",
    pdfExportCta: "Export engineering PDF report",
    pdfExportHint: "A formal calculation sheet with inputs, results and units — ready to attach in client and plant documents.",
    pdfLockedTitle: "Professional engineering PDF reports",
    pdfLockedMessage: "Engineering Pro subscription feature: export every run as a formatted engineering calculation sheet with the calculator title, inputs, results and warnings —",
    pdfLockedAnonymous: "Sign in first to enable the feature.",
    pdfLockedUpgrade: "Upgrade your subscription from the learner dashboard.",
    pdfLoginCta: "Sign in",
    pdfUpgradeCta: "Upgrade subscription",
    pdfFailed: "Could not generate the PDF report, try running the calculation again.",
  },
};
