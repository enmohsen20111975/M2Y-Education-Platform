"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  derivativeAt,
  evalFunction,
  findRoots,
  quadraticVertex,
  trapezoidArea,
  type Coeffs,
  type FunctionKind,
} from "../math-helpers";

const KINDS: Array<{ value: FunctionKind; labelAr: string; formulaAr: string }> = [
  { value: "linear", labelAr: "خط مستقيم", formulaAr: "y = a·x + b" },
  { value: "quadratic", labelAr: "دالة تربيعية", formulaAr: "y = a·x² + b·x + c" },
  { value: "cubic", labelAr: "دالة تكعيبية", formulaAr: "y = a·x³ + b·x² + c·x" },
  { value: "sine", labelAr: "جيب", formulaAr: "y = a·sin(b·x + c)" },
  { value: "cosine", labelAr: "جيب تمام", formulaAr: "y = a·cos(b·x + c)" },
];

const X_MIN = -10;
const X_MAX = 10;
const W = 640;
const H = 400;
const SAMPLES = 240;
const DEFAULTS: Coeffs = { a: 1, b: -2, c: -3 };

function formatNumber(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : "—";
}

/** Interactive SVG function plotter with live tangent, roots, vertex & area (Wave C2). */
export function FunctionPlotterLab() {
  const [kind, setKind] = React.useState<FunctionKind>("quadratic");
  const [coeffs, setCoeffs] = React.useState<Coeffs>(DEFAULTS);
  const [tangentX, setTangentX] = React.useState(3);
  const [showTangent, setShowTangent] = React.useState(true);
  const [showArea, setShowArea] = React.useState(true);

  const plot = React.useMemo(() => {
    const pts: Array<{ x: number; y: number }> = [];
    let yMin = Number.POSITIVE_INFINITY;
    let yMax = Number.NEGATIVE_INFINITY;
    for (let index = 0; index <= SAMPLES; index += 1) {
      const x = X_MIN + ((X_MAX - X_MIN) * index) / SAMPLES;
      const y = evalFunction(kind, coeffs, x);
      if (Number.isFinite(y)) {
        yMin = Math.min(yMin, y);
        yMax = Math.max(yMax, y);
      }
      pts.push({ x, y });
    }
    const pad = Math.max(1, (yMax - yMin) * 0.12);
    return { pts, yMin: Math.min(yMin - pad, -1), yMax: Math.max(yMax + pad, 1) };
  }, [kind, coeffs]);

  const roots = React.useMemo(() => findRoots(kind, coeffs, X_MIN, X_MAX), [kind, coeffs]);
  const vertex = React.useMemo(
    () => (kind === "quadratic" ? quadraticVertex(coeffs.a, coeffs.b, coeffs.c) : null),
    [kind, coeffs],
  );
  const slope = React.useMemo(() => derivativeAt(kind, coeffs, tangentX), [kind, coeffs, tangentX]);
  const area = React.useMemo(
    () => trapezoidArea(kind, coeffs, 0, tangentX, 400),
    [kind, coeffs, tangentX],
  );

  const sx = (x: number) => ((x - X_MIN) / (X_MAX - X_MIN)) * W;
  const sy = (y: number) => H - ((y - plot.yMin) / (plot.yMax - plot.yMin)) * H;
  const curvePath = plot.pts
    .filter((p) => Number.isFinite(p.y))
    .map((p, i) => `${i === 0 ? "M" : "L"}${sx(p.x).toFixed(2)},${sy(p.y).toFixed(2)}`)
    .join(" ");
  const tangentY = evalFunction(kind, coeffs, tangentX);
  const t1x = tangentX - 2.5;
  const t2x = tangentX + 2.5;
  const areaPts = React.useMemo(() => {
    if (!showArea || Math.abs(tangentX) < 0.05) return "";
    const from = Math.min(0, tangentX);
    const to = Math.max(0, tangentX);
    const upper: string[] = [];
    for (let index = 0; index <= 80; index += 1) {
      const x = from + ((to - from) * index) / 80;
      upper.push(`${sx(x).toFixed(2)},${sy(evalFunction(kind, coeffs, x)).toFixed(2)}`);
    }
    return `M${sx(from).toFixed(2)},${sy(0).toFixed(2)} L${upper.join(" L")} Z`;
  }, [showArea, tangentX, kind, coeffs, plot.yMin, plot.yMax]);

  const gridX: number[] = [];
  for (let x = Math.ceil(X_MIN); x <= X_MAX; x += 1) gridX.push(x);
  const gridY: number[] = [];
  const yStep = (plot.yMax - plot.yMin) > 12 ? 2 : 1;
  for (let y = Math.ceil(plot.yMin); y <= plot.yMax; y += yStep) gridY.push(y);

  const sliderRow = (label: string, value: number, min: number, max: number, onChange: (v: number) => void, hint?: string) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <Label className="font-medium">{label}</Label>
        <span className="font-mono text-xs text-muted-foreground" dir="ltr">
          {hint ?? formatNumber(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={0.1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-md bg-muted accent-primary"
        aria-label={label}
      />
    </div>
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">راسم الدوال التفاعلي</CardTitle>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant={showTangent ? "default" : "outline"}
                onClick={() => setShowTangent((v) => !v)}
              >
                المماس
              </Button>
              <Button
                type="button"
                size="sm"
                variant={showArea ? "default" : "outline"}
                onClick={() => setShowArea((v) => !v)}
              >
                المساحة
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => { setCoeffs(DEFAULTS); setTangentX(3); }}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                إعادة الضبط
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <Label>نوع الدالة</Label>
              <Select value={kind} onValueChange={(value) => setKind(value as FunctionKind)}>
                <SelectTrigger aria-label="نوع الدالة">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {KINDS.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.labelAr} — <span dir="ltr" className="font-mono text-xs">{item.formulaAr}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {sliderRow("المعامل a", coeffs.a, -5, 5, (v) => setCoeffs((c) => ({ ...c, a: v })))}
            {sliderRow("المعامل b", coeffs.b, -10, 10, (v) => setCoeffs((c) => ({ ...c, b: v })))}
            {sliderRow("المعامل c", coeffs.c, -10, 10, (v) => setCoeffs((c) => ({ ...c, c: v })))}
            {sliderRow("نقطة المماس x₀", tangentX, -9, 9, setTangentX)}
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-white">
            <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="رسم الدالة التفاعلي">
              {gridY.map((y) => (
                <line key={`gy${y}`} x1={0} x2={W} y1={sy(y)} y2={sy(y)} stroke="#e5e7eb" strokeWidth={1} />
              ))}
              {gridX.map((x) => (
                <line key={`gx${x}`} y1={0} y2={H} x1={sx(x)} x2={sx(x)} stroke="#e5e7eb" strokeWidth={1} />
              ))}
              <line x1={0} x2={W} y1={sy(0)} y2={sy(0)} stroke="#6b7280" strokeWidth={1.5} />
              <line y1={0} y2={H} x1={sx(0)} x2={sx(0)} stroke="#6b7280" strokeWidth={1.5} />
              {areaPts ? <path d={areaPts} fill="#17855c" fillOpacity={0.18} stroke="none" /> : null}
              {showTangent && Number.isFinite(slope) ? (
                <line
                  x1={sx(t1x)}
                  y1={sy(tangentY + slope * (t1x - tangentX))}
                  x2={sx(t2x)}
                  y2={sy(tangentY + slope * (t2x - tangentX))}
                  stroke="#d97706"
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              ) : null}
              <path d={curvePath} fill="none" stroke="#17855c" strokeWidth={2.5} />
              {roots.map((root, index) => (
                <circle key={`r${index}`} cx={sx(root)} cy={sy(0)} r={5} fill="#dc2626" stroke="#fff" strokeWidth={1.5} />
              ))}
              {vertex ? (
                <g>
                  <circle cx={sx(vertex.x)} cy={sy(vertex.y)} r={5} fill="#2563eb" stroke="#fff" strokeWidth={1.5} />
                  <text x={sx(vertex.x) + 8} y={sy(vertex.y) - 8} fontSize={12} fill="#2563eb">
                    الرأس ({formatNumber(vertex.x)}, {formatNumber(vertex.y)})
                  </text>
                </g>
              ) : null}
              {showTangent ? (
                <circle cx={sx(tangentX)} cy={sy(tangentY)} r={5} fill="#d97706" stroke="#fff" strokeWidth={1.5} />
              ) : null}
            </svg>
          </div>

          <div className="flex flex-wrap gap-2" aria-label="قراءات المختبر">
            <Badge variant="secondary">الجذور: {roots.length ? roots.map(formatNumber).join(" , ") : "لا توجد جذور حقيقية معروضة"}</Badge>
            {vertex ? <Badge variant="secondary">الرأس: ({formatNumber(vertex.x)}, {formatNumber(vertex.y)})</Badge> : null}
            <Badge variant="secondary" dir="ltr">الميل عند x₀ = {formatNumber(slope)}</Badge>
            <Badge variant="secondary" dir="ltr">
              المساحة من 0 إلى {formatNumber(tangentX)} ≈ {formatNumber(area)}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
