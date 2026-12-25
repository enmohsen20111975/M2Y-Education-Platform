"use client";

import Link from "next/link";
import { ArrowLeft, FlaskConical, GraduationCap, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { homeCopyFor } from "./copy";

/**
 * Landing hero (Wave UX-2): vibrant gradient mesh built from the four sector
 * hues, one unmistakable value proposition, and the three mandated CTAs —
 * engineers & certifications (primary, emerald), high-school portal
 * (secondary, amber), free tools (tertiary, violet). Locale-aware via the
 * shared provider; the SSR snapshot is Arabic-first for SEO.
 */
export function HomeHero() {
  const { locale } = useLocale();
  const copy = homeCopyFor(locale);
  return (
    <section className="hero-mesh relative overflow-hidden rounded-2xl border border-border p-8 text-center shadow-xs sm:p-14">
      <Badge variant="secondary" className="mb-5 bg-background/70 px-4 py-1.5 text-sm backdrop-blur">
        {copy.badge}
      </Badge>
      <h1 className="mx-auto max-w-3xl text-3xl font-bold leading-snug tracking-tight sm:text-4xl lg:text-5xl">
        {copy.heroTitle}
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        {copy.heroSubtitle}
      </p>
      <div className="mx-auto mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
        <Button
          asChild
          size="lg"
          className="gradient-badge-cert h-12 border-0 text-base text-sector-cert-foreground hover:opacity-95 sm:col-span-2"
        >
          <Link href={copy.ctaPrimary.href} aria-label={copy.ctaPrimary.label}>
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
            <span>{copy.ctaPrimary.label}</span>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="h-12 border-sector-school-border bg-background/60 text-base text-sector-school-strong hover:bg-sector-school-soft hover:text-sector-school-strong"
        >
          <Link href={copy.ctaSecondary.href} aria-label={copy.ctaSecondary.label}>
            <FlaskConical className="h-5 w-5" aria-hidden="true" />
            <span>{copy.ctaSecondary.label}</span>
          </Link>
        </Button>
        <Button
          asChild
          size="lg"
          variant="outline"
          className="h-12 border-sector-free-border bg-background/60 text-base text-sector-free-strong hover:bg-sector-free-soft hover:text-sector-free-strong"
        >
          <Link href={copy.ctaTertiary.href} aria-label={copy.ctaTertiary.label}>
            <Sparkles className="h-5 w-5" aria-hidden="true" />
            <span>{copy.ctaTertiary.label}</span>
          </Link>
        </Button>
      </div>
      <p className="mx-auto mt-4 max-w-xl text-xs text-muted-foreground">
        {copy.ctaPrimary.description}
      </p>
    </section>
  );
}
