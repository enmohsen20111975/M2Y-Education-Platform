"use client";

import * as React from "react";
import nextDynamic from "next/dynamic";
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
  findRoots,
  quadraticVertex,
  trapezoidArea,
  type Coeffs,
  type FunctionKind,
} from "../math-helpers";

const MafsCanvas = nextDynamic(() => import("./mafs-canvas").then((m) => m.MafsCanvas), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-xl border border-border bg-muted/30 text-sm text-muted-foreground">
      جارٍ تشغيل محرك الرسم التفاعلي mafs…
    </div>
  ),
});

const KINDS: Array<{ value: FunctionKind; labelAr: string; formulaAr: string }> = [
  { value: "linear", labelAr: "خط مستقيم", formulaAr: "y = a·x + b" },
  { value: "quadratic", labelAr: "دالة تربيعية", formulaAr: "y = a·x² + b·x + c" },
  { value: "cubic", labelAr: "دالة تكعيبية", formulaAr: "y = a·x³ + b·x² + c·x" },
  { value: "sine", labelAr: "جيب", formulaAr: "y = a·sin(b·x + c)" },
  { value: "cosine", labelAr: "جيب تمام", formulaAr: "y = a·cos(b·x + c)" },
  { value: "exponential", labelAr: "أسّية", formulaAr: "y = a·e^(b·x) + c" },
];

const DEFAULTS: Coeffs = { a: 1, b: -2, c: -3 };

function formatNumber(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : "—";
}

function SliderRow({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <Label className="font-medium">{label}</Label>
        <span className="font-mono text-xs text-muted-foreground" dir="ltr">
          {formatNumber(value)}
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
}

/**
 * Function plotter lab orchestrator (Wave TURBO-OSS): controls + Arabic
 * educational readouts live here, while the `mafs` scene is a client-only
 * dynamic chunk (zero main-bundle cost). Draggable points ride the curve.
 */
export function FunctionPlotterLab() {
  const [kind, setKind] = React.useState<FunctionKind>("quadratic");
  const [coeffs, setCoeffs] = React.useState<Coeffs>(DEFAULTS);
  const [x0, setX0] = React.useState(3);
  const [areaEnd, setAreaEnd] = React.useState(4);
  const [showTangent, setShowTangent] = React.useState(true);
  const [showArea, setShowArea] = React.useState(true);

  const roots = React.useMemo(
    () => findRoots(kind, coeffs, -10, 10).filter((root) => Math.abs(root) <= 10),
    [kind, coeffs],
  );
  const vertex = React.useMemo(
    () => (kind === "quadratic" ? quadraticVertex(coeffs.a, coeffs.b, coeffs.c) : null),
    [kind, coeffs],
  );
  const slope = React.useMemo(() => derivativeAt(kind, coeffs, x0), [kind, coeffs, x0]);
  const area = React.useMemo(
    () => trapezoidArea(kind, coeffs, Math.min(0, areaEnd), Math.max(0, areaEnd), 400),
    [kind, coeffs, areaEnd],
  );

  const handleVertexDrag = React.useCallback(
    (h: number, k: number) => {
      setCoeffs((current) => ({
        a: current.a,
        b: -2 * current.a * h,
        c: k + current.a * h * h,
      }));
    },
    [],
  );

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">راسم الدوال التفاعلي (محرك mafs)</CardTitle>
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
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setCoeffs(DEFAULTS);
                  setX0(3);
                  setAreaEnd(4);
                }}
              >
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
            <SliderRow label="المعامل a" value={coeffs.a} min={-5} max={5} onChange={(v) => setCoeffs((c) => ({ ...c, a: v }))} />
            <SliderRow label="المعامل b" value={coeffs.b} min={-10} max={10} onChange={(v) => setCoeffs((c) => ({ ...c, b: v }))} />
            <SliderRow label="المعامل c" value={coeffs.c} min={-10} max={10} onChange={(v) => setCoeffs((c) => ({ ...c, c: v }))} />
          </div>

          <MafsCanvas
            kind={kind}
            coeffs={coeffs}
            x0={x0}
            areaEnd={areaEnd}
            showTangent={showTangent}
            showArea={showArea}
            onX0Change={setX0}
            onAreaEndChange={setAreaEnd}
            onVertexDrag={handleVertexDrag}
          />

          <p className="text-xs leading-6 text-muted-foreground">
            اسحب النقطة البرتقالية على المنحنى لتتحرك نقطة التماس مع قراءة الميل لحظياً، والنقطة
            الخضراء على المحور الأفقي لتغيّر حدود المساحة، والنقطة البنفسجية (في التربيعية) لتعديل
            رأس الدالة مباشرة — مع تكبير وتحريك سلس بالمؤشر أو بلمسة اللمس.
          </p>

          <div className="flex flex-wrap gap-2" aria-label="قراءات المختبر">
            <Badge variant="secondary">
              الجذور: {roots.length ? roots.map(formatNumber).join(" , ") : "لا توجد جذور حقيقية معروضة"}
            </Badge>
            {vertex ? (
              <Badge variant="secondary">
                الرأس: ({formatNumber(vertex.x)}, {formatNumber(vertex.y)})
              </Badge>
            ) : null}
            <Badge variant="secondary" dir="ltr">
              الميل عند x₀ = {formatNumber(x0)} ⇒ {formatNumber(slope)}
            </Badge>
            <Badge variant="secondary" dir="ltr">
              المساحة من 0 إلى {formatNumber(areaEnd)} ≈ {formatNumber(area)}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
