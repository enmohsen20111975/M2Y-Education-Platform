import Link from "next/link";
import { ArrowLeft, BarChart3, FileText, Workflow, type LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HOME_COPY } from "./copy";
import type { LeadMagnetItem } from "./copy";

const ICONS: Record<LeadMagnetItem["icon"], LucideIcon> = {
  chart: BarChart3,
  pdf: FileText,
  diagram: Workflow,
};

/**
 * Lead-magnet strip (Wave W8-B): highlights the three fully-free W7 tools
 * (`/free-tools/data-analyzer`, `/free-tools/pdf`, `/free-tools/diagram-studio`)
 * as the zero-friction conversion entry points before any paid subscription.
 */
export function LeadMagnetStrip() {
  return (
    <section aria-labelledby="home-free-title" className="rounded-2xl border border-border bg-muted/40 p-6 sm:p-8">
      <div className="text-center">
        <h2 id="home-free-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
          {HOME_COPY.leadMagnet.title}
        </h2>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
          {HOME_COPY.leadMagnet.subtitle}
        </p>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {HOME_COPY.leadMagnet.items.map((item) => {
          const Icon = ICONS[item.icon];
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl border border-border bg-card transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              aria-label={item.title}
            >
              <Card className="border-0 bg-transparent shadow-none">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <CardTitle className="text-base group-hover:text-primary sm:text-lg">
                      {item.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex items-end justify-between gap-2 pt-0">
                  <p className="text-sm leading-relaxed text-muted-foreground">{item.description}</p>
                  <ArrowLeft
                    className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-primary"
                    aria-hidden="true"
                  />
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
