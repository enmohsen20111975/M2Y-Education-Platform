/**
 * Bilingual chrome labels for the browser-native PDF Table Extractor
 * (S3-OPERA). The tool markets itself honestly: it reads the PDF vector text
 * layer with coordinate clustering — explicitly NOT OCR and NOT AI.
 */

export interface PdfTablesChromeLabels {
  badge: string;
  title: string;
  subtitle: string;
  uploadLabel: string;
  uploadHint: string;
  sampleLabel: string;
  resetLabel: string;
  previewTitle: string;
  editHint: string;
  statsRows: string;
  statsColumns: string;
  statsSource: string;
  copyCsv: string;
  downloadCsv: string;
  downloadTsv: string;
  downloadJson: string;
  copied: string;
  emptyTitle: string;
  emptyHint: string;
  loading: string;
  errorText: string;
  honestyNote: string;
}

export const PDF_TABLES_LABELS: Readonly<Record<"ar" | "en", PdfTablesChromeLabels>> = {
  ar: {
    badge: "استخراج جداول PDF",
    title: "مستخرج الجداول من PDF — محلي 100% في المتصفح",
    subtitle:
      "ارفع ملف PDF محلي أو جرّب جدول بيانات هندسي جاهز بنقرة واحدة — نقرأ طبقة النص المتجهي بـ pdf.js ونجمع الخلايا بإحداثياتها (تجميع صفوف/أعمدة هندسي)، ثم تحرير مباشر وتصدير CSV/TSV/JSON فورًا. لا OCR ولا خدمات سحابية ولا ذكاء اصطناعي — كل شيء يعمل في متصفحك.",
    uploadLabel: "رفع ملف PDF",
    uploadHint: "الملف لا يُرفع لأي خادم — يُقرأ داخل المتصفح فقط.",
    sampleLabel: "جرّب جدول بيانات هندسي جاهز",
    resetLabel: "مسح الجدول",
    previewTitle: "معاينة الجدول المستخرج (قابل للتحرير)",
    editHint: "انقر أي خلية لتعديلها قبل التصدير.",
    statsRows: "صفًا",
    statsColumns: "عمودًا",
    statsSource: "المصدر",
    copyCsv: "نسخ CSV",
    downloadCsv: "تحميل CSV",
    downloadTsv: "تحميل TSV",
    downloadJson: "تحميل JSON",
    copied: "تم النسخ ✓",
    emptyTitle: "لا يوجد جدول بعد",
    emptyHint: "ارفع ملف PDF يحتوي جدولًا نصيًا (وليس صورة ممسوحة) أو جرّب العينة الجاهزة.",
    loading: "جارٍ قراءة الـPDF داخل متصفحك…",
    errorText: "تعذّر استخراج جدول من هذا الملف — تأكد أنه PDF نصي وليس صورة ممسوحة.",
    honestyNote: "الطريقة: طبقة نص PDF المتجهية عبر pdf.js ثم تجميع إحداثي صفوف/أعمدة — بدون OCR، بدون إنترنت، بدون ادعاءات ذكاء اصطناعي.",
  },
  en: {
    badge: "PDF Table Extraction",
    title: "PDF Table Extractor — 100% local, in your browser",
    subtitle:
      "Upload a local PDF or load the ready engineering datasheet with one click — we read the vector text layer with pdf.js and cluster cells by coordinates (geometric row/column clustering), then edit inline and export CSV/TSV/JSON instantly. No OCR, no cloud services, no AI — everything runs in your browser.",
    uploadLabel: "Upload PDF file",
    uploadHint: "The file never leaves your browser — it is read locally only.",
    sampleLabel: "Load Sample Engineering Datasheet Table",
    resetLabel: "Clear table",
    previewTitle: "Extracted table preview (editable)",
    editHint: "Click any cell to edit it before exporting.",
    statsRows: "rows",
    statsColumns: "columns",
    statsSource: "Source",
    copyCsv: "Copy CSV",
    downloadCsv: "Download CSV",
    downloadTsv: "Download TSV",
    downloadJson: "Download JSON",
    copied: "Copied ✓",
    emptyTitle: "No table yet",
    emptyHint: "Upload a PDF containing a text table (not a scanned image), or try the ready sample.",
    loading: "Reading the PDF inside your browser…",
    errorText: "Could not extract a table from this file — make sure it is a text-based PDF, not a scan.",
    honestyNote: "Method: the PDF vector text layer via pdf.js then coordinate row/column clustering — no OCR, no network, no AI claims.",
  },
};

export function pdfTablesLabels(locale: string): PdfTablesChromeLabels {
  return PDF_TABLES_LABELS[locale === "en" ? "en" : "ar"];
}
