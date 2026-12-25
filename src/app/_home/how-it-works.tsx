import { Compass, ShieldCheck, Zap, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HOME_COPY } from "./copy";
import type { HowItWorksStep } from "./copy";

const STEP_ICONS: Record<HowItWorksStep["icon"], LucideIcon> = {
  compass: Compass,
  shield: ShieldCheck,
  zap: Zap,
};

/**
 * Trust / "How it works" (Wave W8-B): states the platform's honest operating
 * model — manual payment verification by server-side admin review (no surprise
 * payment gateways), instant free calculator access, and the bilingual AR/EN
 * foundation (Constitution §9: payments never fake; verification server-side).
 */
export function HowItWorks() {
  return (
    <section aria-labelledby="home-trust-title" className="space-y-6">
      <div className="text-center">
        <h2 id="home-trust-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {HOME_COPY.howItWorks.title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {HOME_COPY.howItWorks.subtitle}
        </p>
      </div>
      <ol className="grid gap-4 md:grid-cols-3">
        {HOME_COPY.howItWorks.steps.map((step) => {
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
