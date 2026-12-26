import type { Metadata } from "next";
import { computePlatformStats } from "./_home/platform-stats";
import { ClosingCta } from "./_home/closing-cta";
import { HomeHero } from "./_home/hero";
import { HowItWorks } from "./_home/how-it-works";
import { LeadMagnetStrip } from "./_home/lead-magnet-strip";
import { PortalShowcase } from "./_home/portal-showcase";
import { TrustStats } from "./_home/trust-stats";

/**
 * Commercial conversion landing page (Wave UX-2 + S1-Brave IA). Composition
 * only — every section is a modular client section under src/app/_home/
 * (Constitution §5: no big-file pages), locale-aware via the shared provider
 * with an Arabic-first SSR snapshot. Trust stats are computed here on the
 * server from canonical registries via `computePlatformStats()` — 7
 * certifications, 20 calculators, 298 equations, 22 academy courses,
 * 4 simulators, 400+ school videos, 4 free tools. Honest numbers, never
 * fabricated, zero stale hardcoded constants.
 */
export const metadata: Metadata = {
  title: "M2Y Education — بوابة المهندسين والشهادات الدولية وبوابة الثانوية العلمية",
  description:
    "سبع شهادات دولية، 20 حاسبة هندسية، 298 معادلة تفاعلية، 22 مقرراً هندسياً، ومحاكيات صناعية حية للمهندسين والمحترفين — ومنهج رياضيات وفيزياء كامل بأكاديمية فيديو (400+ فيديو) ومختبرات تفاعلية لطلاب الثانوية العلمية — مع أربع أدوات مجانية تعمل بالكامل داخل المتصفح.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const stats = computePlatformStats();
  return (
    <div className="space-y-12">
      <HomeHero />
      <PortalShowcase />
      <LeadMagnetStrip />
      <TrustStats stats={stats} />
      <HowItWorks />
      <ClosingCta />
    </div>
  );
}
