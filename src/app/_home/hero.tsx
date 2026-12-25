import Link from "next/link";
import { ArrowLeft, Award, Wrench } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HOME_COPY } from "./copy";

/**
 * Landing hero (Wave W8-B): Arabic value proposition + the two commercial
 * CTAs — CMRP certification (primary product) and free engineering tools
 * (lead magnet entry point). Static server component for SEO-first rendering.
 */
export function HomeHero() {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-8 text-center shadow-xs sm:p-14">
      <Badge variant="secondary" className="mb-5 px-4 py-1.5 text-sm">
        {HOME_COPY.badge}
      </Badge>
      <h1 className="mx-auto max-w-3xl text-3xl font-bold leading-snug tracking-tight sm:text-4xl lg:text-5xl">
        {HOME_COPY.heroTitle}
      </h1>
      <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
        {HOME_COPY.heroSubtitle}
      </p>
      <div className="mx-auto mt-8 flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:justify-center">
        <Button asChild size="lg" className="h-12 text-base sm:flex-1">
          <Link href={HOME_COPY.ctaPrimary.href} aria-label={HOME_COPY.ctaPrimary.label}>
            <Award className="h-5 w-5" />
            <span>{HOME_COPY.ctaPrimary.label}</span>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-12 text-base sm:flex-1">
          <Link href={HOME_COPY.ctaSecondary.href} aria-label={HOME_COPY.ctaSecondary.label}>
            <Wrench className="h-5 w-5" />
            <span>{HOME_COPY.ctaSecondary.label}</span>
          </Link>
        </Button>
      </div>
      <p className="mx-auto mt-4 max-w-xl text-xs text-muted-foreground">
        {HOME_COPY.ctaPrimary.description} {HOME_COPY.ctaSecondary.description}
      </p>
    </section>
  );
}
