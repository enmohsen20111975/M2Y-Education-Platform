"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  solveCubic,
  solveQuadratic,
  vectorAdd,
  vectorAngleDeg,
  vectorCross,
  vectorDot,
  vectorMagnitude,
  vectorUnit,
} from "@/domains/engineering/scientific/solvers";
import { SCIENTIFIC_COPY } from "./copy";

function NumberField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1">
      <Label htmlFor={id} className="text-sm">
        {label}
      </Label>
      <Input id={id} type="number" dir="ltr" value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}

function VectorPanel() {
  const { locale } = useLocale();
  const t = SCIENTIFIC_COPY[locale].numeric;
  const [a, setA] = React.useState<[string, string, string]>(["1", "2", "2"]);
  const [b, setB] = React.useState<[string, string, string]>(["3", "0", "4"]);
  const av = a.map(Number);
  const bv = b.map(Number);
  const valid = [...av, ...bv].every((n) => Number.isFinite(n));

  const rows: Array<[string, string]> = valid
    ? [
        ["|a|", vectorMagnitude(av).toFixed(4)],
        ["|b|", vectorMagnitude(bv).toFixed(4)],
        ["a · b", vectorDot(av, bv).toFixed(4)],
        ["a × b", `[${vectorCross(av as never, bv as never).map((x) => x.toFixed(3)).join(", ")}]`],
        [t.angleBetween, `${vectorAngleDeg(av, bv).toFixed(3)}°`],
        ["a + b", `[${vectorAdd(av, bv).join(", ")}]`],
        [t.unitVector, `[${vectorUnit(av).map((x) => x.toFixed(4)).join(", ")}]`],
      ]
    : [];

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {([["a", setA], ["b", setB]] as const).map(([name, setter]) => (
          <div key={name} className="rounded-lg border p-3">
            <p className="mb-2 text-sm font-semibold" dir="ltr">
              {t.vectorLabel(name)}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {([0, 1, 2] as const).map((index) => (
                <NumberField
                  key={index}
                  id={`vec-${name}-${index}`}
                  label={`${name}[${index + 1}]`}
                  value={name === "a" ? a[index] : b[index]}
                  onChange={(next) =>
                    setter((previous) => {
                      const copy = [...previous] as [string, string, string];
                      copy[index] = next;
                      return copy;
                    })
                  }
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <dl className="grid gap-2 sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-2">
            <dt className="text-sm text-muted-foreground" dir="ltr">
              {label}
            </dt>
            <dd className="font-mono text-sm font-semibold" dir="ltr">
              {value}
            </dd>
          </div>
        ))}
      </dl>
      {!valid ? <p className="text-sm text-red-700">{t.invalidComponents}</p> : null}
    </div>
  );
}


function EquationsPanel() {
  const { locale } = useLocale();
  const t = SCIENTIFIC_COPY[locale].numeric;
  const [quadratic, setQuadratic] = React.useState<[string, string, string]>(["1", "-5", "6"]);
  const [cubic, setCubic] = React.useState<[string, string, string, string]>(["1", "-6", "11", "-6"]);
  const quad = quadratic.map(Number);
  const cub = cubic.map(Number);
  const quadValid = quad.every(Number.isFinite);
  const cubValid = cub.every(Number.isFinite);

  let quadResult = "";
  try {
    if (quadValid) {
      const solved = solveQuadratic(quad[0], quad[1], quad[2]);
      quadResult = solved.realRoots.length > 0
        ? `x = ${solved.realRoots.map((root) => root.toFixed(6)).join(", ")}`
        : `${t.complexRoots}${solved.complexRoots.map((root) => `${root.re}${root.im >= 0 ? "+" : ""}${root.im}i`).join(" ، ")}`;
    }
  } catch (caught) {
    quadResult = caught instanceof Error ? caught.message : t.noSolution;
  }
  let cubicResult = "";
  try {
    if (cubValid) {
      const solved = solveCubic(cub[0], cub[1], cub[2], cub[3]);
      cubicResult = solved.realRoots.length > 0
        ? `x = ${solved.realRoots.map((root) => root.toFixed(6)).join(", ")}`
        : t.noRealRoots;
    }
  } catch (caught) {
    cubicResult = caught instanceof Error ? caught.message : t.noSolution;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-3 rounded-lg border p-4">
        <p className="text-sm font-semibold" dir="ltr">
          a·x² + b·x + c = 0
        </p>
        <div className="grid grid-cols-3 gap-2">
          {(["a", "b", "c"] as const).map((name, index) => (
            <NumberField
              key={name}
              id={`quad-${name}`}
              label={name}
              value={quadratic[index]}
              onChange={(next) =>
                setQuadratic((previous) => {
                  const copy = [...previous] as [string, string, string];
                  copy[index] = next;
                  return copy;
                })
              }
            />
          ))}
        </div>
        <p className="font-mono text-sm font-semibold" dir="ltr">
          {quadResult}
        </p>
      </div>
      <div className="space-y-3 rounded-lg border p-4">
        <p className="text-sm font-semibold" dir="ltr">
          a·x³ + b·x² + c·x + d = 0
        </p>
        <div className="grid grid-cols-4 gap-2">
          {(["a", "b", "c", "d"] as const).map((name, index) => (
            <NumberField
              key={name}
              id={`cubic-${name}`}
              label={name}
              value={cubic[index]}
              onChange={(next) =>
                setCubic((previous) => {
                  const copy = [...previous] as [string, string, string, string];
                  copy[index] = next;
                  return copy;
                })
              }
            />
          ))}
        </div>
        <p className="font-mono text-sm font-semibold" dir="ltr">
          {cubicResult}
        </p>
      </div>
    </div>
  );
}


export { NumberField, VectorPanel, EquationsPanel };
