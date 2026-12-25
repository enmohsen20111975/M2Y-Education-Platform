import type { Metadata } from "next";
import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";
import { ClosingCta } from "./_home/closing-cta";
import { HomeHero } from "./_home/hero";
import { HowItWorks } from "./_home/how-it-works";
import { LeadMagnetStrip } from "./_home/lead-magnet-strip";
import { PortalShowcase } from "./_home/portal-showcase";
import { TrustStats } from "./_home/trust-stats";

/** W8-C ships exactly two live simulators (electrical DC + hydraulic). */
const LIVE_SIMULATOR_COUNT = 2;
/** The commercial offering is the 7-certification engineers track (Wave UX-2). */
const CERTIFICATION_COUNT = 7;
/** W7 ships exactly three browser-native free tools. */
const FREE_TOOL_COUNT = 3;

/**
 * Commercial conversion landing page (Wave UX-2). Composition only — every
 * section is a modular client section under src/app/_home/ (Constitution
 * §5: no big-file pages), locale-aware via the shared provider with an
 * Arabic-first SSR snapshot. Trust stats are computed here on the server
 * from canonical registries — honest numbers, never fabricated.
 */
export const metadata: Metadata = {
  title: "M2Y Education — بوابة المهندسين والشهادات الدولية وبوابة الثانوية العلمية",
  description:
    "سبع شهادات دولية وحاسبات ومحاكيات هندسية للمهندسين والمحترفين، ومنهج رياضيات وفيزياء كامل بالمختبرات التفاعلية لطلاب الثانوية العلمية — مع ثلاث أدوات مجانية تعمل بالكامل داخل المتصفح.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const stats = {
    certifications: CERTIFICATION_COUNT,
    calculators: CALCULATORS.length,
    simulators: LIVE_SIMULATOR_COUNT,
    freeTools: FREE_TOOL_COUNT,
  };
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
