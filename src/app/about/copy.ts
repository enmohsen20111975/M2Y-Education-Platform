import type { Locale } from "@/lib/i18n";

/**
 * /about authority-page copy contract (Wave S2-BRAVE — E-E-A-T trust layer).
 * Types live here; translation bodies live in ./copy-ar.ts and ./copy-en.ts
 * (Constitution §5: split by responsibility, full AR/EN parity is
 * guard-tested). This page states M2Y's human editorial identity, the
 * deterministic-calculation honesty policy, the referenced international
 * standards, the Thanaweya Amma methodology, and the editorial review
 * process — every phrase provable, zero generic AI clichés.
 */

export interface AboutStandard {
  /** Short code badge, e.g. "SMRP", kept Latin in both locales. */
  code: string;
  name: string;
  description: string;
}

export interface AboutCommitment {
  title: string;
  description: string;
}

export interface AboutEditorialStep {
  title: string;
  description: string;
}

export interface AboutCopy {
  hero: {
    badge: string;
    title: string;
    subtitle: string;
  };
  identity: {
    title: string;
    paragraphs: readonly string[];
  };
  honesty: {
    title: string;
    intro: string;
    commitments: readonly AboutCommitment[];
  };
  standards: {
    title: string;
    subtitle: string;
    items: readonly AboutStandard[];
  };
  school: {
    title: string;
    paragraphs: readonly string[];
    highlights: readonly string[];
  };
  editorial: {
    title: string;
    subtitle: string;
    steps: readonly AboutEditorialStep[];
  };
  versioning: {
    title: string;
    subtitle: string;
    changelogTitle: string;
    overridesTitle: string;
    maintenanceNote: string;
  };
  cta: {
    title: string;
    subtitle: string;
    links: readonly { label: string; href: string }[];
  };
}

import { ABOUT_COPY_AR } from "./copy-ar";
import { ABOUT_COPY_EN } from "./copy-en";

export { ABOUT_COPY_AR, ABOUT_COPY_EN };

/** Resolves the /about copy for the active locale (defaults to Arabic). */
export function aboutCopyFor(locale: Locale): AboutCopy {
  return locale === "en" ? ABOUT_COPY_EN : ABOUT_COPY_AR;
}
