"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Pause, Play, Zap } from "lucide-react";
import {
  dcRipple,
  pwmDutyShare,
  sampleInverterScope,
  vfVoltage,
  type InverterScopeFrame,
} from "@/domains/engineering/sinamics";
import { useLocale } from "@/components/shared/shell/locale-provider";
import { cn } from "@/lib/utils";
import type { SinamicsLabels } from "./labels";

/**
 * SINAMICS inverter physics lab (Wave S3-BRAVE) — ported & upgraded from the
 * staged `SinamicsInverterFlow.jsx`. A three-scope oscilloscope (AC grid → DC
 * link → PWM output) driven by the deterministic engine; the UI loop only
 * advances the phase accumulator, all math lives in the engine.
 */

const SCOPE_STEPS = 400;
const TICK_MS = 60;

function ScopeBadge({ label, tone }: { label: string; tone: string }) {
  return (
    <div className={cn("w-fit rounded border px-2 py-1 text-[10px] font-bold backdrop-blur-sm", tone)}>
      {label}
    </div>
  );
}

function drawFrame(canvas: HTMLCanvasElement, frame: InverterScopeFrame): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const width = canvas.width;
  const height = canvas.height;
  const rowHeight = height / 3;
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(148,163,184,0.14)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < width; x += 50) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = 0; y < height; y += 50) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  const rowBase = (row: number) => rowHeight * row + rowHeight / 2;
  const amp = rowHeight / 2 - 14;

  const drawSeries = (values: readonly number[], base: number, scale: number, color: string, lineWidth = 2): void => {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    const stepX = width / Math.max(1, values.length - 1);
    values.forEach((value, i) => {
      const x = i * stepX;
      const y = base - value * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };

  drawSeries(frame.grid[0], rowBase(0), amp, "#ef4444");
  drawSeries(frame.grid[1], rowBase(0), amp, "#eab308");
  drawSeries(frame.grid[2], rowBase(0), amp, "#06b6d4");

  drawSeries(frame.dc, rowBase(1), amp, "#22c55e", 3);
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = "rgba(148,163,184,0.4)";
  ctx.beginPath();
  ctx.moveTo(0, rowBase(1));
  ctx.lineTo(width, rowBase(1));
  ctx.stroke();
  ctx.setLineDash([]);

  drawSeries(frame.refSine, rowBase(2), amp, "rgba(148,163,184,0.7)", 1.5);
  drawSeries(frame.pwm, rowBase(2), amp, "#22d3ee", 2.5);
}

export function InverterLab({ labels }: { labels: SinamicsLabels }) {
  const { locale } = useLocale();
  const [running, setRunning] = React.useState(false);
  const [autoVf, setAutoVf] = React.useState(true);
  const [capacitancePct, setCapacitancePct] = React.useState(50);
  const [frequencyHz, setFrequencyHz] = React.useState(10);
  const [manualVoltageV, setManualVoltageV] = React.useState(80);
  const [carrierHz, setCarrierHz] = React.useState(500);
  const [readout, setReadout] = React.useState({ ripple: 0, duty: 0 });

  // V/f tracking is a computed value — no effect, no cascading render.
  const voltageV = autoVf ? vfVoltage(frequencyHz) : manualVoltageV;

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const phaseRef = React.useRef(0);
  const paramsRef = React.useRef({ capacitancePct, frequencyHz, voltageV, carrierHz });

  React.useEffect(() => {
    paramsRef.current = { capacitancePct, frequencyHz, voltageV, carrierHz };
  }, [capacitancePct, frequencyHz, voltageV, carrierHz]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let raf = 0;
    let lastTick = 0;
    const render = (time: number): void => {
      raf = requestAnimationFrame(render);
      if (running && time - lastTick >= TICK_MS) {
        lastTick = time;
        phaseRef.current += 0.5;
      }
      const frame = sampleInverterScope(paramsRef.current, SCOPE_STEPS, phaseRef.current);
      drawFrame(canvas, frame);
      setReadout({ ripple: dcRipple(frame), duty: pwmDutyShare(frame) });
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  const sliderRow = (
    key: string,
    text: string,
    unit: string,
    min: number,
    max: number,
    step: number,
    value: number,
    onChange: (value: number) => void,
    accent: string,
    hint?: string,
    disabled?: boolean,
  ) => (
    <div className={cn("space-y-1.5", disabled && "pointer-events-none opacity-50")} key={key}>
      <div className="flex items-baseline justify-between">
        <Label className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{text}</Label>
        <bdi dir="ltr" className="font-mono text-xs font-bold">{value} {unit}</bdi>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={`${text} ${value} ${unit}`}
        className={cn("h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-muted", accent)}
      />
      {hint ? <p className="text-[9px] leading-tight text-muted-foreground">{hint}</p> : null}
    </div>
  );

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold">{locale === "ar" ? "مختبر فيزياء العاكس: التقويم ثم PWM" : "Inverter Physics Lab: Rectification → PWM"}</h3>
              <p className="text-xs text-muted-foreground">
                {locale === "ar"
                  ? "شاهد الأطوار الثلاثة تُقوَّم إلى ناقل DC ثم تُقطَع بعرض نبضات يحاكي الموجة الجيبية."
                  : "Watch three phases rectify into the DC bus, then get chopped into a synthesized sine."}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setAutoVf(!autoVf)}>
              {autoVf ? labels.autoVf : labels.manualV}
            </Button>
            <Button variant={running ? "destructive" : "default"} size="sm" onClick={() => setRunning(!running)}>
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {running ? labels.stopScope : labels.startScope}
            </Button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(220px,1fr)_minmax(0,2fr)]">
          <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
            {sliderRow("cap", locale === "ar" ? "سعة مكثفات DC" : "DC capacitor", "%", 1, 100, 1, capacitancePct, setCapacitancePct, "accent-emerald-600",
              locale === "ar" ? "سعة عالية = ناقل مسطح. سعة منخفضة = تموج عميق." : "High C = flat bus. Low C = deep ripple.")}
            {sliderRow("freq", locale === "ar" ? "تردد الخرج" : "Output frequency", "Hz", 1, 100, 1, frequencyHz, setFrequencyHz, "accent-primary",
              locale === "ar" ? "يتحكم في السرعة — لاحظ انضغاط وتمدد الموجة المرجعية." : "Controls SPEED — watch the reference sine stretch.")}
            {sliderRow("volt", locale === "ar" ? "جهذ الخرج" : "Output voltage", "V", 0, 400, 5, manualVoltageV, setManualVoltageV, "accent-primary",
              locale === "ar" ? "يتحكم في العزم — النبضات تتسع مع الجهذ." : "Controls TORQUE — pulses widen with volts.", !autoVf)}
            {sliderRow("carrier", locale === "ar" ? "تردد الحامل PWM" : "PWM carrier", "Hz", 100, 1000, 50, carrierHz, setCarrierHz, "accent-primary")}
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-md border bg-background p-2 text-center">
                <div className="text-[9px] uppercase text-muted-foreground">{labels.rippleLabel}</div>
                <bdi dir="ltr" className="font-mono text-sm font-bold text-amber-600">{readout.ripple.toFixed(3)}</bdi>
              </div>
              <div className="rounded-md border bg-background p-2 text-center">
                <div className="text-[9px] uppercase text-muted-foreground">{labels.dutyLabel}</div>
                <bdi dir="ltr" className="font-mono text-sm font-bold text-primary">{(readout.duty * 100).toFixed(1)}%</bdi>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
            <div className="absolute left-2 top-2 z-10 flex flex-col gap-8">
              <ScopeBadge label={labels.scopeGridLabel} tone="border-red-500/50 bg-red-500/20 text-red-200" />
              <ScopeBadge label={labels.scopeDcLabel} tone="border-emerald-500/50 bg-emerald-500/20 text-emerald-200" />
              <ScopeBadge label={labels.scopePwmLabel} tone="border-cyan-500/50 bg-cyan-500/20 text-cyan-200" />
            </div>
            <canvas ref={canvasRef} width={800} height={480} className="h-[300px] w-full sm:h-[420px]" aria-label="Inverter oscilloscope" role="img" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-xs text-foreground/90">
          <Badge variant="secondary">V/f = 8 V/Hz</Badge>
          <span>
            {locale === "ar"
              ? "العاكس يصنع جهذاً «تماثيلياً» بعرض النبضات: نبضة عريضة = جهذ عالٍ. لِياقة المحرك أن تنقّي القطع إلى تيار شبه جيبي."
              : "The inverter fakes analog voltage through pulse width: a wide pulse is a high-voltage instant; motor inductance filters the chopping."}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
