"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Activity, Info, Play, RotateCcw, Square } from "lucide-react";
import {
  PID_DEFAULTS,
  createPidState,
  overshootPct,
  steadyStateError,
  stepPid,
  type PidParams,
  type PidSample,
  type PidState,
} from "@/domains/engineering/sinamics";
import { useLocale } from "@/components/shared/shell/locale-provider";
import type { SinamicsLabels } from "./labels";

/**
 * SINAMICS closed-loop PI tuning lab (Wave S3-BRAVE) — ported & upgraded from
 * the staged `SinamicsPIDLab.jsx`: p1460 (Kp) & p1462 (Tn) against a
 * deterministic inertia/friction plant with a load-shock button, anti-windup,
 * and live overshoot/droop readouts.
 */

const TICK_MS = 50;
const DT_S = 0.05;
const CAPACITY = 200;

function ResponseChart({ samples, hintText }: { samples: readonly PidSample[]; hintText: string }): React.ReactNode {
  const width = 560;
  const height = 240;
  const maxRpm = 2200;
  const toPath = (accessor: (sample: PidSample) => number): string =>
    samples.map((sample, i) => {
      const x = 16 + (i / Math.max(1, CAPACITY - 1)) * (width - 32);
      const y = height - 22 - Math.min(1, accessor(sample) / maxRpm) * (height - 40);
      return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  if (samples.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border bg-slate-950 text-xs text-slate-400" dir="ltr">
        {hintText}
      </div>
    );
  }
  const last = samples[samples.length - 1];
  return (
    <div className="relative rounded-lg border bg-slate-950 p-2" dir="ltr">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-64 w-full" role="img" aria-label="PID response chart">
        {[0.25, 0.5, 0.75].map((fraction) => (
          <line key={fraction} x1={16} y1={height - 22 - fraction * (height - 40)} x2={width - 16} y2={height - 22 - fraction * (height - 40)}
            className="stroke-slate-800" strokeWidth={1} />
        ))}
        <line x1={16} y1={height - 22} x2={width - 16} y2={height - 22} className="stroke-slate-600" strokeWidth={1} />
        {last.setpointRpm > 0 ? (
          <line x1={16} y1={height - 22 - Math.min(1, last.setpointRpm / maxRpm) * (height - 40)} x2={width - 16}
            y2={height - 22 - Math.min(1, last.setpointRpm / maxRpm) * (height - 40)}
            className="stroke-sky-400" strokeWidth={1.5} strokeDasharray="6 4" />
        ) : null}
        <path d={toPath((s) => s.actualRpm)} className="fill-none stroke-cyan-400" strokeWidth={2.5} />
        <path d={toPath((s) => Math.max(0, s.torqueNm) / 8)} className="fill-none stroke-emerald-500/70" strokeWidth={1.5} />
        <text x={24} y={20} fontSize={10} className="fill-sky-300">Setpoint</text>
        <text x={24} y={36} fontSize={10} className="fill-cyan-300">Actual speed</text>
        <text x={24} y={52} fontSize={10} className="fill-emerald-400">Torque (scaled)</text>
      </svg>
    </div>
  );
}

export function PidLab({ labels }: { labels: SinamicsLabels }) {
  const { locale } = useLocale();
  const [kp, setKp] = React.useState(1.5);
  const [tnMs, setTnMs] = React.useState(500);
  const [setpointRpm, setSetpointRpm] = React.useState(1000);
  const [loadNm, setLoadNm] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const [lab, setLab] = React.useState<{ pid: PidState; samples: readonly PidSample[] }>(() => ({
    pid: createPidState(),
    samples: [],
  }));
  const state = lab.pid;
  const samples = lab.samples;

  const refs = React.useRef({ kp, tnMs, setpointRpm, loadNm });
  React.useEffect(() => {
    refs.current = { kp, tnMs, setpointRpm, loadNm };
  }, [kp, tnMs, setpointRpm, loadNm]);

  React.useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const params: PidParams = { ...refs.current, ...PID_DEFAULTS };
      setLab((prev) => {
        const stepped = stepPid(prev.pid, params, DT_S);
        const samples = [...prev.samples, stepped.sample];
        return { pid: stepped.state, samples: samples.length > CAPACITY ? samples.slice(samples.length - CAPACITY) : samples };
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [running]);

  const resetLab = () => {
    setRunning(false);
    setLab({ pid: createPidState(), samples: [] });
    setLoadNm(0);
  };

  const slider = (text: string, hint: string, value: number, min: number, max: number, step: number, onChange: (value: number) => void, unit: string) => (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{text}</Label>
        <bdi dir="ltr" className="font-mono text-xs font-bold text-primary">{value} {unit}</bdi>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))}
        aria-label={text} className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-muted accent-violet-600" />
      <p className="text-[9px] leading-tight text-muted-foreground">{hint}</p>
    </div>
  );

  const overshoot = overshootPct(samples, setpointRpm);
  const droop = steadyStateError(samples, setpointRpm);

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold">{locale === "ar" ? "مختبر الضبط الحلقي: P1460 / P1462" : "Closed-Loop Lab: p1460 / p1462"}</h3>
            <p className="text-xs text-muted-foreground">
              {locale === "ar"
                ? "اضبط الحاكم حتى تستجيب السرعة بلا رنين، ثم اختبرها بصدمة حمل حقيقية."
                : "Tune the loop to a fast, quiet response — then prove it with a load shock."}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={resetLab} className="gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              {labels.resetLab}
            </Button>
            {running ? (
              <Button variant="destructive" size="sm" onClick={() => setRunning(false)} className="gap-1.5">
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                {labels.off1}
              </Button>
            ) : (
              <Button size="sm" onClick={() => setRunning(true)} className="gap-1.5">
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                {labels.enableDrive}
              </Button>
            )}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(230px,1fr)_minmax(0,1.8fr)]">
          <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
            {slider(locale === "ar" ? "التردد المطلوب (Setpoint)" : "Speed setpoint", "", setpointRpm, 0, 2000, 50, setSetpointRpm, "rpm")}
            <div className="border-t border-border/40 pt-3">
              {slider("p1460 — Kp", locale === "ar" ? "الكسب التناسبي: أعلى = أشد استجابة وقد يرنّ." : "Proportional gain: stiffer, may ring.", kp, 0.1, 15, 0.1, setKp, "")}
            </div>
            <div className="border-t border-border/40 pt-3">
              {slider("p1462 — Tn", locale === "ar" ? "زمن التكامل: أقل = يقتل الهبوط أسرع وقد يفقد الاستقرار." : "Integral time: lower kills droop faster, risks instability.", tnMs, 10, 2000, 10, setTnMs, "ms")}
            </div>
            <Button
              variant={loadNm > 0 ? "secondary" : "default"}
              className="w-full gap-2"
              onClick={() => setLoadNm((prev) => (prev === 0 ? 400 : 0))}
            >
              <Activity className="h-4 w-4" aria-hidden="true" />
              {loadNm > 0 ? labels.releaseLoad : labels.loadShock}
            </Button>
            <div className="grid grid-cols-2 gap-2 rounded-lg border bg-background p-3">
              <div>
                <div className="text-[9px] uppercase text-muted-foreground">{labels.actualLabel}</div>
                <bdi dir="ltr" className="font-mono text-lg font-bold">{Math.round(state.actualRpm)}</bdi>
              </div>
              <div>
                <div className="text-[9px] uppercase text-muted-foreground">{labels.torqueLabel}</div>
                <bdi dir="ltr" className="font-mono text-lg font-bold text-emerald-600">{state.lastTorqueNm.toFixed(0)}<span className="text-[9px] text-muted-foreground"> N·m</span></bdi>
              </div>
              <div>
                <div className="text-[9px] uppercase text-muted-foreground">{labels.overshootLabel}</div>
                <bdi dir="ltr" className="font-mono text-sm font-bold text-amber-600">{overshoot.toFixed(1)}%</bdi>
              </div>
              <div>
                <div className="text-[9px] uppercase text-muted-foreground">{labels.droopLabel}</div>
                <bdi dir="ltr" className="font-mono text-sm font-bold text-red-600">{droop.toFixed(1)}</bdi>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <ResponseChart samples={samples} hintText={locale === "ar" ? "سلّح العاكس لترسم الاستجابة" : "Enable the drive to trace the response"} />
            <div className="rounded-lg border border-amber-300/60 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
              <div className="mb-1 flex items-center gap-1.5 font-bold">
                <Info className="h-3.5 w-3.5" aria-hidden="true" />
                {locale === "ar" ? "بروتوكول الضبط الميداني" : "Field tuning protocol"}
              </div>
              <ol className="list-decimal space-y-1 ps-5">
                {(locale === "ar"
                  ? [
                      "ابدأ بـ Kp = 1 و Tn = 2000ms (نظام شبه تناسبي فقط).",
                      "ارفع Kp حتى تظهر استجابة سريعة بلا تجاوز مبالغ فيه ثم ارجع 20%.",
                      "خفض Tn (مثلاً إلى 200ms) لإزالة الهبوط الناتج عن الاحتكاك والحمل.",
                      "طبّق صدمة حمل: هبوط بلا تعافٍ سريع = خفض Tn؛ اهتزاز عنيف = ارفع Tn أو خفض Kp.",
                    ]
                  : [
                      "Start at Kp = 1, Tn = 2000 ms (effectively P-only).",
                      "Raise Kp for a fast response without heavy overshoot, then back off 20%.",
                      "Decrease Tn (e.g. to 200 ms) to remove friction/load droop.",
                      "Apply a load shock: slow recovery → lower Tn; wild oscillation → raise Tn or lower Kp.",
                    ]
                ).map((step, index) => (
                  <li key={index}>{step}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
