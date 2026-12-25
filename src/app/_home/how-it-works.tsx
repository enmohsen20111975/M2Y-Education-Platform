"use client";

import { Compass, ShieldCheck, Zap, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { homeCopyFor, type HowItWorksStep } from "./copy";

const STEP_ICONS: Record<HowItWorksStep["icon"], LucideIcon> = {
  compass: Compass,
  shield: ShieldCheck,
  zap: Zap,
};

/**
 * "How it works" (Wave UX-2): the platform's honest operating model — free
 * trial first, manual payment verification by server-side admin review (no
 * surprise payment gateways), then a continuous bilingual learning path.
 */
export function HowItWorks() {
  const { locale } = useLocale();
  const copy = homeCopyFor(locale);
  return (
    <section aria-labelledby="home-trust-title" className="space-y-6">
      <div className="text-center">
        <h2 id="home-trust-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {copy.howItWorks.title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {copy.howItWorks.subtitle}
        </p>
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        {copy.howItWorks.steps.map((step) => {
          const Icon = STEP_ICONS[step.icon];
          return (
            <li key={step.title}>
              <Card className="h-full">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-base sm:text-lg">{step.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-muted-foreground">{step.description}</p>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
