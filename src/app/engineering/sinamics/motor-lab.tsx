"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Info, Play, Square } from "lucide-react";
import {
  createMotorState,
  motorCosPhi,
  motorPowerKw,
  motorVoltage,
  stepMotor,
  type MotorParams,
  type MotorSample,
  type MotorState,
} from "@/domains/engineering/sinamics";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { cn } from "@/lib/utils";
import type { SinamicsLabels } from "./labels";

/**
 * SINAMICS motor lab (Wave S3-BRAVE) — ported & upgraded from the staged
 * `SinamicsMotorLab.jsx`: V/f vs SLVC under load, p1120/p1121 ramps,
 * p1080/p1082 limits, p1310 boost, p1333 slip compensation, p0640 current
 * ceiling — all stepped through the deterministic engine at fixed dt.
 */

const TICK_MS = 100;
const DT_S = 0.1;
const TREND_CAPACITY = 120;

const DEFAULT_PARAMS: MotorParams = {
  setpointHz: 50,
  loadPct: 20,
  controlMode: "VF",
  rampUpS: 5,
  rampDownS: 5,
  boostPct: 5,
  slipCompPct: 100,
  currentLimitA: 8,
  minFreqHz: 0,
  maxFreqHz: 60,
};

function MotorDial({ rpm, spinning }: { rpm: number; spinning: boolean }): React.ReactNode {
  const angle = (rpm / 1800) * 360;
  return (
    <div className="relative flex h-44 items-center justify-center rounded-xl border border-slate-700 bg-slate-950">
      <div className="absolute right-3 top-2 text-end">
        <div className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">Actual speed</div>
        <bdi dir="ltr" className="font-mono text-2xl font-extrabold text-cyan-300">{Math.round(rpm)}<span className="ms-1 text-xs font-normal text-cyan-600">RPM</span></bdi>
      </div>
      <svg viewBox="0 0 120 120" className="h-32 w-32" role="img" aria-label="Motor rotor dial">
        <circle cx={60} cy={60} r={52} className="fill-slate-800 stroke-slate-600" strokeWidth={6} />
        <circle cx={60} cy={60} r={38} className="fill-none stroke-slate-700" strokeWidth={2} strokeDasharray="6 5" />
        <g transform={`rotate(${angle} 60 60)`} style={{ transition: "transform 0.1s linear" }}>
          <circle cx={60} cy={26} r={5} className="fill-cyan-400" />
        </g>
        <circle cx={60} cy={60} r={14} className="fill-slate-300 stroke-slate-400" strokeWidth={3} />
        {spinning ? <circle cx={60} cy={60} r={52} className="fill-none stroke-cyan-500/40" strokeWidth={2} /> : null}
      </svg>
    </div>
  );
}

