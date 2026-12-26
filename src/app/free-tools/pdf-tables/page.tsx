import type { Metadata } from "next";
import { PdfTablesView } from "./pdf-tables-view";

export const metadata: Metadata = {
  title: "مستخرج الجداول من PDF — محلي 100% | M2Y Education",
  description:
    "مستخرج جداول PDF يعمل بالكامل داخل متصفحك: قراءة طبقة النص المتجهي عبر pdf.js وتجميع الخلايا بالإحداثيات، تحرير مباشر للجدول، وتصدير CSV/TSV/JSON فورًا — مع جدول بيانات هندسي جاهز للتجربة بنقرة واحدة. بدون OCR وبدون خدمات سحابية.",
};

/** Browser-native PDF Table Extractor page (S3-OPERA) — client-only. */
export default function PdfTablesPage() {
  return <PdfTablesView />;
}
