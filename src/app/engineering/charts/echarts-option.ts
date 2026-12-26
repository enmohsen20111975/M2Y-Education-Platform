import type { EChartsOption } from "echarts";
import { type ChartEngineResult, type ChartEngineSpec } from "@/domains/engineering/charts/types";

/**
 * Pure ECharts option builder (S3-OPERA): turns an engine result + bilingual
 * metadata into a full EChartsOption — dual value axes, log x-axis for Bode,
 * styled markers, tooltip formatters — with zero side effects (deterministic
 * and unit-testable without a DOM).
 */

const SERIES_COLORS: readonly string[] = ["#4338ca", "#0ea5e9", "#d97706", "#059669", "#dc2626", "#7c3aed"];

export function buildChartOption(engine: ChartEngineSpec, result: ChartEngineResult, locale: "ar" | "en", logX: boolean): EChartsOption {
  const isAr = locale === "ar";
  const name = (ar: string, en: string) => (isAr ? ar : en);
  const axisLabel = (unitAr: string, unitEn: string) => (isAr ? unitAr : unitEn) || undefined;

  return {
    animationDuration: 250,
    grid: { left: 64, right: 72, top: 56, bottom: 56, containLabel: true },
    legend: { top: 8, textStyle: { fontSize: 11, fontFamily: "inherit" }, type: "scroll" },
    tooltip: {
      trigger: "axis",
      textStyle: { fontSize: 12 },
      valueFormatter: (value) => (typeof value === "number" ? value.toFixed(2) : String(value)),
    },
    xAxis: {
      type: "value" as const,
      name: axisLabel(engine.xAxisAr, engine.xAxisEn),
      nameLocation: "middle",
      nameGap: 28,
      nameTextStyle: { fontSize: 12 },
      axisLabel: { fontSize: 10, formatter: (value: number) => (logX ? value.toExponential(1) : String(value)) },
      scale: true,
      ...(logX ? { type: "log" as const, min: 1e-4, max: 1e4 } : {}),
    },
    yAxis: [
      {
        type: "value" as const,
        name: axisLabel(engine.yAxisAr, engine.yAxisEn),
        nameTextStyle: { fontSize: 11, align: "left" },
        axisLabel: { fontSize: 10 },
        splitLine: { lineStyle: { color: "#e2e8f0" } },
      },
      {
        type: "value" as const,
        name: axisLabel(engine.yAxis2Ar, engine.yAxis2En),
        nameTextStyle: { fontSize: 11, align: "right" },
        axisLabel: { fontSize: 10 },
        splitLine: { show: false },
      },
    ],
    series: [
      ...result.series.map((entry, index) => ({
        name: name(entry.spec.nameAr, entry.spec.nameEn),
        type: "line" as const,
        yAxisIndex: entry.spec.yAxisIndex,
        smooth: entry.spec.smooth ?? true,
        showSymbol: false,
        lineStyle: { width: 2.2, color: SERIES_COLORS[index % SERIES_COLORS.length] },
        itemStyle: { color: SERIES_COLORS[index % SERIES_COLORS.length] },
        data: entry.points.map((point) => [point.x, point.y]),
      })),
      ...result.markers.map((marker) => ({
        name: name(marker.nameAr, marker.nameEn),
        type: "scatter" as const,
        yAxisIndex: marker.yAxisIndex,
        symbolSize: 11,
        itemStyle: { color: "#dc2626", borderColor: "#ffffff", borderWidth: 1.5 },
        label: {
          show: true,
          position: "top" as const,
          fontSize: 10,
          formatter: name(marker.nameAr, marker.nameEn),
        },
        data: [[marker.x, marker.y]],
      })),
    ],
  };
}

/** True for engines whose x-axis must be logarithmic (Bode). */
export function engineUsesLogX(engineId: string): boolean {
  return engineId === "bode";
}
