import type { Metadata } from "next";
import { FreeToolsView } from "./free-tools-view";

export const metadata: Metadata = {
  title: "الأدوات المجانية | M2Y Education",
  description:
    "محلل بيانات CSV، استوديو PDF للدمج والتقسيم، واستوديو مخططات هندسية — أدوات مجانية تعمل بالكامل داخل المتصفح بدون حساب أو رفع ملفات.",
  alternates: { canonical: "/free-tools" },
};

/** Free lead-magnet hub — Wave W7 (docs/04: every free tool ends with a CTA). */
export default function FreeToolsPage() {
  return <FreeToolsView />;
}
