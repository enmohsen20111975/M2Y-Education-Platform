/**
 * Chart-engine contract for the ECharts Engineering Curves Workbench
 * (S3-OPERA). Every engine is a pure deterministic math function — zero
 * eval(), zero network, zero AI — returning bilingual series/markers/summary
 * that the UI renders directly as an ECharts option. All claims the UI makes
 * come from these computed values (docs/08 honesty rule).
 */

export interface ChartParamSpec {
  id: string;
  labelAr: string;
  labelEn: string;
  unitAr: string;
  unitEn: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface ChartSeriesSpec {
  key: string;
  nameAr: string;
  nameEn: string;
  /** 0 = primary value axis, 1 = secondary value axis. */
  yAxisIndex: 0 | 1;
  smooth?: boolean;
}

export interface ChartPoint {
  x: number;
  y: number;
}

export interface ChartMarker {
  key: string;
  nameAr: string;
  nameEn: string;
  x: number;
  y: number;
  yAxisIndex: 0 | 1;
}

export interface ChartSummaryItem {
  key: string;
  labelAr: string;
  labelEn: string;
  value: string;
}

export interface ChartEngineResult {
  series: ReadonlyArray<{ spec: ChartSeriesSpec; points: ChartPoint[] }>;
  markers: readonly ChartMarker[];
  summary: readonly ChartSummaryItem[];
}

export interface ChartEngineSpec {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  xAxisAr: string;
  xAxisEn: string;
  yAxisAr: string;
  yAxisEn: string;
  yAxis2Ar: string;
  yAxis2En: string;
  /** KaTeX formulas rendered in the workbench (shared pipeline). */
  formulas: readonly string[];
  params: readonly ChartParamSpec[];
  run(params: Readonly<Record<string, number>>): ChartEngineResult;
}

export type ChartParams = Readonly<Record<string, number>>;

/** Rounds to `digits` for stable bilingual summary output. */
export function fmt(value: number, digits = 2): string {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}
