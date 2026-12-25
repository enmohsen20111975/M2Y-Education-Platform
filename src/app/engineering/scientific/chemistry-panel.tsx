"use client";

import * as React from "react";
import { FlaskConical, ListOrdered } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  balanceReaction,
  balanceStandardReaction,
  molarMass,
  STANDARD_REACTIONS,
  type StandardReaction,
} from "@/domains/engineering/scientific/chemistry";

/**
 * Chemistry lab panel (P2-EQUATIONS-SCIENTIFIC): molar-mass calculator and
 * the deterministic reaction balancer over a curated standard-reactions
 * library with verified ΔH values.
 */
export function ChemistryPanel() {
  const [formula, setFormula] = React.useState("Ca(OH)2");
  const [equation, setEquation] = React.useState("CH4 + O2 -> CO2 + H2O");

  const mass = React.useMemo(() => {
    try {
      return { ok: true as const, result: molarMass(formula) };
    } catch (caught) {
      return { ok: false as const, errorAr: caught instanceof Error ? caught.message : "صيغة غير صالحة" };
    }
  }, [formula]);

  const balanced = React.useMemo(() => {
    try {
      return { ok: true as const, result: balanceReaction(equation) };
    } catch (caught) {
      return { ok: false as const, errorAr: caught instanceof Error ? caught.message : "معادلة غير قابلة للموازنة" };
    }
  }, [equation]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="space-y-2">
            <CardTitle className="text-lg">الكتلة المولية</CardTitle>
            <CardDescription className="leading-7">
              أدخل صيغة كيميائية (تدعم الأقواس المتداخلة مثل Ca(OH)2 و Al2(SO4)3) — الأوزاء الذرية القياسية IUPAC.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="chem-formula" className="text-sm">
                الصيغة الكيميائية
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
                {mass.errorAr}
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <CardTitle className="text-lg">موازن التفاعلات الخوارزمي</CardTitle>
            <CardDescription className="leading-7">
              موازنة قاطعة عبر مصفوفة العناصر وحل الفضاء الصفري النسبي — اكتب المتفاعات والنواتج مفصولة بـ + و السهم
              -&gt;، وسيُعاد المعاملات الصحيحة فوراً.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="chem-equation" className="text-sm">
                المعادلة غير الموزونة
              </Label>
              <Input id="chem-equation" dir="ltr" className="font-mono" value={equation} onChange={(event) => setEquation(event.target.value)} />
            </div>
            {balanced.ok ? (
              <div className="rounded-lg border-2 border-primary/50 bg-primary/5 p-4">
                <p className="text-xs text-muted-foreground">المعادلة الموزونة:</p>
                <p className="mt-1 font-mono text-lg font-bold" dir="ltr">
                  {balanced.result.balanced}
                </p>
                <p className="mt-2 text-xs text-muted-foreground" dir="ltr">
                  coefficients: [{balanced.result.reactantCoefficients.join(", ")}] → [
                  {balanced.result.productCoefficients.join(", ")}]
                </p>
              </div>
            ) : (
              <p className="rounded-md border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-red-700" dir="auto">
                {balanced.errorAr}
              </p>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setEquation("C3H8 + O2 -> CO2 + H2O")}
            >
              جرّب: احتراق البروبان
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="space-y-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <ListOrdered className="h-5 w-5" aria-hidden="true" />
            مكتبة التفاعلات القياسية ({STANDARD_REACTIONS.length})
          </CardTitle>
          <CardDescription className="leading-7">
            تفاعلات قياسية حقيقية بحيوية حرارية موثقة عند 25°م و 1 ضغط جوي — الموازنة تُحسب لحظياً بالخوارزمية أعلاه.
          </CardDescription>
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
