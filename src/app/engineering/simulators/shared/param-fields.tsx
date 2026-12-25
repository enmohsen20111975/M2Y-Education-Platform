"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

/**
 * Shared numeric parameter editor for both simulators (Wave W8-C). One
 * canonical descriptor list per component kind — the simulator views only
 * supply domain-specific field sets.
 */
export interface NumericParamField {
  key: string;
  labelAr: string;
  unit: string;
  min: number;
  max: number;
  step: number;
}

export interface ParamFieldsProps {
  fields: NumericParamField[];
  values: Record<string, number>;
  onChange: (key: string, value: number) => void;
  /** Stable prefix so two panels never clash on ids. */
  idPrefix: string;
}

export function ParamFields({ fields, values, onChange, idPrefix }: ParamFieldsProps) {
  return (
    <div className="grid gap-3">
      {fields.map((field) => (
        <div key={field.key} className="grid gap-1.5">
          <Label htmlFor={`${idPrefix}-${field.key}`} className="text-xs font-medium">
            {field.labelAr} <span className="font-normal text-muted-foreground">({field.unit})</span>
          </Label>
          <Input
            id={`${idPrefix}-${field.key}`}
            type="number"
            dir="ltr"
            min={field.min}
            max={field.max}
            step={field.step}
            value={values[field.key] ?? ""}
            onChange={(event) => {
              const parsed = Number(event.target.value);
              if (Number.isFinite(parsed)) onChange(field.key, parsed);
            }}
            className="h-9"
          />
        </div>
      ))}
    </div>
  );
}
