"use client";

import * as React from "react";
import nextDynamic from "next/dynamic";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useSchoolLocale, type SchoolTextKey } from "@/lib/school-i18n";
import {
  inclineAcceleration,
  pairKineticEnergy,
  projectileAnalytical,
  vectorMomentum,
} from "../physics-helpers";
import type { ExperimentKind, SceneParams, SceneSample } from "./motion-scenes";

const MotionCanvas = nextDynamic(() => import("./motion-canvas").then((m) => m.MotionCanvas), {
  ssr: false,
});

const EXPERIMENTS: Array<{ value: ExperimentKind; labelKey: SchoolTextKey }> = [
  { value: "projectile", labelKey: "expProjectile" },
  { value: "collisions", labelKey: "expCollisions" },
  { value: "incline", labelKey: "expIncline" },
];

const DEFAULT_PARAMS: SceneParams = {
  v0: 20,
  angleDeg: 45,
  g: 10,
  mass: 2,
  m1: 2,
  m2: 4,
  v1: 6,
  v2: 3,
  restitution: 1,
  inclineAngleDeg: 30,
  mu: 0.3,
};

function formatNumber(value: number, digits = 2): string {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}

function ParamSlider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <Label className="font-medium">{label}</Label>
        <span className="font-mono text-xs text-muted-foreground" dir="ltr">
          {formatNumber(value)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-md bg-muted accent-primary"
        aria-label={label}
      />
    </div>
  );
}

