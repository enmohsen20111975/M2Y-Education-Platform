"use client";

import * as React from "react";
import { ArrowRight, Lightbulb, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  applyTunable,
  gradeChallenge,
  readTunableValue,
  type SimulatorChallenge,
} from "@/domains/engineering/simulators/challenges";
import { ChallengeTargetsTable } from "./challenge-targets";

/**
 * One guided challenge runner (Wave C3): owns a working clone of the
 * challenge model, exposes its numeric tunables, and grades live through the
 * canonical domain solver — every change re-runs the real physics.
 */
export function ChallengeRunner({
  challenge,
  onBack,
}: {
  challenge: SimulatorChallenge;
  onBack: () => void;
}) {
  const [model, setModel] = React.useState(() => structuredClone(challenge.initialModel));
  const grading = React.useMemo(() => gradeChallenge(challenge, model), [challenge, model]);

  const reset = React.useCallback(() => {
    setModel(structuredClone(challenge.initialModel));
  }, [challenge]);

  const setTunable = React.useCallback(
    (tunableId: string, value: number) => {
      setModel((current) => applyTunable(current, tunableId, value));
    },
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          رجوع إلى قائمة التحديات
        </Button>
        <Button variant="outline" onClick={reset} className="gap-2">
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          إعادة الحالة الأولى
        </Button>
      </div>

      <Card>
        <CardHeader className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={challenge.discipline === "electrical" ? "default" : "secondary"}>
              {challenge.discipline === "electrical" ? "كهربائية" : "هيدروليكية"}
            </Badge>
            <Badge
              variant={grading.passed ? "default" : "outline"}
              className={grading.passed ? "" : "border-red-500/60 text-red-600"}
            >
              {grading.passed ? "تحدي مُنجز" : "تحدي مفتوح"}
            </Badge>
          </div>
          <CardTitle className="text-xl">{challenge.titleAr}</CardTitle>
          <p className="text-sm leading-relaxed text-muted-foreground">{challenge.briefAr}</p>
          <p className="flex items-start gap-2 rounded-md bg-muted p-3 text-sm leading-relaxed">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{challenge.hintAr}</span>
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {challenge.tunables.map((tunable) => {
              const value = readTunableValue(model, tunable.id);
              return (
                <div key={tunable.id} className="space-y-2">
                  <Label htmlFor={`tunable-${tunable.id}`}>
                    {tunable.labelAr} ({tunable.unit})
                  </Label>
                  <Input
                    id={`tunable-${tunable.id}`}
                    type="number"
                    dir="ltr"
                    min={tunable.min}
                    max={tunable.max}
                    step={tunable.step}
                    value={value}
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      if (Number.isFinite(next)) {
                        setTunable(tunable.id, Math.min(tunable.max, Math.max(tunable.min, next)));
                      }
                    }}
                  />
                  <p className="text-xs text-muted-foreground" dir="ltr">
                    {tunable.min} – {tunable.max} / step {tunable.step}
                  </p>
                </div>
              );
            })}
          </div>

          {grading.passed ? (
            <p className="flex items-center gap-2 rounded-md border border-emerald-500/50 bg-emerald-500/10 p-4 text-sm font-semibold text-emerald-700">
              <Trophy className="h-5 w-5" aria-hidden="true" />
              {grading.feedbackAr}
            </p>
          ) : (
            <p className="rounded-md border border-amber-500/50 bg-amber-500/10 p-4 text-sm leading-relaxed text-amber-700">
              {grading.feedbackAr}
            </p>
          )}

          <ChallengeTargetsTable targets={challenge.targets} grading={grading} />
        </CardContent>
      </Card>
    </div>
  );
}
