import type { Locale } from "@/lib/i18n";

/**
 * Landing-page copy contract (Wave UX-2 + S1-Brave IA — bilingual,
 * portal-separated). Types live here; translation bodies live in
 * ./copy-ar.ts and ./copy-en.ts (Constitution §5: split by responsibility).
 * Commercial home copy is module-owned content per the sub-project
 * ownership rules (§7); every string exists in AR and EN so neither locale
 * ever shows floating foreign text. The mandated hero CTAs quote the Wave
 * UX-2 brief verbatim in Arabic.
 */

export interface HomeCta {
  label: string;
  href: string;
  description: string;
}

export interface PortalCardCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  highlights: readonly string[];
  chips: readonly string[];
  ctaLabel: string;
  ctaHref: string;
  quickLinks: readonly HomeCta[];
}

export interface LeadMagnetItem {
  href: string;
  title: string;
  description: string;
  icon: "chart" | "pdf" | "diagram" | "report";
}

export interface HowItWorksStep {
  icon: "compass" | "shield" | "zap";
  title: string;
  description: string;
}

export interface HomeCopy {
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaPrimary: HomeCta;
  ctaSecondary: HomeCta;
  ctaTertiary: HomeCta;
  portalsIntro: { title: string; subtitle: string };
  engineersPortal: PortalCardCopy;
  schoolPortal: PortalCardCopy;
  leadMagnet: { title: string; subtitle: string; note: string; items: readonly LeadMagnetItem[] };
  howItWorks: { title: string; subtitle: string; steps: readonly HowItWorksStep[] };
  stats: {
    certificationsLabel: string;
    calculatorsLabel: string;
    equationsLabel: string;
    academyCoursesLabel: string;
    simulatorsLabel: string;
    schoolVideosLabel: string;
    freeToolsLabel: string;
  };
  closing: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    secondaryHref: string;
    schoolHint: string;
    schoolHref: string;
  };
}

import { HOME_COPY_AR } from "./copy-ar";
import { HOME_COPY_EN } from "./copy-en";

export { HOME_COPY_AR, HOME_COPY_EN };

/** Resolves the landing copy for the active locale (defaults to Arabic). */
export function homeCopyFor(locale: Locale): HomeCopy {
  return locale === "en" ? HOME_COPY_EN : HOME_COPY_AR;
}
