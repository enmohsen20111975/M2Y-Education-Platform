import type { Metadata } from "next";
import { ClosingCta } from "./_home/closing-cta";
import { HomeHero } from "./_home/hero";
import { HowItWorks } from "./_home/how-it-works";
import { LeadMagnetStrip } from "./_home/lead-magnet-strip";
import { ProductShowcase } from "./_home/product-showcase";

/**
 * Commercial conversion landing page (Wave W8-B). Composition only — every
 * section is a modular server component under src/app/_home/ (Constitution
 * §5: no big-file pages) and all copy lives in ./_home/copy.ts. Rendered
 * inside the shared AppShell (NavBar + sticky footer) for one design system.
 */
export const metadata: Metadata = {
  title: "M2Y Education — من الثانوية إلى الاحتراف الهندسي والشهادات العالمية",
  description:
    "شهادة CMRP، حاسبات هندسية مرجعية، ومنهج الثانوية العلمية في منصة عربية ثنائية اللغة. ابدأ مجاناً بأدوات التحليل وPDF والمخططات، أو اشترك في المسار الاحترافي.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <div className="space-y-12">
      <HomeHero />
      <ProductShowcase />
      <LeadMagnetStrip />
      <HowItWorks />
      <ClosingCta />
    </div>
  );
}
