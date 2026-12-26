import type { Metadata } from "next";
import { AboutJsonLd } from "./about-json-ld";
import { AboutView } from "./about-view";

/**
 * /about — Editorial & Engineering Authority page (Wave S2-BRAVE).
 * Static, SEO-first composition: metadata + AboutPage JSON-LD render on the
 * server; the view switches AR/EN through the shared locale provider with an
 * Arabic-first SSR snapshot (same contract as the home page).
 */
export const metadata: Metadata = {
  title: "عن المنهجية والخبراء — هيئة التحرير الهندسية والتعليمية | M2Y Education",
  description:
    "صفحة الخبرة والثقة (E-E-A-T): الخلفية الهندسية الميدانية لفريق M2Y، سياسة الصدق التقني 100% (حسابات حتمية بلا أي وعود غير مدعومة)، المعايير الدولية المرجعية (SMRP، ISO 55000، IEC، NEC، ASME، API)، منهجية الثانوية العامة المصرية، وعملية المراجعة التحريرية الموثقة مع سجل إصدارات المنهج 2025/2026.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <AboutJsonLd />
      <AboutView />
    </>
  );
}
