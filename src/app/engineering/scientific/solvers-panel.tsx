"use client";

import * as React from "react";
import { Calculator, LineChart, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  numericalDerivative,
  numericalSecondDerivative,
  sampleFunction,
  simpsonIntegrate,
} from "@/domains/engineering/scientific/solvers";
import { EquationsPanel, NumberField, VectorPanel } from "./numeric-panels";

type SolverTab = "vector" | "equations" | "calculus";

const SOLVER_TABS: Array<{ id: SolverTab; labelAr: string }> = [
  { id: "vector", labelAr: "المتجهات (2D/3D)" },
  { id: "equations", labelAr: "الخطية/التربيعية/التكعيبية" },
  { id: "calculus", labelAr: "التفاضل والتكامل العددي" },
];

function CalculusPanel() {
  const [expression, setExpression] = React.useState("x^3 - 2*x^2 + x");
  const [point, setPoint] = React.useState("2");
  const [lower, setLower] = React.useState("0");
  const [upper, setUpper] = React.useState("2");

  const results = React.useMemo(() => {
    try {
      const x = Number(point);
      return {
        error: null as string | null,
        derivative: numericalDerivative(expression, x),
        second: numericalSecondDerivative(expression, x),
        integral: simpsonIntegrate(expression, Number(lower), Number(upper)),
        samples: sampleFunction(expression, Number(lower), Number(upper), 60),
      };
    } catch (caught) {
      return {
        error: caught instanceof Error ? caught.message : "تعذر التقييم",
        derivative: 0,
        second: 0,
        integral: 0,
        samples: [] as Array<{ x: number; y: number | null }>,
      };
    }
  }, [expression, point, lower, upper]);

  const plot = results.samples;
  const ys = plot.map((sample) => sample.y).filter((y): y is number => y !== null);
  const yMin = ys.length ? Math.min(...ys) : 0;
  const yMax = ys.length ? Math.max(...ys) : 1;
  const span = Math.max(yMax - yMin, 1e-9);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1 sm:col-span-2 lg:col-span-1">
          <Label htmlFor="calc-expr" className="text-sm">
            f(x) — تعبير آمن
          </Label>
          <Input id="calc-expr" dir="ltr" value={expression} onChange={(event) => setExpression(event.target.value)} />
        </div>
        <NumberField id="calc-point" labelAr="نقطة الاشتقاق x" value={point} onChange={setPoint} />
        <NumberField id="calc-low" labelAr="الحد الأدنى" value={lower} onChange={setLower} />
        <NumberField id="calc-high" labelAr="الحد الأعلى" value={upper} onChange={setUpper} />
      </div>

      {results.error ? (
        <p className="rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-700">{results.error}</p>
      ) : (
        <>
          <dl className="grid gap-2 sm:grid-cols-3">
            {([
              ["f′(x) مركزي", results.derivative],
              ["f″(x) بخمس نقاط", results.second],
              ["∫ Simpson 1/3", results.integral],
            ] as Array<[string, number]>).map(([label, value]) => (
              <div key={String(label)} className="rounded-md border bg-muted/30 px-3 py-2">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="font-mono text-lg font-bold" dir="ltr">
                  {value.toPrecision(8)}
                </dd>
              </div>
            ))}
          </dl>
          {plot.length > 0 ? (
            <div className="rounded-lg border p-3">
              <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                <LineChart className="h-3.5 w-3.5" aria-hidden="true" />
                معاينة سريعة للدالة (SVG خفيف)
              </p>
              <svg viewBox="0 0 600 120" className="h-28 w-full" role="img" aria-label="معاينة الدالة">
                {plot.map((sample, index) => {
                  if (sample.y === null) return null;
                  const px = (index / Math.max(1, plot.length - 1)) * 600;
                  const py = 110 - ((sample.y - yMin) / span) * 100;
                  return <circle key={index} cx={px} cy={py} r={1.6} className="fill-primary" />;
                })}
              </svg>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}

/**
 * Solvers panel (P2-EQUATIONS-SCIENTIFIC): vector algebra, polynomial root
 * finding and numerical calculus — all through the safe evaluator.
 */
export function SolversPanel() {
  const [tab, setTab] = React.useState<SolverTab>("vector");
  return (
    <Card>
      <CardHeader className="space-y-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Sigma className="h-5 w-5" aria-hidden="true" />
          الحلّالات العددية والرمزية
        </CardTitle>
        <CardDescription className="leading-7">
          جبر متجهات كامل، حل خطية/تربيعية (بجذور مركبة) وتكعيبية بطريقة Cardano، واشتقاق مركزي وتكامل Simpson — كل
          التعبيرات عبر مقيّم آمن.
        </CardDescription>
        <div className="flex flex-wrap gap-2">
          {SOLVER_TABS.map((entry) => (
            <Button
              key={entry.id}
              type="button"
              size="sm"
              variant={tab === entry.id ? "default" : "outline"}
              aria-pressed={tab === entry.id}
              onClick={() => setTab(entry.id)}
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              {entry.labelAr}
            </Button>
          ))}
        </div>
        <Badge variant="outline" className="w-fit">
          صفر اعتماديات خارجية — TypeScript خالص
        </Badge>
      </CardHeader>
      <CardContent>
        {tab === "vector" ? <VectorPanel /> : null}
        {tab === "equations" ? <EquationsPanel /> : null}
        {tab === "calculus" ? <CalculusPanel /> : null}
      </CardContent>
    </Card>
  );
}
