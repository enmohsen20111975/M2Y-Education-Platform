"use client";

import * as React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { projectileResult, trajectoryAt } from "../physics-helpers";

const W = 640;
const H = 360;
const GROUND = H - 36;

interface SliderSpec {
  key: "v0" | "angleDeg" | "g" | "mass";
  labelAr: string;
  min: number;
  max: number;
  step: number;
  suffixAr: string;
}

const SLIDERS: SliderSpec[] = [
  { key: "v0", labelAr: "السرعة الابتدائية v₀", min: 5, max: 60, step: 1, suffixAr: "م/ث" },
  { key: "angleDeg", labelAr: "زاوية الإطلاق θ", min: 5, max: 85, step: 1, suffixAr: "درجة" },
  { key: "g", labelAr: "الجاذبية g", min: 1.6, max: 20, step: 0.1, suffixAr: "م/ث²" },
  { key: "mass", labelAr: "الكتلة m", min: 0.5, max: 10, step: 0.5, suffixAr: "كجم" },
];

const DEFAULTS = { v0: 20, angleDeg: 45, g: 10, mass: 2 };

function formatNumber(value: number, digits = 2): string {
  return Number.isFinite(value) ? value.toFixed(digits) : "—";
}

/** Interactive projectile motion lab: live trajectory, velocity vector & energy bars (Wave C2). */
export function MotionLab() {
  const [inputs, setInputs] = React.useState(DEFAULTS);
  const [playing, setPlaying] = React.useState(true);
  const [t, setT] = React.useState(0);

  const result = React.useMemo(() => projectileResult(inputs, 160), [inputs]);
  const state = React.useMemo(() => trajectoryAt(result, t), [result, t]);

  React.useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let previous = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - previous) / 1000, 0.05);
      previous = now;
      setT((current) => {
        const speed = Math.max(result.flightTime / 3, 0.35);
        const next = current + dt * speed;
        return next >= result.flightTime ? 0 : next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, result]);

  const xScale = Math.max(result.range, 1) * 1.12;
  const yScale = Math.max(result.maxHeight, 1) * 1.25;
  const px = (x: number) => 40 + (x / xScale) * (W - 80);
  const py = (y: number) => GROUND - (y / yScale) * (GROUND - 30);
  const path = result.points.map((p, i) => `${i === 0 ? "M" : "L"}${px(p.x).toFixed(1)},${py(p.y).toFixed(1)}`).join(" ");
  const arrowScale = 60 / Math.max(inputs.v0, 1);
  const kePct = (state.ke / result.totalEnergy) * 100;
  const pePct = (state.pe / result.totalEnergy) * 100;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">مختبر الحركة والمقذوفات التفاعلي</CardTitle>
            <div className="flex items-center gap-2">
              <Button type="button" size="sm" onClick={() => setPlaying((v) => !v)}>
                {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
                {playing ? "إيقاف مؤقت" : "تشغيل"}
              </Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => { setInputs(DEFAULTS); setT(0); setPlaying(true); }}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                إعادة الضبط
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SLIDERS.map((slider) => (
              <div key={slider.key} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <Label className="font-medium">{slider.labelAr}</Label>
                  <span className="font-mono text-xs text-muted-foreground" dir="ltr">
                    {formatNumber(inputs[slider.key], slider.key === "g" ? 1 : 1)} {slider.suffixAr}
                  </span>
                </div>
                <input
                  type="range"
                  min={slider.min}
                  max={slider.max}
                  step={slider.step}
                  value={inputs[slider.key]}
                  onChange={(event) => {
                    setInputs((current) => ({ ...current, [slider.key]: Number(event.target.value) }));
                    setT(0);
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-md bg-muted accent-primary"
                  aria-label={slider.labelAr}
                />
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-white">
            <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label="مشهد محاكاة المقذوف">
              <line x1={20} x2={W - 20} y1={GROUND} y2={GROUND} stroke="#6b7280" strokeWidth={2} />
              {Array.from({ length: 9 }, (_, index) => (xScale * index) / 8).map((x, index) => (
                <g key={`tick${index}`}>
                  <line x1={px(x)} x2={px(x)} y1={GROUND} y2={GROUND + 6} stroke="#9ca3af" strokeWidth={1} />
                  <text x={px(x)} y={GROUND + 18} fontSize={10} textAnchor="middle" fill="#6b7280">
                    {formatNumber(x, 0)}
                  </text>
                </g>
              ))}
              <line x1={px(0)} x2={px(result.range)} y1={py(result.maxHeight)} y2={py(result.maxHeight)} stroke="#9ca3af" strokeWidth={1} strokeDasharray="5 4" />
              <text x={px(result.range / 2)} y={py(result.maxHeight) - 6} fontSize={11} textAnchor="middle" fill="#6b7280">
                أعلى ارتفاع {formatNumber(result.maxHeight)} م
              </text>
              <path d={path} fill="none" stroke="#17855c" strokeWidth={2} strokeDasharray="2 3" />
              <circle cx={px(state.x)} cy={py(state.y)} r={7} fill="#17855c" stroke="#fff" strokeWidth={2} />
              <line
                x1={px(state.x)}
                y1={py(state.y)}
                x2={px(state.x) + result.vx * arrowScale}
                y2={py(state.y) - state.vy * arrowScale}
                stroke="#d97706"
                strokeWidth={2.5}
                markerEnd="url(#vel-arrow)"
              />
              <defs>
                <marker id="vel-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L7,3 L0,6 Z" fill="#d97706" />
                </marker>
              </defs>
              <text x={px(state.x) + result.vx * arrowScale + 8} y={py(state.y) - state.vy * arrowScale - 6} fontSize={11} fill="#d97706" style={{ direction: "ltr" }}>
                v = {formatNumber(state.v)} م/ث
              </text>
            </svg>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <Badge variant="secondary" className="justify-center">المدى الأفقي: {formatNumber(result.range)} م</Badge>
            <Badge variant="secondary" className="justify-center">أعلى ارتفاع: {formatNumber(result.maxHeight)} م</Badge>
            <Badge variant="secondary" className="justify-center">زمن الطيران: {formatNumber(result.flightTime)} ث</Badge>
          </div>

          <div className="space-y-3 rounded-xl border border-border p-4">
            <p className="text-sm font-medium">الطاقة لحظة بلحظة (المجموع محفوظ = {formatNumber(result.totalEnergy, 1)} جول)</p>
            {[
              { labelAr: "الطاقة الحركية (حركة)", pct: kePct, value: state.ke, bar: "bg-primary" },
              { labelAr: "الطاقة الوضعية (ارتفاع)", pct: pePct, value: state.pe, bar: "bg-amber-500" },
            ].map((row) => (
              <div key={row.labelAr} className="space-y-1">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{row.labelAr}</span>
                  <span dir="ltr" className="font-mono">{formatNumber(row.value, 1)} J</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                  <div className={`h-full rounded-full ${row.bar}`} style={{ width: `${Math.min(100, Math.max(0, row.pct))}%` }} />
                </div>
              </div>
            ))}
            <p className="text-xs text-muted-foreground">
              الزمن الحالي t = {formatNumber(state.t)} ث — لاحظ تحول الطاقة الحركية إلى وضعية أثناء الصعود والعكس أثناء النزول.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
