import type { Metadata } from "next";
import { DataAnalyzerView } from "./data-analyzer-view";

export const metadata: Metadata = {
  title: "محلل البيانات السريع (CSV) | أدوات M2Y المجانية",
  description:
    "حلّل ملفات CSV فورياً داخل المتصفح: إحصاءات وصفية، وسط، انحراف معياري، ارتباط بيرسون — بدون رفع ملفات وبدون حساب.",
  alternates: { canonical: "/free-tools/data-analyzer" },
};

/** Free CSV data analyzer — Wave W7 over the canonical W7 domain engine. */
export default function DataAnalyzerPage() {
  return <DataAnalyzerView />;
}