function TrendChart({ samples }: { samples: readonly MotorSample[] }): React.ReactNode {
  const width = 520;
  const height = 170;
  const maxRpm = 1800;
  const maxCurrent = 10;
  const toPath = (accessor: (sample: MotorSample) => number, max: number): string =>
    samples.map((sample, i) => {
      const x = 12 + (i / Math.max(1, TREND_CAPACITY - 1)) * (width - 24);
      const y = height - 18 - Math.min(1, accessor(sample) / max) * (height - 34);
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  return (
    <div className="rounded-lg border bg-background p-3" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-44 w-full" role="img" aria-label="Motor trend chart">
        <line x1={12} y1={height - 18} x2={width - 12} y2={height - 18} className="stroke-muted-foreground" strokeWidth={1} />
        <path d={toPath((s) => s.rpm, maxRpm)} className="fill-none stroke-cyan-500" strokeWidth={2.5} />
        <path d={toPath((s) => s.currentA, maxCurrent)} className="fill-none stroke-amber-500" strokeWidth={2} />
        <text x={16} y={16} fontSize={10} className="fill-cyan-600">Speed (RPM)</text>
        <text x={16} y={30} fontSize={10} className="fill-amber-600">Current (A)</text>
      </svg>
    </div>
  );
}

function DataCell({ text, value, unit, tone }: { text: string; value: string; unit: string; tone: string }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-2.5">
      <div className="text-[9px] font-bold uppercase tracking-wide text-muted-foreground">{text}</div>
      <bdi dir="ltr" className={cn("font-mono text-base font-bold", tone)}>
        {value}<span className="ms-1 text-[10px] font-medium text-muted-foreground">{unit}</span>
      </bdi>
    </div>
  );
}

export function MotorLab({ labels }: { labels: SinamicsLabels }) {
  const { locale } = useLocale();
  const [params, setParams] = React.useState<MotorParams>(DEFAULT_PARAMS);
  const [lab, setLab] = React.useState<{ motor: MotorState; trend: readonly MotorSample[] }>(() => ({
    motor: createMotorState(),
    trend: [],
  }));
  const state = lab.motor;

  const paramsRef = React.useRef(params);
  React.useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setLab((prev) => {
        const stepped = stepMotor(prev.motor, paramsRef.current, DT_S);
        const trend = [...prev.trend, stepped.sample];
        return { motor: stepped.state, trend: trend.length > TREND_CAPACITY ? trend.slice(trend.length - TREND_CAPACITY) : trend };
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);

  const update = <K extends keyof MotorParams>(key: K, value: MotorParams[K]) => setParams((prev) => ({ ...prev, [key]: value }));

  const advancedSlider = (key: "rampUpS" | "rampDownS" | "minFreqHz" | "maxFreqHz" | "currentLimitA" | "boostPct" | "slipCompPct",
    code: string, text: string, unit: string, min: number, max: number, step: number) => (
    <div className="space-y-1" key={key}>
      <div className="flex items-center justify-between">
        <Label className="text-[9px] font-bold uppercase text-muted-foreground"><bdi dir="ltr">{code}</bdi> {text}</Label>
        <bdi dir="ltr" className="font-mono text-[10px] font-bold">{params[key]}{unit}</bdi>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={params[key]}
        onChange={(event) => update(key, Number(event.target.value) as never)}
        aria-label={`${code} ${text}`}
        className="h-1 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-primary"
      />
    </div>
  );

  const telemetryVoltage = motorVoltage(state.frequencyHz, params);
  const telemetryPower = motorPowerKw(telemetryVoltage, state.currentA, motorCosPhi(params.loadPct));

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">{locale === "ar" ? "مختبر المحرك: V/f مقابل التحكم الشعاعي تحت الحمل" : "Motor Lab: V/f vs. Vector Under Load"}</h3>
            <p className="text-xs text-muted-foreground">
              {locale === "ar"
                ? "ارفع الحمل ولاحظ انزلاق السرعة في V/f — ثم بدّل إلى SLVC وشاهد الحاكم يمسك السرعة."
                : "Raise the load and watch V/f slip — then switch to SLVC and watch the loop hold speed."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border bg-background p-1" role="group" aria-label="control mode">
              {(["VF", "SLVC"] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => update("controlMode", mode)}
                  aria-pressed={params.controlMode === mode}
                  className={cn(
                    "rounded-md px-3 py-1.5 text-xs font-bold transition-colors",
                    params.controlMode === mode ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {mode === "VF" ? labels.modeVf : labels.modeSlvc}
                  <bdi dir="ltr" className="ms-1 text-[9px] opacity-60">{mode === "VF" ? "p1300=0" : "p1300=20"}</bdi>
                </button>
              ))}
            </div>
            <Badge variant={state.running ? "default" : "outline"} className={state.running ? "animate-pulse" : ""}>
              {state.running ? labels.runningLabel : labels.stoppedLabel}
            </Badge>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(240px,1fr)_minmax(0,1.6fr)]">
          <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
            <Button
              variant={state.running ? "destructive" : "default"}
              className="w-full"
              onClick={() => setLab((prev) => ({ ...prev, motor: { ...prev.motor, running: !prev.motor.running } }))}
            >
              {state.running ? <Square className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {state.running ? labels.stopDrive : labels.runDrive}
            </Button>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label className="text-[10px] font-bold uppercase text-muted-foreground">{labels.speedLabel}</Label>
                <bdi dir="ltr" className="font-mono text-xs font-bold text-primary">{params.setpointHz} Hz</bdi>
              </div>
              <input type="range" min={0} max={60} step={1} value={params.setpointHz}
                onChange={(event) => update("setpointHz", Number(event.target.value))}
                aria-label={labels.speedLabel}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-primary" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label className="text-[10px] font-bold uppercase text-muted-foreground">{labels.loadLabel}</Label>
                <bdi dir="ltr" className="font-mono text-xs font-bold text-amber-600">{params.loadPct} %</bdi>
              </div>
              <input type="range" min={0} max={120} step={5} value={params.loadPct}
                onChange={(event) => update("loadPct", Number(event.target.value))}
                aria-label={labels.loadLabel}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-amber-500" />
              <p className="flex gap-1 text-[9px] leading-tight text-muted-foreground">
                <Info className="h-3 w-3 shrink-0" aria-hidden="true" />
                {locale === "ar"
                  ? "في V/f يهبط العمود مع الحمل (انزلاق) — التحكم الشعاعي يعوّضه تلقائياً."
                  : "Under V/f the shaft sags with load (slip) — vector control compensates."}
              </p>
            </div>
            <div className="border-t border-border/40 pt-3">
              <div className="mb-2 text-[9px] font-bold uppercase tracking-wider text-muted-foreground">{labels.advancedTitle}</div>
              <div className="grid grid-cols-2 gap-3">
                {advancedSlider("rampUpS", "p1120", locale === "ar" ? "تسارع" : "Ramp-up", "s", 0.1, 30, 0.5)}
                {advancedSlider("rampDownS", "p1121", locale === "ar" ? "تباطؤ" : "Ramp-down", "s", 0.1, 30, 0.5)}
                {advancedSlider("minFreqHz", "p1080", locale === "ar" ? "أدنى تردد" : "Min freq", "Hz", 0, 30, 1)}
                {advancedSlider("maxFreqHz", "p1082", locale === "ar" ? "أقصى تردد" : "Max freq", "Hz", 30, 120, 1)}
                {advancedSlider("currentLimitA", "p0640", locale === "ar" ? "حد التيار" : "Current limit", "A", 1, 20, 0.5)}
                {params.controlMode === "VF" ? advancedSlider("boostPct", "p1310", locale === "ar" ? "رفع الجهذ" : "Boost", "%", 0, 25, 1) : null}
                {params.controlMode === "VF" ? advancedSlider("slipCompPct", "p1333", locale === "ar" ? "تعويض الانزلاق" : "Slip comp", "%", 0, 150, 10) : null}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <MotorDial rpm={state.rpm} spinning={state.running && state.rpm > 10} />
            <div className="grid grid-cols-3 gap-2">
              <DataCell text="Voltage" value={telemetryVoltage.toFixed(0)} unit="V" tone="text-amber-600" />
              <DataCell text="Current" value={state.currentA.toFixed(1)} unit="A" tone="text-primary" />
              <DataCell text="cos φ" value={state.cosPhi.toFixed(2)} unit="" tone="text-foreground" />
              <DataCell text="Torque" value={state.torqueNm.toFixed(1)} unit="N·m" tone="text-orange-600" />
              <DataCell text="Power" value={telemetryPower.toFixed(2)} unit="kW" tone="text-primary" />
              <DataCell text="Temp" value={state.temperatureC.toFixed(1)} unit="°C" tone="text-red-600" />
            </div>
            <div className="rounded-lg border bg-background p-3">
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{labels.trendTitle}</div>
              <TrendChart samples={lab.trend} />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
