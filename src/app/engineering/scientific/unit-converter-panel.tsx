"use client";

import * as React from "react";
import { ArrowRightLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { SCIENTIFIC_COPY } from "./copy";
import {
  convertUnit,
  getCategoryUnits,
  listUnitCategories,
  type UnitCategoryDefinition,
  type UnitDefinition,
} from "@/domains/engineering/scientific/unit-converter";

/**
 * Unit converter panel (P2-EQUATIONS-SCIENTIFIC): 14 categories with live
 * peer conversion — including offset-aware temperature scales.
 */
export function UnitConverterPanel() {
  const { locale } = useLocale();
  const t = SCIENTIFIC_COPY[locale].converter;
  const categories = React.useMemo(() => listUnitCategories(), []);
  const [categoryId, setCategoryId] = React.useState<UnitCategoryDefinition["id"]>("pressure");
  const [requestedFromUnitId, setRequestedFromUnitId] = React.useState<string>("bar");
  const [rawValue, setRawValue] = React.useState("1");

  const category = categories.find((entry) => entry.id === categoryId) ?? categories[0];
  const units = React.useMemo(() => getCategoryUnits(category.id), [category]);
  // Derived: an explicit selection survives only while it exists in the
  // active category; otherwise the first unit is used — no effect needed.
  const fromUnitId = units.some((unit) => unit.id === requestedFromUnitId) ? requestedFromUnitId : units[0].id;

  const value = Number(rawValue);
  const fromUnit: UnitDefinition | undefined = units.find((unit) => unit.id === fromUnitId) ?? units[0];

  const peers = React.useMemo(() => {
    if (!fromUnit || !Number.isFinite(value)) return [];
    try {
      return units
        .filter((unit) => unit.id !== fromUnit.id)
        .map((unit) => ({ unit, result: convertUnit(category.id, value, fromUnit.id, unit.id) }));
    } catch {
      return [];
    }
  }, [category.id, value, fromUnit, units]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label={t.categoriesAria}>
        {categories.map((entry) => (
          <button
            key={entry.id}
            type="button"
            className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
              categoryId === entry.id ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"
            }`}
            aria-pressed={categoryId === entry.id}
            onClick={() => setCategoryId(entry.id)}
          >
            {entry.labelAr}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ArrowRightLeft className="h-5 w-5" aria-hidden="true" />
            {t.title(category.labelAr)}
            <Badge variant="outline" dir="ltr">
              {t.baseLabel} {category.base}
            </Badge>
          </CardTitle>
          <CardDescription className="leading-7">{t.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="uc-value">{t.valueLabel}</Label>
              <Input
                id="uc-value"
                type="number"
                dir="ltr"
                value={rawValue}
                onChange={(event) => setRawValue(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="uc-from">{t.fromLabel}</Label>
              <select
                id="uc-from"
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                value={fromUnitId}
                onChange={(event) => setRequestedFromUnitId(event.target.value)}
              >
                {units.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.labelAr} ({unit.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {peers.map(({ unit, result }) => (
              <div
                key={unit.id}
                className="flex items-baseline justify-between gap-2 rounded-md border bg-muted/30 px-3 py-2"
              >
                <span className="text-sm text-muted-foreground">{unit.labelAr}</span>
                <span className="font-mono text-sm font-semibold" dir="ltr">
                  {formatNumber(result.value)}
                  <span className="ms-1 text-xs text-muted-foreground">{unit.symbol}</span>
                </span>
              </div>
            ))}
          </div>
          {!Number.isFinite(value) ? (
            <p className="rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-700">
              {t.invalidNumber}
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

function formatNumber(value: number): string {
  if (value === 0) return "0";
  if (Math.abs(value) >= 1e7 || (Math.abs(value) < 1e-4 && value !== 0)) {
    return value.toExponential(6);
  }
  return Number(value.toPrecision(10)).toLocaleString("en-US", { maximumFractionDigits: 8 });
}
