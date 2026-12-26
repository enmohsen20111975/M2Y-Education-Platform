/**
 * Bilingual chrome labels for the cheat-sheets studio (S2-OPERA). The shell
 * copy files are owned elsewhere, so the studio owns this canonical AR/EN
 * dictionary — consumed by every client view under /school/cheatsheets/**.
 */

export interface CheatsheetsChromeLabels {
  hubBadge: string;
  hubTitle: string;
  hubSubtitle: string;
  subjectFilterAria: string;
  unitsFilterAria: string;
  unitsCountBadge: string;
  formulasBadge: string;
  trapsBadge: string;
  shortcutsBadge: string;
  previewTitle: string;
  posterPreviewTitle: string;
  downloadPng: string;
  downloadSvg: string;
  printA4: string;
  exportHint: string;
  summaryTitle: string;
  formulasTitle: string;
  colFormula: string;
  colMeaning: string;
  colUnit: string;
  decisionTitle: string;
  trapsTitle: string;
  shortcutsTitle: string;
  reviewedBadge: string;
  shareHint: string;
}

export const CHEATSHEETS_LABELS: Readonly<Record<"ar" | "en", CheatsheetsChromeLabels>> = {
  ar: {
    hubBadge: "بطاقات التلخيص البصرية",
    hubTitle: "استوديو بطاقات التلخيص — ثانوية عامة 2025/2026",
    hubSubtitle:
      "8 وحدات أساسية من رياضيات وفيزياء الثانوية العامة المصرية، كل وحدة بطاقة إنفوجرافيك واحدة تحمل زتونة ليلة الامتحان وجداول القوانين والوحدات وخريطة «متى تستخدم أي قانون؟» وأخطر 5 فخاخ امتحانية واختصارات MCQ — حمّلها صورة PNG/SVG أو اطبعها A4 وشاركها على واتساب وتيليجرام.",
    subjectFilterAria: "تصفية حسب المادة",
    unitsFilterAria: "اختيار الوحدة",
    unitsCountBadge: "وحدات",
    formulasBadge: "قانونًا",
    trapsBadge: "فخاخ امتحانية",
    shortcutsBadge: "اختصارات",
    previewTitle: "معاينة البطاقة الكاملة",
    posterPreviewTitle: "معاينة البوستر القابل للتحميل (A4)",
    downloadPng: "تحميل صورة للمراجعة",
    downloadSvg: "تحميل SVG",
    printA4: "طباعة A4",
    exportHint: "تصدير 100% داخل متصفحك — بلا خوادم ولا اشتراكات، شارك الصورة على واتساب وتيليجرام مباشرة.",
    summaryTitle: "زتونة الوحدة ليلة الامتحان",
    formulasTitle: "القوانين الأساسية والوحدات",
    colFormula: "القانون",
    colMeaning: "المعنى الهندسي",
    colUnit: "الوحدة SI",
    decisionTitle: "متى تستخدم أي قانون؟",
    trapsTitle: "أشهر 5 فخاخ امتحانية",
    shortcutsTitle: "اختصارات سريعة للـMCQ",
    reviewedBadge: "منهج 2025/2026",
    shareHint: "مناسب للمشاركة في الجروبات: صورة واحدة تلخص الوحدة كاملة.",
  },
  en: {
    hubBadge: "Visual Cheat Sheets",
    hubTitle: "Cheat-Sheets Studio — Thanaweya Amma 2025/2026",
    hubSubtitle:
      "8 core Egyptian Thanaweya Amma math & physics units — each with a single exam-night infographic: the teacher's summary, formula tables with SI units, a “which law to use?” decision map, the top 5 exam traps and MCQ shortcuts. Download as PNG/SVG or print A4 and share on WhatsApp/Telegram.",
    subjectFilterAria: "Filter by subject",
    unitsFilterAria: "Select a unit",
    unitsCountBadge: "units",
    formulasBadge: "formulas",
    trapsBadge: "exam traps",
    shortcutsBadge: "shortcuts",
    previewTitle: "Full card preview",
    posterPreviewTitle: "Downloadable poster preview (A4)",
    downloadPng: "Download review image",
    downloadSvg: "Download SVG",
    printA4: "Print A4",
    exportHint: "100% in-browser export — no servers, no subscriptions; share the image on WhatsApp & Telegram directly.",
    summaryTitle: "Exam-night summary",
    formulasTitle: "Core formulas & SI units",
    colFormula: "Formula",
    colMeaning: "Meaning",
    colUnit: "SI unit",
    decisionTitle: "Which law to use?",
    trapsTitle: "Top 5 exam traps",
    shortcutsTitle: "Quick MCQ shortcuts",
    reviewedBadge: "Curriculum 2025/2026",
    shareHint: "Perfect for study groups: one image that summarizes the whole unit.",
  },
};

/** Resolves chrome labels for the active locale (falls back to Arabic). */
export function cheatsheetsLabels(locale: string): CheatsheetsChromeLabels {
  return CHEATSHEETS_LABELS[locale === "en" ? "en" : "ar"];
}
