"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { useEchartsCanvas } from "./use-echarts-canvas";
import { buildAcOption, buildPhasorOption, buildPipeOption } from "./ac-pipe-options";
import { downloadText, serializeLabCsv } from "./ac-pipe-export";
import { LabControls } from "./lab-controls";
import { acPipeLabels } from "./ac-pipe-labels";
import {
  AC_FORMULAS, AC_PARAM_SPECS, acDefaults, PIPE_FORMULAS, PIPE_PARAM_SPECS, pipeDefaults,
  runAcFromParams, runPipeFromParams,
} from "@/domains/engineering/simulators/ac-pipe/ac-pipe-specs";
import { type LabParams } from "@/domains/engineering/simulators/ac-pipe/types";

/**
 * AC/RLC + Pipe Network Lab (S3-OPERA MEGA-F): two deterministic engines
 * behind live sliders — impedance/resonance/PF-correction curves and
 * EGL/HGL pipe profiles on ECharts (SVG renderer, lazy client import),
 * with phasor geometry, CSV export and full AR/EN.
 */

type Tab = "ac" | "pipe";

export function AcPipeLab() {
  const { locale } = useLocale();
  const labels = acPipeLabels(locale);
  const isAr = locale === "ar";
  const [tab, setTab] = React.useState<Tab>("ac");
  const [acParams, setAcParams] = React.useState<LabParams>(acDefaults);
  const [pipeParams, setPipeParams] = React.useState<LabParams>(pipeDefaults);

  const ac = React.useMemo(() => {
    try {
      return { ok: runAcFromParams(acParams) as ReturnType<typeof runAcFromParams> | null, err: null as string | null };
    } catch {
      return { ok: null, err: "range" as string | null };
    }
  }, [acParams]);
  const acResult = ac.ok;
  const error = ac.err;

  const pipeResult = React.useMemo(() => {
    try {
      return runPipeFromParams(pipeParams);
    } catch {
      return null;
    }
  }, [pipeParams]);

  const acOption = React.useMemo(() => (acResult ? buildAcOption(acResult, isAr ? "ar" : "en") : null), [acResult, isAr]);
  const phasorOption = React.useMemo(() => (acResult ? buildPhasorOption(acResult, isAr ? "ar" : "en") : null), [acResult, isAr]);
  const pipeOption = React.useMemo(() => (pipeResult ? buildPipeOption(pipeResult.series, isAr ? "ar" : "en") : null), [pipeResult, isAr]);

  const acChartRef = React.useRef<HTMLDivElement | null>(null);
  const phasorRef = React.useRef<HTMLDivElement | null>(null);
  const pipeChartRef = React.useRef<HTMLDivElement | null>(null);
  useEchartsCanvas(acChartRef, acOption, tab === "ac" && acOption !== null);
  useEchartsCanvas(phasorRef, phasorOption, tab === "ac" && phasorOption !== null);
  useEchartsCanvas(pipeChartRef, pipeOption, tab === "pipe" && pipeOption !== null);

  const setAcParam = (id: string, value: number) => setAcParams((prev) => ({ ...prev, [id]: value }));
  const setPipeParam = (id: string, value: number) => setPipeParams((prev) => ({ ...prev, [id]: value }));

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{labels.badge}</Badge>
          <Badge variant="outline">Darcy-Weisbach · Swamee-Jain</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{labels.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{labels.subtitle}</p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="lab tabs">
        {([["ac", labels.tabAc], ["pipe", labels.tabPipe]] as const).map(([id, title]) => (
          <Button key={id} type="button" size="sm" variant={tab === id ? "default" : "outline"} aria-pressed={tab === id} onClick={() => setTab(id)}>
            {title}
          </Button>
        ))}
      </div>

      {error ? (
        <p className="rounded-lg border border-red-500/40 bg-red-500/5 p-3 text-sm text-red-700" role="alert">{labels.computeError}</p>
      ) : null}

      {tab === "ac" ? (
        <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
          <LabControls
            specs={AC_PARAM_SPECS}
            params={acParams}
            onParam={setAcParam}
            onReset={() => setAcParams(acDefaults)}
            labels={labels}
            formulas={AC_FORMULAS}
            isAr={isAr}
          />
          <div className="space-y-4">
            <Card><CardContent className="p-3">
              <p className="mb-1 px-1 text-xs font-semibold text-muted-foreground">{labels.chartAcTitle}</p>
              <div ref={acChartRef} className="h-[380px] w-full" dir="ltr" />
              <p className="mt-1 px-1 text-[11px] text-muted-foreground">{labels.logAxisNote}</p>
            </CardContent></Card>
            <div className="grid gap-4 md:grid-cols-2">
              <Card><CardContent className="p-3">
                <p className="mb-1 px-1 text-xs font-semibold text-muted-foreground">{labels.phasorTitle}</p>
                <div ref={phasorRef} className="h-[260px] w-full" dir="ltr" />
              </CardContent></Card>
              <Card><CardContent className="space-y-2 p-4">
                <h2 className="text-sm font-bold text-primary">{labels.correctionTitle}</h2>
                {acResult?.correction ? (
                  <>
                    <p className="text-xs leading-6 text-muted-foreground">{labels.correctionBody}</p>
                    <MathText>{`$Q_{C} = P\\,(\\tan\\varphi_{1} - \\tan\\varphi_{2}) = ${acResult.correction.qKvar.toFixed(2)}\\text{ kVAR}$`}</MathText>
                    <MathText>{`$C = \\dfrac{Q_{C}}{2\\pi f V^{2}} = ${acResult.correction.cMicro.toFixed(1)}\\,\\mu\\text{F}$`}</MathText>
                    <p className="text-xs tabular-nums" dir="ltr">
                      cos φ: {acResult.correction.pfBefore.toFixed(3)} → {acResult.correction.pfAfter.toFixed(2)} · φ: {acResult.correction.phi1Deg.toFixed(1)}° → {acResult.correction.phi2Deg.toFixed(1)}°
                    </p>
                  </>
                ) : (
                  <p className="text-xs leading-6 text-muted-foreground">{labels.correctionNone}</p>
                )}
              </CardContent></Card>
            </div>
            <SummaryGrid items={acResult?.summary ?? []} isAr={isAr} />
            <p className="rounded-lg border border-dashed p-3 text-xs leading-6 text-muted-foreground">{labels.guidanceAc}</p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!acResult}
              onClick={() => acResult && downloadText(serializeLabCsv(acResult.series, isAr ? "ar" : "en"), "m2y-ac-rlc.csv")}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.exportCsv}
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
          <LabControls
            specs={PIPE_PARAM_SPECS}
            params={pipeParams}
            onParam={setPipeParam}
            onReset={() => setPipeParams(pipeDefaults)}
            labels={labels}
            formulas={PIPE_FORMULAS}
            isAr={isAr}
          />
          <div className="space-y-4">
            <Card><CardContent className="p-3">
              <p className="mb-1 px-1 text-xs font-semibold text-muted-foreground">{labels.chartPipeTitle}</p>
              <div ref={pipeChartRef} className="h-[420px] w-full" dir="ltr" />
            </CardContent></Card>
            <SummaryGrid items={pipeResult?.summary ?? []} isAr={isAr} />
            <p className="rounded-lg border border-dashed p-3 text-xs leading-6 text-muted-foreground">{labels.guidancePipe}</p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!pipeResult}
              onClick={() => pipeResult && downloadText(serializeLabCsv(pipeResult.series, isAr ? "ar" : "en"), "m2y-pipe-network.csv")}
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.exportCsv}
            </Button>
          </div>
        </div>
      )}
      <p className="text-xs leading-6 text-muted-foreground">{labels.offlineNote}</p>
    </div>
  );
}

function SummaryGrid({ items, isAr }: { items: readonly { key: string; labelAr: string; labelEn: string; value: string }[]; isAr: boolean }) {
  return (
    <Card>
      <CardContent className="p-4">
        <h2 className="mb-3 text-sm font-bold text-primary">{acPipeLabels(isAr ? "ar" : "en").summaryTitle}</h2>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.key} className="rounded-lg border bg-muted/30 p-3">
              <dt className="text-xs text-muted-foreground">{isAr ? item.labelAr : item.labelEn}</dt>
              <dd className="mt-1 text-sm font-bold tabular-nums" dir="ltr">{item.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
