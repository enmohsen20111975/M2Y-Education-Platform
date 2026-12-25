"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, FlaskConical, HardHat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { homeCopyFor, type PortalCardCopy } from "./copy";

/**
 * Two-portal commercial showcase (Wave UX-2): the heart of the portal
 * separation. The professional sector (royal blue/indigo surface) and the
 * high-school science sector (warm amber surface) are visually separated
 * color-coded cards — same design system, distinct sector identity.
 */
export function PortalShowcase() {
  const { locale } = useLocale();
  const copy = homeCopyFor(locale);
  return (
    <section aria-labelledby="home-portals-title" className="space-y-6">
      <div className="text-center">
        <h2 id="home-portals-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {copy.portalsIntro.title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {copy.portalsIntro.subtitle}
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <EngineersPortalCard copy={copy.engineersPortal} />
        <SchoolPortalCard copy={copy.schoolPortal} />
      </div>
    </section>
  );
}

function EngineersPortalCard({ copy }: { copy: PortalCardCopy }) {
  return (
    <article className="surface-portal-engineers flex h-full flex-col gap-5 rounded-2xl border border-sector-eng-border p-6 shadow-xs sm:p-8">
      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-sector-eng-border bg-sector-eng-soft px-3 py-1 text-sm font-semibold text-sector-eng-strong">
        <HardHat className="h-4 w-4" aria-hidden="true" />
        {copy.eyebrow}
      </span>
      <h3 className="text-xl font-bold leading-snug sm:text-2xl">{copy.title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{copy.subtitle}</p>
      <ul className="space-y-2.5 text-sm">
        {copy.highlights.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sector-eng" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-2" aria-label={copy.eyebrow}>
        {copy.chips.map((chip) => (
          <li key={chip} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            {chip}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-3">
        <Button
          asChild
          className="gradient-badge-eng h-11 border-0 text-sector-eng-foreground hover:opacity-95"
        >
          <Link href={copy.ctaHref}>
            <span>{copy.ctaLabel}</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          {copy.quickLinks.map((quick) => (
            <Link
              key={quick.href}
              href={quick.href}
              className="inline-flex items-center gap-1 rounded-md border border-sector-eng-border px-2.5 py-1.5 text-xs font-medium text-sector-eng-strong transition-colors hover:bg-sector-eng-soft"
            >
              {quick.label}
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}

function SchoolPortalCard({ copy }: { copy: PortalCardCopy }) {
  return (
    <article className="surface-portal-school flex h-full flex-col gap-5 rounded-2xl border border-sector-school-border p-6 shadow-xs sm:p-8">
      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-sector-school-border bg-sector-school-soft px-3 py-1 text-sm font-semibold text-sector-school-strong">
        <FlaskConical className="h-4 w-4" aria-hidden="true" />
        {copy.eyebrow}
      </span>
      <h3 className="text-xl font-bold leading-snug sm:text-2xl">{copy.title}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{copy.subtitle}</p>
      <ul className="space-y-2.5 text-sm">
        {copy.highlights.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sector-school" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-2" aria-label={copy.eyebrow}>
        {copy.chips.map((chip) => (
          <li key={chip} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
            {chip}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-col gap-3">
        <Button
          asChild
          size="lg"
          className="h-11 bg-sector-school text-base text-sector-school-foreground hover:bg-sector-school-strong"
        >
          <Link href={copy.ctaHref}>
            <span>{copy.ctaLabel}</span>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          {copy.quickLinks.map((quick) => (
            <Link
              key={quick.href}
              href={quick.href}
              className="inline-flex items-center gap-1 rounded-md border border-sector-school-border px-2.5 py-1.5 text-xs font-medium text-sector-school-strong transition-colors hover:bg-sector-school-soft"
            >
              {quick.label}
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}
