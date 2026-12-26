"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MathText } from "@/components/shared/lesson/math-text";
import { type LabParamSpec, type LabParams } from "@/domains/engineering/simulators/ac-pipe/types";

/**
 * Shared bilingual slider panel for the AC/pipe lab (S3-OPERA MEGA-F):
 * spec-driven controls + KaTeX formula list + reset — identical chrome for
 * both engines, driven purely by the domain specs.
 */

export function LabControls({ specs, params, onParam, onReset, labels, formulas, isAr }: {
  specs: readonly LabParamSpec[];
  params: LabParams;
  onParam: (id: string, value: number) => void;
  onReset: () => void;
  labels: { paramsTitle: string; formulasTitle: string; reset: string };
  formulas: readonly string[];
  isAr: boolean;
}) {
  return (
    <Card className="h-fit">
      <CardContent className="space-y-4 p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-primary">{labels.paramsTitle}</h2>
          <Button type="button" size="sm" variant="outline" onClick={onReset}>
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.reset}
          </Button>
        </div>
        {specs.map((spec) => (
          <div key={spec.id} className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold">{isAr ? spec.labelAr : spec.labelEn}</span>
              <span className="tabular-nums text-primary" dir="ltr">
                {params[spec.id]} {(isAr ? spec.unitAr : spec.unitEn) || ""}
              </span>
            </div>
            <input
              type="range"
              aria-label={isAr ? spec.labelAr : spec.labelEn}
              min={spec.min}
              max={spec.max}
              step={spec.step}
              value={params[spec.id]}
              onChange={(event) => onParam(spec.id, Number(event.target.value))}
              className="w-full accent-primary"
            />
          </div>
        ))}
        <div className="rounded-lg border bg-muted/40 p-3">
          <h3 className="mb-2 text-xs font-bold">{labels.formulasTitle}</h3>
          <ul className="space-y-2" dir="ltr">
            {formulas.map((latex) => (
              <li key={latex} className="overflow-x-auto text-sm">
                <MathText>{`$${latex}$`}</MathText>
              </li>
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
