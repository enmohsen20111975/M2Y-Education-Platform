"use client";

import * as React from "react";
import { Equal, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MathText } from "@/components/shared/lesson/math-text";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  solveEquation,
  usedVariables,
  type EquationRecord,
} from "@/domains/engineering/equations/equations-service";
import { EQUATIONS_COPY } from "./copy";

/**
 * Live solve panel for one harvested equation: KaTeX display, variable inputs
 * (defaults pre-filled from the verified harvest) and instant safe-evaluator
 * output — no eval(), deterministic result.
 */
export function EquationDetail({ equation }: { equation: EquationRecord }) {
  const { locale } = useLocale();
  const t = EQUATIONS_COPY[locale];
  const relevantVariables = React.useMemo(() => usedVariables(equation), [equation]);
  // Values state holds USER OVERRIDES only — defaults come from the verified
  // harvest data, so no effect-based state sync is needed.
  const [values, setValues] = React.useState<Record<string, string>>({});

  // Pure derived solve state — never setState during render.
  const solve = React.useMemo(() => {
    const numeric: Record<string, number> = {};
    for (const variable of relevantVariables) {
      const raw = values[variable.symbol];
      const parsed = raw === undefined || raw === "" ? variable.defaultValue : Number(raw);
      numeric[variable.symbol] = parsed;
    }
    try {
      return { ok: true as const, result: solveEquation(equation, numeric) };
    } catch (caught) {
      return { ok: false as const, error: caught instanceof Error ? caught.message : t.solveErrorFallback };
    }
  }, [equation, relevantVariables, values, t]);

  const latexDisplay = equation.latex.includes("\\") ? `$$${equation.latex}$$` : `$$\\text{${equation.formula}}$$`;

  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" dir="auto">
            {locale === "ar" ? equation.categoryAr : equation.category}
          </Badge>
          <Badge variant="secondary">{t.difficulties[equation.difficulty]}</Badge>
          <span className="text-xs text-muted-foreground" dir="ltr">
            {equation.id}
          </span>
        </div>
        <CardTitle className="text-lg leading-snug" dir="auto">
          {locale === "ar" ? equation.nameAr : equation.nameEn}
        </CardTitle>
        <CardDescription className="leading-7" dir="auto">
          {equation.descriptionAr}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="overflow-x-auto rounded-lg border bg-muted/30 p-4 text-center" dir="ltr">
          <MathText>{latexDisplay}</MathText>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {relevantVariables.map((variable) => (
            <div key={variable.symbol} className="space-y-1">
              <Label htmlFor={`eq-${variable.symbol}`} className="flex items-center gap-1.5 text-sm" dir="auto">
                {variable.symbol}
                {variable.unit ? (
                  <span className="text-xs text-muted-foreground" dir="ltr">
                    [{variable.unit}]
                  </span>
                ) : null}
              </Label>
              <Input
                id={`eq-${variable.symbol}`}
                type="number"
                dir="ltr"
                min={variable.min}
                max={variable.max}
                value={values[variable.symbol] ?? String(variable.defaultValue)}
                onChange={(event) => setValues((previous) => ({ ...previous, [variable.symbol]: event.target.value }))}
                aria-label={variable.nameEn}
              />
              <p className="text-xs text-muted-foreground" dir="auto">
                {variable.nameEn}
                {variable.min !== undefined || variable.max !== undefined ? (
                  <span dir="ltr" className="ms-1">
                    ({variable.min ?? "−∞"} → {variable.max ?? "∞"})
                  </span>
                ) : null}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-lg border-2 border-primary/50 bg-primary/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Sigma className="h-4 w-4" aria-hidden="true" />
            {t.resultLabel}
            <span dir="ltr" className="font-mono">
              {equation.output.symbol}
            </span>
            {equation.output.unit ? (
              <span className="text-xs text-muted-foreground" dir="ltr">
                [{equation.output.unit}]
              </span>
            ) : null}
            <Equal className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          </div>
          {!solve.ok ? (
            <p className="mt-2 rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-700" dir="auto">
              {solve.error}
            </p>
          ) : (
            <p className="mt-2 font-mono text-3xl font-extrabold" dir="ltr">
              {solve.result.formatted}
              {solve.result.unit ? <span className="ms-2 text-base font-medium text-muted-foreground">{solve.result.unit}</span> : null}
            </p>
          )}
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => setValues({})}
        >
          {t.resetDefaults}
        </Button>
      </CardContent>
    </Card>
  );
}
