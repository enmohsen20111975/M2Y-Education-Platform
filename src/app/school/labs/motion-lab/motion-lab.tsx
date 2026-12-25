"use client";

import * as React from "react";
import nextDynamic from "next/dynamic";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  inclineAcceleration,
  pairKineticEnergy,
  projectileAnalytical,
  vectorMomentum,
} from "../physics-helpers";
import type { ExperimentKind, SceneParams, SceneSample } from "./motion-scenes";

const MotionCanvas = nextDynamic(() => import("./motion-canvas").then((m) => m.MotionCanvas), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-xl border border-border bg-muted/30 text-sm text-muted-foreground">
      جارٍ تشغيل محرك الفيزياء matter-js…
    </div>
  ),
});

const EXPERIMENTS: Array<{ value: ExperimentKind; labelAr: string }> = [
  { value: "projectile", labelAr: "المقذوفات" },
  { value: "collisions", labelAr: "التصادمات والزخم" },
  { value: "incline", labelAr: "السطح المائل والاحتكاك" },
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
            <CardTitle className="text-lg">مختبر الفيزياء التفاعلي (محرك matter-js)</CardTitle>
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
                  {item.labelAr}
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
                  slider("v0", "السرعة الابتدائية v₀ (م/ث)", 5, 60, 1),
                  slider("angleDeg", "زاوية الإطلاق θ (درجة)", 5, 85, 1),
                  slider("g", "الجاذبية g (م/ث²)", 1.6, 20, 0.1),
                  slider("mass", "الكتلة m (كجم)", 0.5, 10, 0.5),
                ]
              : null}
            {experiment === "collisions"
              ? [
                  slider("m1", "كتلة الكرة الأولى m₁ (كجم)", 0.5, 10, 0.5),
                  slider("m2", "كتلة الكرة الثانية m₂ (كجم)", 0.5, 10, 0.5),
                  slider("v1", "سرعة الأولى v₁ (م/ث)", 1, 12, 0.5),
                  slider("v2", "سرعة الثانية v₂ (م/ث)", 1, 12, 0.5),
                  slider("restitution", "معامل الارتداد e", 0, 1, 0.05),
                ]
              : null}
            {experiment === "incline"
              ? [
                  slider("inclineAngleDeg", "زاوية الميل θ (درجة)", 5, 60, 1),
                  slider("mu", "معامل الاحتكاك μ", 0, 1, 0.05),
                  slider("mass", "كتلة الصندوق (كجم)", 0.5, 10, 0.5),
                ]
              : null}
          </div>

          <MotionCanvas experiment={experiment} params={params} paused={!running} onSample={setSample} />

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setRunning((v) => !v);
              }}
            >
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {running ? "إيقاف مؤقت" : "تشغيل"}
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
              إعادة إطلاق
            </Button>
            <span className="text-xs text-muted-foreground">
              تعديل أي قيمة يعيد إطلاق التجربة تلقائياً بالقيم الجديدة.
            </span>
          </div>

          {experiment === "projectile" ? (
            <div className="flex flex-wrap gap-2" aria-label="قراءات المقذوفات">
              <Badge variant="secondary" dir="ltr">
                تحليلي: المدى = {formatNumber(analytical.range)} م ، الارتفاع = {formatNumber(analytical.maxHeight)} م
              </Badge>
              <Badge variant="secondary" dir="ltr">
                محاكاة matter-js: الارتفاع = {formatNumber(sample?.peakHeightM ?? 0)} م
              </Badge>
              <Badge variant="secondary" dir="ltr">
                السرعة اللحظية = {formatNumber(liveSpeed ?? 0)} م/ث {sample?.landed ? "(هبوط)" : ""}
              </Badge>
            </div>
          ) : null}
          {experiment === "collisions" ? (
            <div className="flex flex-wrap gap-2" aria-label="قراءات التصادمات">
              <Badge variant="secondary" dir="ltr">
                الزخم الابتدائي = {formatNumber(initialMomentum)} kg·m/s
              </Badge>
              <Badge variant="secondary" dir="ltr">
                الزخم الحركي الكلي = {formatNumber(initialKe)} J (e = {formatNumber(params.restitution)})
              </Badge>
              <Badge variant="secondary" dir="ltr">
                v₁ = {formatNumber(sample?.velocityMps?.x ?? 0)} ، v₂ = {formatNumber(sample?.velocityBMps?.x ?? 0)} م/ث
              </Badge>
            </div>
          ) : null}
          {experiment === "incline" ? (
            <div className="flex flex-wrap gap-2" aria-label="قراءات السطح المائل">
              <Badge variant="secondary" dir="ltr">
                التسارع التحليلي على السطح = {formatNumber(inclineA)} م/ث²
              </Badge>
              <Badge variant="secondary" dir="ltr">
                السرعة اللحظية = {formatNumber(liveSpeed ?? 0)} م/ث {sample?.landed ? "(وصل الأرض)" : ""}
              </Badge>
              <Badge variant="secondary">
                {inclineA === 0 ? "الاحتكاك الساكن يمنع الانزلاق (μ ≥ tan θ)" : "الصندوق ينزلق — راقب السهمين"}
              </Badge>
            </div>
          ) : null}

          <p className="text-xs leading-6 text-muted-foreground">
            المحاكاة تعمل بمحرك الأجسام الصلبة matter-js داخل متصفحك: قارن المدى والأرتفاع
            المحاكى بالحل التحليلي في المقذوفات، ولاحظ حفظ الزخم وتحول الطاقة الحركية في
            التصادمات المرنة وغير المرنة، وراقب سهمي السرعة والتسارع على السطح المائل.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
