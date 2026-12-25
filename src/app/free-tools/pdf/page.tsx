import type { Metadata } from "next";
import { PdfStudioView } from "./pdf-studio-view";

export const metadata: Metadata = {
  title: "استوديو PDF المجاني | أدوات M2Y المجانية",
  description:
    "فحص ودمج وتقسيم ملفات PDF مجاناً داخل متصفحك — معالجة كاملة محلياً عبر pdf-lib بدون رفع أي ملف إلى السيرفر.",
  alternates: { canonical: "/free-tools/pdf" },
};

/** Free PDF studio — Wave W7 (100% client-side pdf-lib, zero server compute). */
export default function PdfStudioPage() {
  return <PdfStudioView />;
}
