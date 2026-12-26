"use client";

import * as React from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { EditorialTrustBadge } from "@/components/shared/trust/editorial-trust-badge";
import { aboutCopyFor } from "./copy";
import { AboutStandardsAndEditorial } from "./about-standards-editorial";
import { AboutCurriculumPanel } from "./about-curriculum-panel";

/**
 * /about authority page view (Wave S2-BRAVE). Client component for AR/EN
 * switching via the shared locale provider; metadata lives in page.tsx.
 * Composition only — standards/editorial and curriculum versioning are
 * modular sections (Constitution §5: no big-file pages).
 */
export function AboutView() {
  const { locale } = useLocale();
  const copy = aboutCopyFor(locale);

  return (
    <div className="space-y-12">
      <section className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        <p className="inline-flex items-center gap-2 rounded-full border border-sector-eng-border bg-sector-eng-soft px-3 py-1 text-xs font-semibold text-sector-eng-strong">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {copy.hero.badge}
        </p>
        <h1 className="mt-4 text-2xl font-bold leading-snug sm:text-3xl">{copy.hero.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {copy.hero.subtitle}
        </p>
        <EditorialTrustBadge variant="panel" className="mt-5" />
      </section>

      <section aria-labelledby="about-identity" className="space-y-4">
        <h2 id="about-identity" className="text-xl font-bold sm:text-2xl">
          {copy.identity.title}
        </h2>
        {copy.identity.paragraphs.map((paragraph) => (
          <p key={paragraph.slice(0, 40)} className="max-w-3xl text-sm leading-relaxed sm:text-base">
            {paragraph}
          </p>
        ))}
      </section>

      <section aria-labelledby="about-honesty" className="space-y-4">
        <h2 id="about-honesty" className="text-xl font-bold sm:text-2xl">
          {copy.honesty.title}
        </h2>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {copy.honesty.intro}
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {copy.honesty.commitments.map((commitment) => (
            <article
              key={commitment.title}
              className="rounded-xl border border-border bg-card p-5 shadow-xs"
            >
              <h3 className="flex items-center gap-2 text-sm font-bold text-foreground">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {commitment.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {commitment.description}
              </p>
            </article>
          ))}
        </div>
      </section>

      <AboutStandardsAndEditorial />
      <AboutCurriculumPanel />

      <section
        aria-labelledby="about-cta"
        className="rounded-2xl border border-border bg-muted/40 p-6 sm:p-8"
      >
        <h2 id="about-cta" className="text-xl font-bold sm:text-2xl">
          {copy.cta.title}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {copy.cta.subtitle}
        </p>
        <ul className="mt-4 flex flex-wrap gap-2.5">
          {copy.cta.links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-xl border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
