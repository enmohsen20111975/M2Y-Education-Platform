"use client";

import * as React from "react";
import { FlaskConical, ListOrdered } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/components/shared/shell/locale-provider";
import {
  balanceReaction,
  balanceStandardReaction,
  molarMass,
  STANDARD_REACTIONS,
  type StandardReaction,
} from "@/domains/engineering/scientific/chemistry";
import { SCIENTIFIC_COPY } from "./copy";

/**
 * Chemistry lab panel (P2-EQUATIONS-SCIENTIFIC): molar-mass calculator and
 * the deterministic reaction balancer over a curated standard-reactions
 * library with verified ΔH values.
 */
export function ChemistryPanel() {
  const { locale } = useLocale();
  const t = SCIENTIFIC_COPY[locale].chemistry;
  const [formula, setFormula] = React.useState("Ca(OH)2");
  const [equation, setEquation] = React.useState("CH4 + O2 -> CO2 + H2O");

  const mass = React.useMemo(() => {
    try {
      return { ok: true as const, result: molarMass(formula) };
    } catch (caught) {
      return { ok: false as const, error: caught instanceof Error ? caught.message : t.invalidFormula };
    }
  }, [formula, t]);

  const balanced = React.useMemo(() => {
    try {
      return { ok: true as const, result: balanceReaction(equation) };
    } catch (caught) {
      return { ok: false as const, error: caught instanceof Error ? caught.message : t.unbalanceableError };
    }
  }, [equation, t]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="space-y-2">
            <CardTitle className="text-lg">{t.molarMassTitle}</CardTitle>
            <CardDescription className="leading-7">{t.molarMassDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="chem-formula" className="text-sm">
                {t.formulaLabel}
              </Label>
              <Input id="chem-formula" dir="ltr" className="font-mono" value={formula} onChange={(event) => setFormula(event.target.value)} />
            </div>
            {mass.ok ? (
              <div className="space-y-2">
                <p className="font-mono text-3xl font-extrabold" dir="ltr">
                  {mass.result.molarMass} <span className="text-base font-medium text-muted-foreground">g/mol</span>
                </p>
                <ul className="space-y-1.5">
                  {mass.result.components.map((component) => (
                    <li key={component.element} className="flex items-center justify-between rounded-md border bg-muted/30 px-3 py-1.5 text-sm">
                      <span dir="ltr" className="font-mono">
                        {component.element}×{component.count}
                      </span>
                      <span dir="ltr" className="font-mono text-xs text-muted-foreground">
                        {((mass.result.massFractions[component.element] ?? 0) * 100).toFixed(2)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-700" dir="auto">
                {mass.error}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <CardTitle className="text-lg">{t.balancerTitle}</CardTitle>
            <CardDescription className="leading-7">{t.balancerDescription}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="chem-equation" className="text-sm">
                {t.unbalancedLabel}
              </Label>
              <Input id="chem-equation" dir="ltr" className="font-mono" value={equation} onChange={(event) => setEquation(event.target.value)} />
            </div>
            {balanced.ok ? (
              <div className="rounded-lg border-2 border-primary/50 bg-primary/5 p-4">
                <p className="text-xs text-muted-foreground">{t.balancedLabel}</p>
                <p className="mt-1 font-mono text-lg font-bold" dir="ltr">
                  {balanced.result.balanced}
                </p>
                <p className="mt-2 text-xs text-muted-foreground" dir="ltr">
                  {t.coefficientsLabel} [{balanced.result.reactantCoefficients.join(", ")}] → [
                  {balanced.result.productCoefficients.join(", ")}]
                </p>
              </div>
            ) : (
              <p className="rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-700" dir="auto">
                {balanced.error}
              </p>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setEquation("C3H8 + O2 -> CO2 + H2O")}
            >
              {t.tryPropane}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ListOrdered className="h-5 w-5" aria-hidden="true" />
            {t.libraryTitle(STANDARD_REACTIONS.length)}
          </CardTitle>
          <CardDescription className="leading-7">{t.libraryDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-3 sm:grid-cols-2">
            {STANDARD_REACTIONS.map((reaction) => (
              <StandardReactionRow key={reaction.id} reaction={reaction} />
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function StandardReactionRow({ reaction }: { reaction: StandardReaction }) {
  const balanced = React.useMemo(() => {
    try {
      return balanceStandardReaction(reaction).balanced;
    } catch {
      return reaction.descriptionAr;
    }
  }, [reaction]);

  return (
    <li className="rounded-lg border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="outline">{reaction.categoryAr}</Badge>
        <Badge variant={reaction.enthalpyKJ < 0 ? "secondary" : "outline"} dir="ltr">
          ΔH = {reaction.enthalpyKJ} kJ/mol
        </Badge>
      </div>
      <p className="mt-2 text-sm font-semibold">{reaction.nameAr}</p>
      <p className="mt-1 font-mono text-sm text-primary" dir="ltr">
        <FlaskConical className="me-1 inline h-3 w-3" aria-hidden="true" />
        {balanced}
      </p>
      <p className="mt-1.5 text-xs leading-6 text-muted-foreground" dir="auto">
        {reaction.descriptionAr}
      </p>
    </li>
  );
}
