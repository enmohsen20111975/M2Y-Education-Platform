import Link from "next/link";
import { ArrowLeft, GraduationCap, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HOME_COPY } from "./copy";

/**
 * Concise closing CTA (Wave W8-B): one last conversion prompt pairing the
 * CMRP funnel with the school track, rendered just above the shared footer.
 */
export function ClosingCta() {
  return (
    <section
      aria-labelledby="home-closing-title"
      className="rounded-2xl border border-primary/30 bg-primary/5 p-8 text-center sm:p-10"
    >
      <h2 id="home-closing-title" className="mx-auto max-w-2xl text-2xl font-bold tracking-tight sm:text-3xl">
        {HOME_COPY.closing.title}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
        {HOME_COPY.closing.subtitle}
      </p>
      <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="h-12 w-full max-w-xs text-base sm:w-auto">
          <Link href={HOME_COPY.ctaPrimary.href}>
            <Rocket className="h-5 w-5" aria-hidden="true" />
            <span>{HOME_COPY.closing.primaryCta}</span>
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="h-12 w-full max-w-xs text-base sm:w-auto">
          <Link href={HOME_COPY.closing.secondaryHref}>
            <span>{HOME_COPY.closing.secondaryCta}</span>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
      <p className="mt-5 text-sm text-muted-foreground">
        <GraduationCap className="ml-1 inline h-4 w-4 align-text-bottom" aria-hidden="true" />
        {HOME_COPY.closing.schoolHint}{" "}
        <Link href={HOME_COPY.closing.schoolHref} className="font-medium text-primary underline-offset-4 hover:underline">
          {HOME_COPY.closing.schoolHref}
        </Link>
      </p>
    </section>
  );
}
