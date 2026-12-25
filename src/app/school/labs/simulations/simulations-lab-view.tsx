"use client";

import * as React from "react";
import { Atom, Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MathFormula } from "@/components/shared/lesson/math-text";
import {
  computeSimulation,
  defaultChoices,
  defaultValues,
  filterSimulations,
  infographicsForSim,
  SIMULATIONS,
  type InteractiveSimulation,
} from "@/domains/school/simulations";
import { InfographicCard } from "./infographic-card";
import { SimVisualizer } from "./sim-visualizers";

/**
 * Scientific simulations & infographics lab (Wave SCHOOL-SIMS-ARMY): filterable
 * cards (physics/math), interactive sliders & choice switches, live computed
 * Arabic readouts, KaTeX formulas, SVG visualizers and linked infographics.
 */

type SubjectFilter = "all" | "physics" | "math";

const SUBJECT_LABELS: Record<SubjectFilter, string> = {
  all: "الكل",
  physics: "الفيزياء",
  math: "الرياضيات",
};

function ParamSlider({
  param,
  value,
  onChange,
}: {
  param: { key: string; labelAr: string; min: number; max: number; step: number; unit: string };
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium">{param.labelAr}</span>
        <span className="font-mono text-muted-foreground" dir="ltr">
          {value} {param.unit}
        </span>
      </div>
      <input
        type="range"
        min={param.min}
        max={param.max}
        step={param.step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-md bg-muted accent-primary"
        aria-label={param.labelAr}
      />
    </div>
  );
}

function ChoiceSwitches({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <Button
            key={option}
            type="button"
            size="sm"
            variant={option === value ? "default" : "outline"}
            className="h-7 px-2.5 text-xs"
            onClick={() => onChange(option)}
          >
            {option === "series" ? "تسلسلي" : option === "parallel" ? "توازي" : option === "0" ? "0" : option === "1" ? "1" : option}
          </Button>
        ))}
      </div>
    </div>
  );
}

function SimDetail({ sim }: { sim: InteractiveSimulation }) {
  const [values, setValues] = React.useState<Record<string, number>>(() => defaultValues(sim));
  const [choices, setChoices] = React.useState<Record<string, string>>(() => defaultChoices(sim));
  const readouts = React.useMemo(() => computeSimulation(sim, values, choices), [sim, values, choices]);
  const related = React.useMemo(() => infographicsForSim(sim.id), [sim]);

  return (
    <Card className="border-primary/40">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">{sim.titleAr}</CardTitle>
          <Badge variant={sim.subject === "physics" ? "default" : "secondary"}>
            {sim.subject === "physics" ? "فيزياء" : "رياضيات"}
          </Badge>
        </div>
        <p className="text-sm leading-7 text-muted-foreground">{sim.descriptionAr}</p>
        <MathFormula latex={sim.formulaLatex} className="mt-2 rounded-lg border border-border bg-muted/30 py-2" />
      </CardHeader>
      <CardContent className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <div className="space-y-3">
          {sim.params.map((param) => (
            <ParamSlider
              key={param.key}
              param={param}
              value={values[param.key] ?? param.default}
              onChange={(value) => setValues((current) => ({ ...current, [param.key]: value }))}
            />
          ))}
          {(sim.choices ?? []).map((choice) => (
            <ChoiceSwitches
              key={choice.key}
              label={choice.labelAr}
              options={choice.options}
              value={choices[choice.key] ?? choice.default}
              onChange={(value) => setChoices((current) => ({ ...current, [choice.key]: value }))}
            />
          ))}
        </div>
        <div className="space-y-3">
          <SimVisualizer sim={sim} values={values} choices={choices} />
          <div className="grid gap-2 sm:grid-cols-2" aria-label="القراءات الحية">
            {readouts.map((readout) => (
              <div
                key={readout.labelAr}
                className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm ${
                  readout.highlight ? "border-primary/50 bg-primary/5" : "border-border"
                }`}
              >
                <span className="text-muted-foreground">{readout.labelAr}</span>
                <span className="font-mono font-medium tabular-nums" dir="rtl">{readout.valueAr}</span>
              </div>
            ))}
          </div>
          <div className="rounded-lg border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-sm leading-7 dark:bg-emerald-950/30">
            <span className="font-bold text-emerald-800 dark:text-emerald-300">خلاصة الدرس: </span>
            <span className="text-emerald-900 dark:text-emerald-200">{sim.takeawayAr}</span>
          </div>
        </div>
      </CardContent>
      {related.length > 0 ? (
        <CardContent className="border-t border-border pt-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {related.map((info) => <InfographicCard key={info.id} info={info} />)}
          </div>
        </CardContent>
      ) : null}
    </Card>
  );
}

export function SimulationsLabView() {
  const [filter, setFilter] = React.useState<SubjectFilter>("all");
  const [selectedId, setSelectedId] = React.useState<string>(SIMULATIONS[0].id);
  const visible = React.useMemo(() => filterSimulations(filter === "all" ? undefined : filter), [filter]);
  const selected = React.useMemo(
    () => visible.find((sim) => sim.id === selectedId) ?? visible[0],
    [visible, selectedId],
  );

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Badge variant="secondary">
          <Atom className="h-3.5 w-3.5" aria-hidden="true" />
          مختبر المحاكيات العلمية والإنفوجرافيك — الثانوية العامة
        </Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">المحاكيات التفاعلية</h1>
        <p className="max-w-3xl text-base leading-8 text-muted-foreground">
          عشر محاكاة تفاعلية تغطي فصول الفيزياء (أوم وكيرشوف والحث والرنين والكهروضوئي والبوابات)
          والرياضيات (المشتقة والتكامل وأرجاند والمتجهات) — كل محاكاة بشرائح حية وصيغة KaTeX وخلاصة
          تعليمية، مع إنفوجرافيك مرتبط بكل فصل.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label="تصفية المادة">
        {(Object.keys(SUBJECT_LABELS) as SubjectFilter[]).map((subject) => (
          <Button
            key={subject}
            type="button"
            size="sm"
            variant={filter === subject ? "default" : "outline"}
            onClick={() => setFilter(subject)}
          >
            {subject === "math" ? <Sigma className="h-3.5 w-3.5" aria-hidden="true" /> : <Atom className="h-3.5 w-3.5" aria-hidden="true" />}
            {SUBJECT_LABELS[subject]} ({filterSimulations(subject === "all" ? undefined : subject).length})
          </Button>
        ))}
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="قائمة المحاكيات">
        {visible.map((sim) => (
          <li key={sim.id}>
            <button
              type="button"
              onClick={() => setSelectedId(sim.id)}
              aria-pressed={selected?.id === sim.id}
              className={`h-full w-full rounded-xl border p-4 text-start transition-colors ${
                selected?.id === sim.id
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:border-primary/40"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant="outline" className="text-[10px]">{sim.subject === "physics" ? "فيزياء" : "رياضيات"}</Badge>
                <span className="text-[10px] text-muted-foreground">{sim.category === "experiment" ? "تجربة" : sim.category === "calculator" ? "حاسبة" : "تصور"}</span>
              </div>
              <h3 className="mt-2 text-sm font-bold leading-6">{sim.titleAr}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-5 text-muted-foreground">{sim.descriptionAr}</p>
            </button>
          </li>
        ))}
      </ul>

      {selected ? <SimDetail key={selected.id} sim={selected} /> : null}
    </div>
  );
}