/** matter-js motion lab orchestrator: 3 experiments with live Arabic physics readouts. */
export function MotionLab() {
  const { t } = useSchoolLocale();
  const [experiment, setExperiment] = React.useState<ExperimentKind>("projectile");
  const [params, setParams] = React.useState<SceneParams>(DEFAULT_PARAMS);
  const [sample, setSample] = React.useState<SceneSample | null>(null);
  const [running, setRunning] = React.useState(true);

  const analytical = React.useMemo(
    () => projectileAnalytical(params.v0, params.angleDeg, params.g),
    [params.v0, params.angleDeg, params.g],
  );
  const initialMomentum = React.useMemo(
    () => vectorMomentum(params.m1, params.v1, 0).px + vectorMomentum(params.m2, -params.v2, 0).px,
    [params.m1, params.v1, params.m2, params.v2],
  );
  const initialKe = React.useMemo(
    () => pairKineticEnergy(params.m1, params.v1, 0, params.m2, -params.v2, 0),
    [params.m1, params.v1, params.m2, params.v2],
  );
  const inclineA = React.useMemo(
    () => inclineAcceleration(9.8, params.inclineAngleDeg, params.mu),
    [params.inclineAngleDeg, params.mu],
  );

  const setParam = (key: keyof SceneParams) => (value: number) =>
    setParams((current) => ({ ...current, [key]: value }));

  const slider = (key: keyof SceneParams, label: string, min: number, max: number, step: number) => (
    <ParamSlider label={label} value={params[key]} min={min} max={max} step={step} onChange={setParam(key)} />
  );

  const liveSpeed =
    sample?.velocityMps ? Math.hypot(sample.velocityMps.x, sample.velocityMps.y) : null;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">{t("motionTitle")}</CardTitle>
            <div className="flex items-center gap-2">
              {EXPERIMENTS.map((item) => (
                <Button
                  key={item.value}
                  type="button"
                  size="sm"
                  variant={experiment === item.value ? "default" : "outline"}
                  onClick={() => {
                    setExperiment(item.value);
                    setSample(null);
                    setRunning(true);
                  }}
                >
                  {t(item.labelKey)}
                </Button>
              ))}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  setParams(DEFAULT_PARAMS);
                  setSample(null);
                  setRunning(true);
                }}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {experiment === "projectile"
              ? [
                  slider("v0", t("msV0"), 5, 60, 1),
                  slider("angleDeg", t("msAngle"), 5, 85, 1),
                  slider("g", t("msG"), 1.6, 20, 0.1),
                  slider("mass", t("msMass"), 0.5, 10, 0.5),
                ]
              : null}
            {experiment === "collisions"
              ? [
                  slider("m1", t("msM1"), 0.5, 10, 0.5),
                  slider("m2", t("msM2"), 0.5, 10, 0.5),
                  slider("v1", t("msV1"), 1, 12, 0.5),
                  slider("v2", t("msV2"), 1, 12, 0.5),
                  slider("restitution", t("msRestitution"), 0, 1, 0.05),
                ]
              : null}
            {experiment === "incline"
              ? [
                  slider("inclineAngleDeg", t("msInclineAngle"), 5, 60, 1),
                  slider("mu", t("msMu"), 0, 1, 0.05),
                  slider("mass", t("msBoxMass"), 0.5, 10, 0.5),
                ]
              : null}
          </div>

          <React.Suspense
            fallback={
              <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-muted/30 text-sm text-muted-foreground">
                {t("matterLoading")}
              </div>
            }
          >
            <MotionCanvas experiment={experiment} params={params} paused={!running} onSample={setSample} />
          </React.Suspense>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setRunning((v) => !v);
              }}
            >
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {running ? t("pauseBtn") : t("playBtn")}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setParams((current) => ({ ...current }));
                setSample(null);
                setRunning(true);
              }}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t("relaunchBtn")}
            </Button>
            <span className="text-xs text-muted-foreground">{t("autoRelaunchHint")}</span>
          </div>

          {experiment === "projectile" ? (
            <div className="flex flex-wrap gap-2" aria-label={t("projReadoutsAria")}>
              <Badge variant="secondary">
                {t("analyticalLabel")} = <bdi dir="ltr">{formatNumber(analytical.range)}</bdi> · {t("heightLabel")} = <bdi dir="ltr">{formatNumber(analytical.maxHeight)}</bdi>
              </Badge>
              <Badge variant="secondary">
                {t("simHeightLabel")} = <bdi dir="ltr">{formatNumber(sample?.peakHeightM ?? 0)}</bdi>
              </Badge>
              <Badge variant="secondary">
                {t("instantSpeed")} = <bdi dir="ltr">{formatNumber(liveSpeed ?? 0)}</bdi> {sample?.landed ? t("landedTag") : ""}
              </Badge>
            </div>
          ) : null}
          {experiment === "collisions" ? (
            <div className="flex flex-wrap gap-2" aria-label={t("collReadoutsAria")}>
              <Badge variant="secondary">
                {t("initialMomentum")} = <bdi dir="ltr">{formatNumber(initialMomentum)} kg·m/s</bdi>
              </Badge>
              <Badge variant="secondary">
                {t("totalKe")} = <bdi dir="ltr">{formatNumber(initialKe)} J</bdi> <bdi dir="ltr">(e = {formatNumber(params.restitution)})</bdi>
              </Badge>
              <Badge variant="secondary">
                <bdi dir="ltr">v₁ = {formatNumber(sample?.velocityMps?.x ?? 0)}</bdi> · <bdi dir="ltr">v₂ = {formatNumber(sample?.velocityBMps?.x ?? 0)}</bdi>
              </Badge>
            </div>
          ) : null}
          {experiment === "incline" ? (
            <div className="flex flex-wrap gap-2" aria-label={t("inclReadoutsAria")}>
              <Badge variant="secondary">
                {t("inclineAccel")} = <bdi dir="ltr">{formatNumber(inclineA)}</bdi>
              </Badge>
              <Badge variant="secondary">
                {t("instantSpeed")} = <bdi dir="ltr">{formatNumber(liveSpeed ?? 0)}</bdi> {sample?.landed ? t("reachedGroundTag") : ""}
              </Badge>
              <Badge variant="secondary">
                {inclineA === 0 ? (
                  <>
                    {t("staticFrictionNote")} <bdi dir="ltr">(μ ≥ tan θ)</bdi>
                  </>
                ) : (
                  t("slidingNote")
                )}
              </Badge>
            </div>
          ) : null}

          <p className="text-xs leading-6 text-muted-foreground">
            {t("motionFootnote").replace("matter-js", "")}
            <bdi dir="ltr">matter-js</bdi>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
