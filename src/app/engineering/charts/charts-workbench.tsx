"use client";

import * as React from "react";
import { RefreshCcw, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  chartEngineDefaults,
  getChartEngine,
  listChartEngines,
} from "@/domains/engineering/charts/charts-service";
import type { ChartEngineResult, ChartParams } from "@/domains/engineering/charts/types";
import { chartsLabels } from "./charts-labels";
import { downloadText, serializeChartCsv } from "./charts-export";
import { buildChartOption, engineUsesLogX } from "./echarts-option";

/**
 * ECharts Engineering Curves Workbench (S3-OPERA): four deterministic engines
 * behind live sliders, rendered through Apache ECharts (SVG renderer, lazy
 * client import), with 1-click PNG/SVG/CSV export — 100% browser-side.
 */

type EChartsModule = typeof import("echarts");

function useEchartsInstance(
  containerRef: React.RefObject<HTMLDivElement | null>,
  engineId: string,
  params: ChartParams,
  locale: "ar" | "en",
  onError: (message: string | null) => void,
  onResult: (result: ChartEngineResult | null) => void,
) {
  const echartsRef = React.useRef<EChartsModule | null>(null);
  const chartRef = React.useRef<import("echarts").ECharts | null>(null);

  React.useEffect(() => {
    let disposed = false;
    void (async () => {
      const echarts = await import("echarts");
      if (disposed || !containerRef.current) return;
      echartsRef.current = echarts;
      chartRef.current = echarts.init(containerRef.current, undefined, { renderer: "svg" });
      chartRef.current.resize();
    })();
    const handleResize = () => chartRef.current?.resize();
    window.addEventListener("resize", handleResize);
    return () => {
      disposed = true;
      window.removeEventListener("resize", handleResize);
      chartRef.current?.dispose();
      chartRef.current = null;
    };
  }, [containerRef]);

  React.useEffect(() => {
    const engine = getChartEngine(engineId);
    const chart = chartRef.current;
    if (!chart) return;
    try {
      const result = engine.run(params);
      onResult(result);
      onError(null);
      chart.setOption(buildChartOption(engine, result, locale, engineUsesLogX(engineId)), { notMerge: true });
    } catch {
      onResult(null);
      onError("range");
    }
  }, [engineId, params, locale, onError, onResult]);

  return chartRef;
}

export function ChartsWorkbench() {
  const { locale } = useLocale();
  const labels = chartsLabels(locale);
  const isAr = locale === "ar";
  const engines = React.useMemo(() => listChartEngines(), []);
  const [engineId, setEngineId] = React.useState("pump");
  const [paramsByEngine, setParamsByEngine] = React.useState<Record<string, ChartParams>>(() =>
    Object.fromEntries(engines.map((engine) => [engine.id, chartEngineDefaults(engine.id)])),
  );
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<ChartEngineResult | null>(null);
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const chartRef = useEchartsInstance(containerRef, engineId, paramsByEngine[engineId], isAr ? "ar" : "en", setError, setResult);

  const engine = getChartEngine(engineId);
  const params = paramsByEngine[engineId];
  const setParam = (id: string, value: number) =>
    setParamsByEngine((prev) => ({ ...prev, [engineId]: { ...prev[engineId], [id]: value } }));

  const exportChart = (type: "png" | "svg") => {
    const dataUrl = chartRef.current?.getDataURL({ type, pixelRatio: 2, backgroundColor: "#ffffff" });
    if (!dataUrl) return;
    const anchor = document.createElement("a");
    anchor.href = dataUrl;
    anchor.download = `m2y-${engineId}-curves.${type}`;
    anchor.click();
  };

  const name = (ar: string, en: string) => (isAr ? ar : en);

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{labels.badge}</Badge>
          <Badge variant="secondary" className="tabular-nums">{engines.length} Engines</Badge>
          <Badge variant="outline">{labels.liveBadge}</Badge>
        </div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{labels.title}</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">{labels.subtitle}</p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label={labels.enginesAria}>
        {engines.map((item) => (
          <Button
            key={item.id}
            size="sm"
            type="button"
            variant={item.id === engineId ? "default" : "outline"}
            aria-pressed={item.id === engineId}
            onClick={() => setEngineId(item.id)}
          >
            {name(item.titleAr, item.titleEn)}
          </Button>
        ))}
      </div>

      <p className="rounded-lg border border-dashed p-3 text-xs leading-6 text-muted-foreground">
        <span className="font-bold">{name(engine.descAr, engine.descEn)}</span> — {labels.deterministicNote}
      </p>

      {error ? (
        <p className="rounded-lg border border-red-500/40 bg-red-500/5 p-3 text-sm text-red-700" role="alert">
          {labels.computeError}
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[320px_1fr]">
        <Card className="h-fit">
          <CardContent className="space-y-5 p-4">
            <h2 className="flex items-center gap-2 text-sm font-bold text-primary">
              <Sigma className="h-4 w-4" aria-hidden="true" />
              {labels.paramsTitle}
            </h2>
            {engine.params.map((param) => (
              <div key={param.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">{name(param.labelAr, param.labelEn)}</span>
                  <span className="tabular-nums text-primary" dir="ltr">
                    {params[param.id]} {name(param.unitAr, param.unitEn)}
                  </span>
                </div>
                <input
                  type="range"
                  aria-label={name(param.labelAr, param.labelEn)}
                  min={param.min}
                  max={param.max}
                  step={param.step}
                  value={params[param.id]}
                  onChange={(event) => setParam(param.id, Number(event.target.value))}
                  className="w-full accent-primary"
                />
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" className="w-full" onClick={() => setParamsByEngine((prev) => ({ ...prev, [engineId]: chartEngineDefaults(engineId) }))}>
              <RefreshCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.reset}
            </Button>
            <div className="rounded-lg border bg-muted/40 p-3">
              <h3 className="mb-2 text-xs font-bold">{labels.formulasTitle}</h3>
              <ul className="space-y-2" dir="ltr">
                {engine.formulas.map((latex) => (
                  <li key={latex} className="overflow-x-auto text-sm">
                    <MathText>{`$${latex}$`}</MathText>
                  </li>
                ))}
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardContent className="p-3">
              <div ref={containerRef} className="h-[460px] w-full" dir="ltr" />
            </CardContent>
          </Card>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Button type="button" size="sm" onClick={() => exportChart("png")}>{labels.downloadPng}</Button>
            <Button type="button" size="sm" variant="secondary" onClick={() => exportChart("svg")}>{labels.downloadSvg}</Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!result}
              onClick={() => {
                if (!result) return;
                downloadText(serializeChartCsv(engine, result, isAr ? "ar" : "en"), `m2y-${engineId}-curves.csv`);
              }}
            >
              {labels.downloadCsv}
            </Button>
          </div>
          <p className="text-xs leading-6 text-muted-foreground">{labels.exportHint}</p>
          <Card>
            <CardContent className="p-4">
              <h2 className="mb-3 text-sm font-bold text-primary">{labels.summaryTitle}</h2>
              <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {(result?.summary ?? []).map((item) => (
                  <div key={item.key} className="rounded-lg border bg-muted/30 p-3">
                    <dt className="text-xs text-muted-foreground">{name(item.labelAr, item.labelEn)}</dt>
                    <dd className="mt-1 text-sm font-bold tabular-nums" dir="ltr">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
