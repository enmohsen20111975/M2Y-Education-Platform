"use client";

import Link from "next/link";
import { ArrowLeftRight, Wrench, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";

/**
 * Shared Conversion CTA for every /free-tools/* page (docs/04 §3.3): each free
 * tool ends with a clear invitation to the paid CMRP / Engineering suites.
 */
export function ConversionCta() {
  const { copy } = useLocale();
  const cta = copy.freeTools;

  return (
    <Card className="border-primary/30 bg-primary/5">
      <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <h2 className="flex items-center gap-2 text-lg font-bold">
            <BadgeCheck className="h-5 w-5 text-primary" aria-hidden="true" />
            {cta.ctaTitle}
          </h2>
          <p className="max-w-2xl text-sm text-muted-foreground">{cta.ctaBody}</p>
        </div>
        <div className="flex flex-wrap gap-2" role="navigation" aria-label={cta.ctaTitle}>
          <Button asChild>
            <Link href="/certifications/cmrp">
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
              {cta.ctaCmrp}
            </Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/engineering">
              <Wrench className="h-4 w-4" aria-hidden="true" />
              {cta.ctaEngineering}
            </Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
