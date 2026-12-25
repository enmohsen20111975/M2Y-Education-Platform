"use client";

import * as React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { PlcMemory, PlcPreset } from "@/domains/engineering/simulators/plc";

/**
 * Live I/O panel (Wave SIM-PLC-ARMY, ported from the staged PLCIOSystem
 * concept): clickable input toggle switches with LED styling, live output LED
 * indicators, memory-bit monitor and timer/counter readouts — Arabic labels
 * straight from the preset's I/O legend.
 */

const LED_ON = "bg-emerald-500 border-emerald-600 shadow-[0_0_10px_rgba(16,185,129,0.7)]";
const LED_OFF = "bg-muted border-border";

function Led({ on, label, mono }: { on: boolean; label: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2">
      <span className={`text-xs ${mono ? "font-mono" : ""}`}>{label}</span>
      <span className={`inline-block h-4 w-4 shrink-0 rounded-full border ${on ? LED_ON : LED_OFF}`} aria-hidden="true" />
      <span className="sr-only">{on ? "مضاء" : "مطفأ"}</span>
    </div>
  );
}

function Toggle({
  address,
  label,
  pressed,
  onToggle,
}: {
  address: string;
  label: string;
  pressed: boolean;
  onToggle: (address: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(address)}
      aria-pressed={pressed}
      className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-start text-xs transition-colors ${
        pressed
          ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
          : "border-border bg-muted/20 hover:bg-muted/40"
      }`}
    >
      <span className="flex flex-col">
        <span className="font-mono text-[10px] text-muted-foreground" dir="ltr">{address}</span>
        <span>{label}</span>
      </span>
      <span className={`inline-block h-4 w-4 shrink-0 rounded-full border ${pressed ? LED_ON : LED_OFF}`} aria-hidden="true" />
    </button>
  );
}

function formatTimer(accumulatedMs: number | undefined, done: boolean): string {
  if (accumulatedMs === undefined) return "—";
  return `${(accumulatedMs / 1000).toFixed(1)} ث — ${done ? "مكتمل" : "جارٍ"}`;
}

export function IoPanel({
  preset,
  inputs,
  outputs,
  memory,
  onToggleInput,
}: {
  preset: PlcPreset;
  inputs: Record<string, boolean>;
  outputs: Record<string, boolean>;
  memory: PlcMemory | null;
  onToggleInput: (address: string) => void;
}) {
  const memoryBits = React.useMemo(() => {
    const bits: Array<{ address: string; on: boolean }> = [];
    for (let slot = 0; slot < 8; slot += 1) {
      const address = `M0.${slot}`;
      if (memory && memory.memory[address] === true) bits.push({ address, on: true });
    }
    return bits;
  }, [memory]);

  const timers = memory ? Object.entries(memory.timers) : [];
  const counters = memory ? Object.entries(memory.counters) : [];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">لوحة المداخل — مفاتيح ميدانية</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {preset.inputs.map((entry) => (
            <Toggle
              key={entry.address}
              address={entry.address}
              label={entry.labelAr}
              pressed={inputs[entry.address] === true}
              onToggle={onToggleInput}
            />
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">لوحة المخارج — لمبات حالة</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {preset.outputs.map((entry) => (
            <Led key={entry.address} on={outputs[entry.address] === true} label={`${entry.labelAr}`} />
          ))}
        </CardContent>
      </Card>

      {timers.length > 0 || counters.length > 0 ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">المؤقتات والعدّادات</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            {timers.map(([address, state]) => (
              <div key={address} className="flex items-center justify-between gap-2">
                <Badge variant={state.done ? "default" : "secondary"} dir="ltr" className="font-mono">
                  {address}
                </Badge>
                <span className="font-mono tabular-nums" dir="ltr">
                  {formatTimer(state.accumulatedMs, state.done)}
                </span>
              </div>
            ))}
            {counters.map(([address, state]) => (
              <div key={address} className="flex items-center justify-between gap-2">
                <Badge variant={state.done ? "default" : "secondary"} dir="ltr" className="font-mono">
                  {address}
                </Badge>
                <span className="font-mono tabular-nums" dir="ltr">
                  {state.accumulated} نبضة — {state.done ? "اكتمل" : "قيد العد"}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {memoryBits.length > 0 ? (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">بتات الذاكرة الداخلية</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {memoryBits.map((bit) => (
              <Led key={bit.address} on={bit.on} label={bit.address} mono />
            ))}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
