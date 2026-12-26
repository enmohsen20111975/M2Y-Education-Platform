"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { PdfAnnotateCard } from "./pdf-annotate-card";
import { PdfInspectCard } from "./pdf-inspect-card";
import { PdfMergeCard } from "./pdf-merge-card";
import { PdfPreviewCard } from "./pdf-preview-card";
import { PdfSplitCard } from "./pdf-split-card";
import { SamplePdfsCard } from "./sample-pdfs-card";
import { ConversionCta } from "../conversion-cta";

/**
 * Free PDF Studio view (Wave W7 + P2-Pro-Tools): inspect / preview / merge /
 * split / annotate (watermark, stamps, rotation), 100% client-side via
 * pdf-lib. Ends with the shared Conversion CTA (docs/04 §3.3).
 */
export function PdfStudioView() {
  const { copy } = useLocale();
  const c = copy.freeTools.pdf;

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <Button asChild variant="ghost" size="sm" className="-ms-2">
          <Link href="/free-tools">
            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            {copy.freeTools.backToHub}
          </Link>
        </Button>
        <h1 className="text-2xl font-bold tracking-tight">{c.title}</h1>
        <p className="text-sm text-muted-foreground">{c.subtitle}</p>
      </header>

      <Alert className="text-foreground">
        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
        <AlertTitle>{c.privacyNote}</AlertTitle>
        <AlertDescription>{copy.freeTools.hubBadge}</AlertDescription>
      </Alert>

      <SamplePdfsCard />

      <PdfInspectCard />
      <PdfPreviewCard />
      <PdfMergeCard />
      <PdfSplitCard />
      <PdfAnnotateCard />

      <ConversionCta />
    </div>
  );
}
