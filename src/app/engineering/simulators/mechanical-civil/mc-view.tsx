"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { Wrench } from "lucide-react";
import {
  DISCIPLINES,
  SIM_REGISTRY,
  defaultValues,
  type Discipline,
  type SimDefinition,
  type SimRunResult,
} from "@/domains/engineering/simulators/mechanical-civil";
import { workbenchLabels } from "./labels";
import { SimPanelShell } from "./sim-controls";
import { STRUCTURAL_VIZ } from "./panels-structural";
import { MECHANICAL_VIZ } from "./panels-mechanical";
import { FLUID_THERMAL_VIZ } from "./panels-fluid-thermal";
import { AC_VIZ } from "./panels-ac";

/**
 * The 13-in-1 industrial simulator workbench (Wave S3-BRAVE): discipline
 * filter, simulator picker, and the live panel driven by the deterministic
 * engines. All 13 visualizations are pure SVG functions of engine payloads.
 */

const VIZ_MAP: Readonly<Record<string, (props: { result: SimRunResult }) => React.ReactNode>> = {
  ...STRUCTURAL_VIZ,
  ...MECHANICAL_VIZ,
  ...FLUID_THERMAL_VIZ,
  ...AC_VIZ,
};

const DISCIPLINE_ORDER: readonly Discipline[] = DISCIPLINES;

function disciplineOf(sim: SimDefinition): Discipline {
  return sim.discipline;
}

export function MechanicalCivilWorkbench() {
  const { locale, dir } = useLocale();
  const labels = React.useMemo(() => workbenchLabels(locale), [locale]);
  const [discipline, setDiscipline] = React.useState<Discipline>("civil");
  const visibleSims = React.useMemo(() => SIM_REGISTRY.filter((sim) => sim.discipline === discipline), [discipline]);
  const [activeId, setActiveId] = React.useState<string>(visibleSims[0]?.id ?? SIM_REGISTRY[0].id);
  const [valuesById, setValuesById] = React.useState<Record<string, Record<string, number>>>(() =>
    Object.fromEntries(SIM_REGISTRY.map((sim) => [sim.id, defaultValues(sim)])),
  );

  const activeSim = SIM_REGISTRY.find((sim) => sim.id === activeId) ?? SIM_REGISTRY[0];
  const values = valuesById[activeSim.id] ?? defaultValues(activeSim);
  const result = React.useMemo(() => activeSim.run(values), [activeSim, values]);

  const setValue = React.useCallback(
    (key: string, value: number) => {
      setValuesById((prev) => ({ ...prev, [activeSim.id]: { ...prev[activeSim.id], [key]: value } }));
    },
    [activeSim.id],
  );

  const resetValues = React.useCallback(() => {
    setValuesById((prev) => ({ ...prev, [activeSim.id]: defaultValues(activeSim) }));
  }, [activeSim]);

  const pickDiscipline = React.useCallback((next: Discipline) => {
    setDiscipline(next);
    const first = SIM_REGISTRY.find((sim) => sim.discipline === next);
    if (first) setActiveId(first.id);
  }, []);

  const Viz = VIZ_MAP[activeSim.id];

  return (
    <div className="space-y-6" dir={dir}>
      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>
            <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
            {labels.badge}
          </Badge>
          <Badge variant="outline" className="tabular-nums">{SIM_REGISTRY.length} {labels.simsCount}</Badge>
          <Badge variant="secondary" className="font-semibold">{labels.honestyChip}</Badge>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{labels.title}</h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">{labels.subtitle}</p>
      </header>

      <div role="group" aria-label={labels.disciplineFilterAria} className="flex flex-wrap gap-2">
        {DISCIPLINE_ORDER.map((item) => (
          <Button
            key={item}
            variant={discipline === item ? "default" : "outline"}
            size="sm"
            onClick={() => pickDiscipline(item)}
            aria-pressed={discipline === item}
            className="min-h-9"
          >
            {labels.disciplineNames[item]}
            <span className="ms-1.5 text-xs opacity-70">
              {SIM_REGISTRY.filter((sim) => disciplineOf(sim) === item).length}
            </span>
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="p-3">
          <div role="tablist" aria-label={labels.simPickerAria} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {visibleSims.map((sim) => (
              <button
                key={sim.id}
                role="tab"
                aria-selected={sim.id === activeId}
                onClick={() => setActiveId(sim.id)}
                className={
                  "rounded-lg border p-2.5 text-start transition-colors " +
                  (sim.id === activeId
                    ? "border-primary bg-primary/10 text-foreground"
                    : "border-border/60 bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground")
                }
              >
                <span className="block text-xs font-bold leading-snug">{sim.name.ar}</span>
                <span className="mt-0.5 block text-[10px] opacity-75">{sim.name.en}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <SimPanelShell
        sim={activeSim}
        values={values}
        result={result}
        labels={labels}
        onValueChange={setValue}
        onReset={resetValues}
        visualization={Viz ? <Viz result={result} /> : null}
      />

      <p className="text-xs text-muted-foreground">{labels.rangeHint}</p>
    </div>
  );
}
