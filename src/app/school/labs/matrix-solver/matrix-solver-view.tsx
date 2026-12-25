"use client";

import * as React from "react";
import { AlertTriangle, Calculator, Table2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { determinant, inverse, multiply, num, transpose, cramer, type Matrix } from "@/domains/school/math/matrix-solver";
import { MathFormula } from "@/components/shared/lesson/math-text";
import { MatrixGrid, zeroMatrix } from "./matrix-grid";

/**
 * Matrix & determinant step-by-step solver (Wave SCHOOL-SIMS-ARMY): mode
 * tabs (determinant / inverse / multiply / transpose / Cramer), 2×2 & 3×3 grid
 * inputs and instant Arabic step-by-step solutions with graceful singular
 * handling (det = 0).
 */

type Mode = "determinant" | "inverse" | "multiply" | "transpose" | "cramer";

const MODES: Array<{ key: Mode; labelAr: string; latex: string }> = [
  { key: "determinant", labelAr: "المحدد", latex: "\\det(A) = ad - bc" },
  { key: "inverse", labelAr: "المعكوس", latex: "A^{-1} = \\dfrac{\\mathrm{adj}(A)}{\\det(A)}" },
  { key: "multiply", labelAr: "الضرب", latex: "(AB)_{ij} = \\sum_k a_{ik} b_{kj}" },
  { key: "transpose", labelAr: "المنقول", latex: "(A^{T})_{ij} = a_{ji}" },
  { key: "cramer", labelAr: "قاعدة كرامر", latex: "x_i = \\dfrac{\\Delta_i}{\\Delta}" },
];

function MatrixResultView({ matrix }: { matrix: Matrix }) {
  return (
    <div className="inline-grid gap-1 rounded-lg border border-primary/40 bg-primary/5 p-3" dir="ltr">
      {matrix.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-3">
          {row.map((value, colIndex) => (
            <span key={colIndex} className="min-w-14 text-center font-mono text-sm font-bold tabular-nums">
              {num(value)}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

function StepsList({ steps }: { steps: string[] }) {
  return (
    <ol className="space-y-2" aria-label="خطوات الحل بالعربية">
      {steps.map((step, index) => (
        <li key={index} className="flex gap-2 text-sm leading-7">
          <span className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground">
            {index + 1}
          </span>
          <span dir="auto">{step}</span>
        </li>
      ))}
    </ol>
  );
}

export function MatrixSolverView() {
  const [mode, setMode] = React.useState<Mode>("determinant");
  const [size, setSize] = React.useState<2 | 3>(2);
  const [matrixA, setMatrixA] = React.useState<number[][]>(() => [
    [3, 8],
    [4, 6],
  ]);
  const [matrixB, setMatrixB] = React.useState<number[][]>(() => [
    [1, 0],
    [2, 5],
  ]);
  const [vectorB, setVectorB] = React.useState<number[]>([26, 50]);

  const resize = React.useCallback((next: 2 | 3) => {
    setSize(next);
    setMatrixA(zeroMatrix(next));
    setMatrixB(zeroMatrix(next));
    setVectorB(Array.from({ length: next }, () => 0));
  }, []);

  const outcome = React.useMemo(() => {
    switch (mode) {
      case "determinant":
        return determinant(matrixA);
      case "inverse":
        return inverse(matrixA);
      case "multiply":
        return multiply(matrixA, matrixB);
      case "transpose":
        return transpose(matrixA);
      case "cramer":
        return cramer(matrixA, vectorB);
    }
  }, [mode, matrixA, matrixB, vectorB]);

  const needsB = mode === "multiply";
  const needsVector = mode === "cramer";

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Badge variant="secondary">
          <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
          الجبر والهندسة الفراغية — الثانوية العامة
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">حلّال المصفوفات والمحددات</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          أدخل مصفوفتك وشاهد الحل خطوة بخطوة بالعربية: المحدد بتطوير الصف الأول، المعكوس بطريقة الملحق،
          وقاعدة كرامر للأنظمة الخطية — ومع المصفوفة الشاذة (المحدد = 0) تشرح لك النتيجة سبب استحالة العكس بدل رسالة خطأ غامضة.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="اختيار العملية">
        {MODES.map((item) => (
          <Button
            key={item.key}
            type="button"
            size="sm"
            variant={mode === item.key ? "default" : "outline"}
            onClick={() => setMode(item.key)}
          >
            <Table2 className="h-3.5 w-3.5" aria-hidden="true" />
            {item.labelAr}
          </Button>
        ))}
        <span className="mx-1 w-px self-stretch bg-border" aria-hidden="true" />
        {[2, 3].map((n) => (
          <Button
            key={n}
            type="button"
            size="sm"
            variant={size === n ? "default" : "ghost"}
            onClick={() => resize(n as 2 | 3)}
            dir="ltr"
          >
            {n}×{n}
          </Button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">المدخلات</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <MatrixGrid matrix={matrixA} onChange={setMatrixA} label={`المصفوفة A (${size}×${size})`} />
            {needsB ? <MatrixGrid matrix={matrixB} onChange={setMatrixB} label={`المصفوفة B (${size}×${size})`} /> : null}
            {needsVector ? (
              <div className="space-y-1" aria-label="عمود الثوابت">
                <p className="text-xs font-medium text-muted-foreground">عمود الثوابت b</p>
                <div className="flex flex-col gap-1">
                  {vectorB.map((value, index) => (
                    <Input
                      key={index}
                      type="number"
                      step="any"
                      dir="ltr"
                      value={String(value)}
                      onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                        const parsed = event.target.value.trim() === "" ? 0 : Number(event.target.value);
                        setVectorB((current) => current.map((v, i) => (i === index ? parsed : v)));
                      }}
                      className="h-9 w-24 text-center font-mono text-sm"
                      aria-label={`ثابت المعادلة ${index + 1}`}
                    />
                  ))}
                </div>
              </div>
            ) : null}
            <MathFormula latex={MODES.find((m) => m.key === mode)?.latex ?? ""} className="rounded-lg bg-muted/40 py-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center justify-between gap-2 text-base">
              النتيجة والخطوات
              <Badge variant={outcome?.ok ? "default" : "outline"}>
                {outcome?.ok ? "حل ناجح" : "غير قابل للحل"}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {!outcome?.ok && outcome ? (
              <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-50 px-4 py-3 text-sm dark:bg-amber-950/30" dir="rtl">
                <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                <span>{outcome.steps.join(" ")}</span>
              </div>
            ) : null}
            {outcome?.ok && outcome.result !== null ? (
              <div className="space-y-3">
                {Array.isArray(outcome.result) ? (
                  <MatrixResultView matrix={outcome.result as Matrix} />
                ) : (
                  <p className="font-mono text-2xl font-bold text-primary" dir="ltr">
                    {num(outcome.result as number)}
                  </p>
                )}
                {mode === "cramer" ? (
                  <p className="text-sm text-muted-foreground">
                    تحقق: عوّض القيم في المعادلات — كل معادلة تساوي ثابتها تمامًا.
                  </p>
                ) : null}
              </div>
            ) : null}
            {outcome ? <StepsList steps={outcome.steps} /> : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
