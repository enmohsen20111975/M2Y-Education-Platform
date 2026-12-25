"use client";

import Link from "next/link";
import { ArrowLeft, FlaskConical, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { homeCopyFor } from "./copy";

/**
 * Closing CTA (Wave UX-2): one last conversion prompt on the emerald
 * certifications surface, pairing the certifications funnel with the school
 * portal, rendered just above the shared footer.
 */
export function ClosingCta() {
  const { locale } = useLocale();
  const copy = homeCopyFor(locale);
  return (
    <section
      aria-labelledby="home-closing-title"
      className="surface-cta-cert rounded-2xl border border-sector-cert-border p-8 text-center sm:p-10"
    >
      <h2 id="home-closing-title" className="mx-auto max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
        {copy.closing.title}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
        {copy.closing.subtitle}
      </p>
      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button
          asChild
          size="lg"
          className="gradient-badge-cert h-12 w-full max-w-xs border-0 text-base text-sector-cert-foreground hover:opacity-95 sm:w-auto"
        >
          <Link href={copy.ctaPrimary.href}>
            <Rocket className="h-5 w-5" aria-hidden="true" />
            <span>{copy.closing.primaryCta}</span>
          </Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="h-12 w-full max-w-xs border-sector-eng-border bg-background/60 text-base text-sector-eng-strong hover:bg-sector-eng-soft hover:text-sector-eng-strong sm:w-auto"
        >
          <Link href={copy.closing.secondaryHref}>
            <span>{copy.closing.secondaryCta}</span>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        <FlaskConical className="me-1 inline h-4 w-4 align-text-bottom text-sector-school" aria-hidden="true" />
        {copy.closing.schoolHint}{" "}
        <Link
          href={copy.closing.schoolHref}
          className="font-medium text-sector-school-strong underline-offset-4 hover:underline"
        >
          {copy.ctaSecondary.label}
        </Link>
      </p>
    </section>
  );
}
