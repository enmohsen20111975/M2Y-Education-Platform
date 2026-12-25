"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  cylinderLoadPressureBar,
  HYDRAULIC_KIND_LABELS_AR,
  type HydraulicCircuitModel,
  type HydraulicComponent,
} from "@/domains/engineering/simulators/hydraulic";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ParamFields, type NumericParamField } from "../shared/param-fields";

/**
 * Inspector for the selected hydraulic element + circuit-wide fluid
 * properties (Wave W8-C). Field ranges mirror domain validation exactly.
 */
const FIELD_SETS: Partial<Record<HydraulicComponent["kind"], NumericParamField[]>> = {
  pump: [
    { key: "flowRateLMin", labelAr: "التدفق", unit: "ل/د", min: 0.1, max: 500, step: 1 },
    { key: "maxPressureBar", labelAr: "حد الضغط", unit: "bar", min: 5, max: 700, step: 5 },
  ],
  "relief-valve": [
    { key: "setPressureBar", labelAr: "ضبط الصمام", unit: "bar", min: 5, max: 700, step: 5 },
    { key: "resistanceBarPerLMin", labelAr: "ميل ما بعد الفتح", unit: "bar/(ل/د)", min: 0.01, max: 10, step: 0.01 },
  ],
  "directional-valve": [{ key: "areaMm2", labelAr: "المساحة المكافئة", unit: "mm²", min: 0.5, max: 1000, step: 1 }],
  "throttle-valve": [
    { key: "areaMm2", labelAr: "مساحة الخنق", unit: "mm²", min: 0.5, max: 1000, step: 0.5 },
    { key: "dischargeCoefficient", labelAr: "معامل التصريف Cd", unit: "—", min: 0.1, max: 1, step: 0.01 },
  ],
  pipe: [
    { key: "lengthM", labelAr: "الطول", unit: "m", min: 0.1, max: 100, step: 0.1 },
    { key: "diameterMm", labelAr: "القطر", unit: "mm", min: 2, max: 200, step: 1 },
  ],
  cylinder: [
    { key: "boreMm", labelAr: "قطر المكبس", unit: "mm", min: 10, max: 500, step: 5 },
    { key: "loadForceN", labelAr: "قوة الحمل", unit: "N", min: 0, max: 2000000, step: 500 },
  ],
};

export interface HydraulicParamsPanelProps {
  component: HydraulicComponent | null;
  model: HydraulicCircuitModel;
  onUpdateParams: (id: string, params: HydraulicComponent["params"]) => void;
  onFluidChange: (patch: { densityKgM3?: number; viscosityPaS?: number }) => void;
  onDelete: (id: string) => void;
}

export function HydraulicParamsPanel({ component, model, onUpdateParams, onFluidChange, onDelete }: HydraulicParamsPanelProps) {
  return (
    <div className="space-y-4">
      {component ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{HYDRAULIC_KIND_LABELS_AR[component.kind]}</Badge>
            <span className="truncate text-sm font-medium">{component.label}</span>
          </div>

          {component.kind === "directional-valve" ? (
            <Button
              type="button"
              variant={component.params.open ? "default" : "outline"}
              aria-pressed={component.params.open}
              onClick={() => onUpdateParams(component.id, { ...component.params, open: !component.params.open })}
            >
              {component.params.open ? "الصمام مفتوح — اضغط للإغلاق" : "الصمام مغلق — اضغط للفتح"}
            </Button>
          ) : (
            <ParamFields
              idPrefix={`hydraulic-${component.id}`}
              fields={FIELD_SETS[component.kind] ?? []}
              values={component.params as unknown as Record<string, number>}
              onChange={(key, value) => onUpdateParams(component.id, { ...component.params, [key]: value })}
            />
          )}

          {component.kind === "cylinder" ? (
            <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs leading-6 text-muted-foreground" dir="ltr">
              p_load = F/A = {cylinderLoadPressureBar(component.params.loadForceN, component.params.boreMm).toFixed(1)} bar
            </p>
          ) : null}

          <Button type="button" variant="destructive" size="sm" className="w-full" onClick={() => onDelete(component.id)}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            حذف العنصر وأسلاكه
          </Button>
        </div>
      ) : (
        <p className="py-4 text-center text-sm text-muted-foreground">لم يتم تحديد عنصر — اضغط على أي عنصر في اللوحة.</p>
      )}

      <div className="rounded-xl border border-border p-3">
        <p className="mb-2 text-xs font-semibold">خصائص المائع (للدائرة كاملة)</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="grid gap-1.5">
            <Label htmlFor="fluid-density" className="text-xs">الكثافة (kg/m³)</Label>
            <Input
              id="fluid-density" type="number" dir="ltr" min={500} max={1500} step={10}
              value={model.densityKgM3}
              onChange={(event) => onFluidChange({ densityKgM3: Number(event.target.value) })}
              className="h-9"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="fluid-viscosity" className="text-xs">اللزوجة (Pa·s)</Label>
            <Input
              id="fluid-viscosity" type="number" dir="ltr" min={0.005} max={0.2} step={0.005}
              value={model.viscosityPaS}
              onChange={(event) => onFluidChange({ viscosityPaS: Number(event.target.value) })}
              className="h-9"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
