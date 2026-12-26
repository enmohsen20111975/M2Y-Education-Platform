import type { Metadata } from "next";
import { ARABIC_GUIDE_BADGE, hasArabicGuide } from "@/domains/engineering/academy/arabic-guides";
import { countCourseCrossLinks } from "@/domains/engineering/academy/course-crosslinks";
import { listAcademySummaries } from "@/domains/engineering/academy/academy-service";
import { AcademyExplorer, type AcademyCourseMeta } from "./academy-explorer";

export const metadata: Metadata = {
  title: "أكاديمية الأسس الهندسية — 22 مقررًا جامعيًا | M2Y Education",
  description:
    "22 مقررًا أكاديميًا كاملًا بمصادر جامعية حقيقية، مع طبقة شرح عربي معمّقة لكل مقرر (أهداف ومفاهيم ومعادلات KaTeX وملاحظات صناعية) وربط مباشر بأدوات المنصة الحيّة: المحاكيات والحاسبات والمعادلات وخطوط الحساب.",
};

/**
 * Engineering foundation academy index (P2-Academy-22 + S1-OPERA): server
 * page assembles the light summaries payload plus per-course meta (Arabic
 * guide presence, live-tool cross-link count) and the bilingual content
 * badge; the client explorer renders the locale-aware hub chrome.
 */
export default function EngineeringAcademyPage() {
  const summaries = listAcademySummaries();
  const metaBySlug: Record<string, AcademyCourseMeta> = {};
  for (const summary of summaries) {
    const slug = summary.course.slug;
    metaBySlug[slug] = {
      hasGuide: hasArabicGuide(slug),
      crossLinkCount: countCourseCrossLinks(slug),
    };
  }
  return <AcademyExplorer summaries={summaries} metaBySlug={metaBySlug} contentBadge={ARABIC_GUIDE_BADGE} />;
}
