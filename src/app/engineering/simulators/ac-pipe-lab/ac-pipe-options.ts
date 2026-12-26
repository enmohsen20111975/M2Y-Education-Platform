import type { EChartsOption } from "echarts";
import { type AcRlcResult, type LabSeries } from "@/domains/engineering/simulators/ac-pipe/types";

/**
 * Pure ECharts option builders for the AC/pipe lab (S3-OPERA MEGA-F):
 * deterministic (input → option) with no DOM access — the AC chart is a
 * log-frequency impedance/phase pair, the pipe chart overlays EGL/HGL per
 * branch, and a dedicated phasor scatter shows V & I geometry.
 */

const COLORS: readonly string[] = ["#4338ca", "#0ea5e9", "#059669", "#d97706", "#dc2626", "#7c3aed"];

function seriesFrom(entries: readonly LabSeries[], locale: "ar" | "en"): unknown[] {
  return entries.map((entry, index) => ({
    name: locale === "en" ? entry.nameEn : entry.nameAr,
    type: "line" as const,
    yAxisIndex: entry.yAxisIndex,
    smooth: true,
    showSymbol: false,
    lineStyle: { width: 2.2, color: COLORS[index % COLORS.length] },
    itemStyle: { color: COLORS[index % COLORS.length] },
    data: entry.points.map((point) => [point.x, point.y]),
  }));
}

const BASE_GRID = { left: 64, right: 72, top: 44, bottom: 52, containLabel: true };

export function buildAcOption(result: AcRlcResult, locale: "ar" | "en"): EChartsOption {
  const isAr = locale === "ar";
  const series: unknown[] = [
    ...seriesFrom(result.series, locale),
    {
      name: isAr ? "نقطة التشغيل" : "Operating point",
      type: "scatter",
      yAxisIndex: 0,
      symbolSize: 11,
      itemStyle: { color: "#dc2626", borderColor: "#ffffff", borderWidth: 1.5 },
      data: [[result.freqHz, result.zOhm]],
      tooltip: { show: false },
    },
  ];
  return {
    animationDuration: 250,
    grid: BASE_GRID,
    legend: { top: 4, textStyle: { fontSize: 11 }, type: "scroll" },
    tooltip: { trigger: "axis", textStyle: { fontSize: 12 } },
    xAxis: {
      type: "log" as const,
      name: isAr ? "التردد Hz" : "Frequency Hz",
      nameLocation: "middle",
      nameGap: 26,
      axisLabel: { fontSize: 10, formatter: (value: number) => value.toExponential(0) },
    },
    yAxis: [
      { type: "value" as const, name: isAr ? "|Z| أوم" : "|Z| ohm", axisLabel: { fontSize: 10 }, splitLine: { lineStyle: { color: "#e2e8f0" } } },
      { type: "value" as const, name: isAr ? "φ درجة" : "φ deg", axisLabel: { fontSize: 10 }, splitLine: { show: false } },
    ],
    series: series as EChartsOption["series"],
  };
}

export function buildPipeOption(
  series: readonly LabSeries[],
  locale: "ar" | "en",
): EChartsOption {
  const isAr = locale === "ar";
  return {
    animationDuration: 250,
    grid: BASE_GRID,
    legend: { top: 4, textStyle: { fontSize: 11 }, type: "scroll" },
    tooltip: { trigger: "axis", textStyle: { fontSize: 12 } },
    xAxis: {
      type: "value" as const,
      name: isAr ? "المسافة m" : "Distance m",
      nameLocation: "middle",
      nameGap: 26,
      axisLabel: { fontSize: 10 },
    },
    yAxis: { type: "value" as const, name: isAr ? "الرأس m" : "Head m", axisLabel: { fontSize: 10 }, splitLine: { lineStyle: { color: "#e2e8f0" } } },
    series: seriesFrom(series, locale) as EChartsOption["series"],
  };
}

export function buildPhasorOption(result: AcRlcResult, locale: "ar" | "en"): EChartsOption {
  const isAr = locale === "ar";
  return {
    animationDuration: 250,
    grid: { left: 56, right: 56, top: 36, bottom: 44, containLabel: true },
    tooltip: { trigger: "item", textStyle: { fontSize: 12 } },
    xAxis: { type: "value" as const, name: isAr ? "المركبة الحقيقية" : "Real component", axisLabel: { fontSize: 10 } },
    yAxis: { type: "value" as const, name: isAr ? "المركبة العمودية" : "Quadrature", axisLabel: { fontSize: 10 } },
    series: [
      {
        name: isAr ? "الجهد V" : "Voltage V",
        type: "line" as const,
        lineStyle: { width: 2.4, color: "#0ea5e9" },
        showSymbol: false,
        data: [[0, 0], [result.phasorVoltage.x, result.phasorVoltage.y]],
        itemStyle: { color: "#0ea5e9" },
      },
      {
        name: isAr ? "التيار I" : "Current I",
        type: "line" as const,
        lineStyle: { width: 2.4, color: "#dc2626" },
        showSymbol: false,
        data: [[0, 0], [result.phasorCurrent.x, result.phasorCurrent.y]],
        itemStyle: { color: "#dc2626" },
      },
    ],
  };
}
