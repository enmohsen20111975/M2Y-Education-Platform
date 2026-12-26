"use client";

import * as React from "react";
import Image from "next/image";
import { Download, FileImage, ImageDown, Printer, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { buildPosterSvg, POSTER_HEIGHT, POSTER_WIDTH } from "@/domains/school/cheatsheets/poster-svg";
import {
  CHEATSHEET_SUBJECTS,
  CHEATSHEET_SUBJECT_LABELS,
  type Cheatsheet,
  type CheatsheetSubject,
} from "@/domains/school/cheatsheets/types";
import { cheatsheetsLabels } from "./cheatsheets-labels";
import { CheatsheetPanel } from "./cheatsheet-panel";
import { downloadPosterPng, downloadPosterSvg, printPosterSvg } from "./poster-export";

/**
 * The Visual Infographic Cheat-Sheets Studio (S2-OPERA): subject filter,
 * unit selector, full KaTeX card preview beside the live A4 poster preview,
 * and 1-click PNG / SVG / Print exports — fully AR/EN via useLocale().
 */

const SUBJECT_ORDER: readonly CheatsheetSubject[] = CHEATSHEET_SUBJECTS;

function posterDataUrl(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function CheatsheetsStudio({ sheets }: { sheets: readonly Cheatsheet[] }) {
  const { locale } = useLocale();
  const labels = cheatsheetsLabels(locale);
  const [subject, setSubject] = React.useState<CheatsheetSubject>("math");
  const [activeId, setActiveId] = React.useState<string>(sheets.find((s) => s.subject === "math")?.id ?? sheets[0].id);
  const [exportError, setExportError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const activeSheet = sheets.find((sheet) => sheet.id === activeId) ?? sheets[0];
  const posterSvg = React.useMemo(() => buildPosterSvg(activeSheet, locale === "en" ? "en" : "ar"), [activeSheet, locale]);
  const fileBase = `m2y-cheatsheet-${activeSheet.id}`;

  const handlePng = React.useCallback(async () => {
    setBusy(true);
    setExportError(null);
    try {
      await downloadPosterPng(posterSvg, `${fileBase}.png`);
    } catch {
      setExportError(locale === "en" ? "PNG export failed in this browser — try the SVG download." : "تعذّر تصدير PNG في هذا المتصفح — جرّب تحميل SVG.");
    } finally {
      setBusy(false);
    }
  }, [posterSvg, fileBase, locale]);

  const handlePrint = React.useCallback(() => printPosterSvg(posterSvg, activeSheet.titleAr), [posterSvg, activeSheet]);

  const visibleUnits = sheets.filter((sheet) => sheet.subject === subject);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.hubBadge}
          </Badge>
          <Badge variant="secondary">{labels.reviewedBadge}</Badge>
          <Badge variant="outline" className="tabular-nums">{sheets.length} {labels.unitsCountBadge}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{labels.hubTitle}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{labels.hubSubtitle}</p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label={labels.subjectFilterAria}>
        {SUBJECT_ORDER.map((key) => (
          <Button
            key={key}
            type="button"
            size="sm"
            variant={subject === key ? "default" : "outline"}
            aria-pressed={subject === key}
            onClick={() => {
              setSubject(key);
              const first = sheets.find((sheet) => sheet.subject === key);
              if (first) setActiveId(first.id);
            }}
          >
            {CHEATSHEET_SUBJECT_LABELS[key].ar}
            <bdi dir="ltr" className="ms-1 text-xs opacity-70">{CHEATSHEET_SUBJECT_LABELS[key].en}</bdi>
          </Button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label={labels.unitsFilterAria}>
        {visibleUnits.map((unit) => (
          <Button
            key={unit.id}
            type="button"
            size="sm"
            variant={unit.id === activeId ? "default" : "outline"}
            aria-pressed={unit.id === activeId}
            onClick={() => setActiveId(unit.id)}
          >
            {unit.titleAr}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-lg font-bold">{labels.previewTitle}</h2>
          <CheatsheetPanel sheet={activeSheet} locale={locale} />
        </div>

        <div className="space-y-4 xl:sticky xl:top-6 xl:self-start">
          <h2 className="text-lg font-bold">{labels.posterPreviewTitle}</h2>
          <Card className="overflow-hidden border-primary/40 shadow-md">
            <CardContent className="p-3">
              <div className="overflow-hidden rounded-lg border" dir="ltr">
                <Image
                  src={posterDataUrl(posterSvg)}
                  alt={`${activeSheet.titleAr} — ${labels.hubBadge}`}
                  width={POSTER_WIDTH}
                  height={POSTER_HEIGHT}
                  unoptimized
                  className="h-auto w-full bg-white"
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Button type="button" onClick={handlePng} disabled={busy}>
              <Download className="h-4 w-4" aria-hidden="true" />
              {labels.downloadPng}
            </Button>
            <Button type="button" variant="secondary" onClick={() => downloadPosterSvg(posterSvg, `${fileBase}.svg`)}>
              <FileImage className="h-4 w-4" aria-hidden="true" />
              {labels.downloadSvg}
            </Button>
            <Button type="button" variant="outline" onClick={handlePrint}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              {labels.printA4}
            </Button>
          </div>

          {exportError ? (
            <p className="rounded-lg border border-red-500/40 bg-red-500/5 p-3 text-sm text-red-700" role="alert">
              {exportError}
            </p>
          ) : null}

          <p className="flex items-start gap-2 rounded-lg border border-dashed p-3 text-xs leading-6 text-muted-foreground">
            <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
            {labels.exportHint} {labels.shareHint}
          </p>
        </div>
      </div>
    </div>
  );
}
