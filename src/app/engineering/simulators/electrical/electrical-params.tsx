"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ELECTRICAL_KIND_LABELS_AR, loadMaxCurrentA, loadResistanceOhms, type ElectricalComponent } from "@/domains/engineering/simulators/electrical";
import { ParamFields, type NumericParamField } from "../shared/param-fields";

/**
 * Inspector for the selected electrical component (Wave W8-C). Field ranges
 * mirror the domain validation exactly, so every UI edit stays solvable.
 */
const FIELD_SETS: Partial<Record<ElectricalComponent["kind"], NumericParamField[]>> = {
  "voltage-source": [
    { key: "voltage", labelAr: "جهد المصدر", unit: "V", min: 0.1, max: 1000, step: 1 },
    { key: "maxCurrent", labelAr: "حد تيار المصدر", unit: "A", min: 0.001, max: 1000, step: 0.1 },
  ],
  resistor: [
    { key: "resistance", labelAr: "المقاومة", unit: "Ω", min: 0.1, max: 1000000, step: 1 },
    { key: "maxCurrent", labelAr: "حد التيار", unit: "A", min: 0.001, max: 1000, step: 0.1 },
  ],
  load: [
    { key: "ratedVoltage", labelAr: "الجهد المقنن", unit: "V", min: 1, max: 1000, step: 1 },
    { key: "ratedPower", labelAr: "القدرة المقننة", unit: "W", min: 0.1, max: 100000, step: 10 },
  ],
};

export interface ElectricalParamsPanelProps {
  component: ElectricalComponent | null;
  onUpdateParams: (id: string, params: ElectricalComponent["params"]) => void;
  onDelete: (id: string) => void;
}

export function ElectricalParamsPanel({ component, onUpdateParams, onDelete }: ElectricalParamsPanelProps) {
  if (!component) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        لم يتم تحديد عنصر — اضغط على أي مكون في اللوحة لعرض معاملاته.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge variant="secondary">{ELECTRICAL_KIND_LABELS_AR[component.kind]}</Badge>
        <span className="truncate text-sm font-medium">{component.label}</span>
      </div>

      {component.kind === "switch" ? (
        <div className="grid gap-2">
          <Button
            type="button"
            variant={component.params.closed ? "default" : "outline"}
            aria-pressed={component.params.closed}
            onClick={() => onUpdateParams(component.id, { closed: !component.params.closed })}
          >
            {component.params.closed ? "المفتاح مغلق — اضغط للفتح" : "المفتاح مفتوح — اضغط للإغلاق"}
          </Button>
        </div>
      ) : (
        <ParamFields
          idPrefix={`electrical-${component.id}`}
          fields={FIELD_SETS[component.kind] ?? []}
          values={component.params as unknown as Record<string, number>}
          onChange={(key, value) => onUpdateParams(component.id, { ...component.params, [key]: value })}
        />
      )}

      {component.kind === "load" ? (
        <p className="rounded-lg bg-muted/50 px-3 py-2 text-xs leading-6 text-muted-foreground" dir="ltr">
          R = V²/P = {loadResistanceOhms(component.params).toFixed(2)} Ω · I<sub>max</sub> = P/V = {loadMaxCurrentA(component.params).toFixed(2)} A
        </p>
      ) : null}

      <Button type="button" variant="destructive" size="sm" className="w-full" onClick={() => onDelete(component.id)}>
        <Trash2 className="h-4 w-4" aria-hidden="true" />
        حذف العنصر وأسلاكه
      </Button>
    </div>
  );
}
