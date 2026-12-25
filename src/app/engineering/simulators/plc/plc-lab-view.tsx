"use client";

import * as React from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  PLC_PRESETS,
  captureSample,
  createPlcMemory,
  createWaveformRecorder,
  findPreset,
  presetWatchSignals,
  scanCycle,
  type PlcMemory,
  type PlcPreset,
  type WaveformRecorder,
} from "@/domains/engineering/simulators/plc";
import { IoPanel } from "./io-panel";
import { LadderCanvas } from "./ladder-canvas";
import { Oscilloscope } from "./oscilloscope";

/**
 * PLC & Ladder Logic lab orchestrator (Wave SIM-PLC-ARMY): preset loader, run/
 * pause/step controls, live scan loop (50ms simulated scan period), I/O panel
 * and waveform oscilloscope fed by the pure PLC engine. The engine is pure TS —
 * everything renders browser-native with zero external engines.
 */

const SCAN_PERIOD_MS = 50;
const TICK_MS = 100;
const SCANS_PER_TICK = 5;
const WAVEFORM_CAPACITY = 240;

/** Default healthy positions per preset (E-stop unpressed, guard closed…). */
const DEFAULT_INPUTS: Record<string, Record<string, boolean>> = {
  "estop-interlock": { "I0.6": false, "I0.7": true },
};

interface LabSnapshot {
  memory: PlcMemory | null;
  recorder: WaveformRecorder | null;
  outputs: Record<string, boolean>;
  scans: number;
}

function PlcLabContent({ preset }: { preset: PlcPreset }) {
  const [running, setRunning] = React.useState(true);
  const [inputs, setInputs] = React.useState<Record<string, boolean>>(DEFAULT_INPUTS[preset.id] ?? {});
  const [snapshot, setSnapshot] = React.useState<LabSnapshot>({
    memory: null,
    recorder: null,
    outputs: {},
    scans: 0,
  });

  const memoryRef = React.useRef<PlcMemory | null>(null);
  const recorderRef = React.useRef<WaveformRecorder | null>(null);
  const scanRef = React.useRef(0);
  const inputsRef = React.useRef(inputs);

  React.useEffect(() => {
    inputsRef.current = inputs;
  }, [inputs]);

  const runScans = React.useCallback(() => {
    let memory = memoryRef.current;
    let recorder = recorderRef.current;
    if (!memory) {
      memory = createPlcMemory();
      memoryRef.current = memory;
    }
    if (!recorder) {
      recorder = createWaveformRecorder(presetWatchSignals(preset), WAVEFORM_CAPACITY);
      recorderRef.current = recorder;
    }
    let lastOutputs: Record<string, boolean> = {};
    for (let index = 0; index < SCANS_PER_TICK; index += 1) {
      scanRef.current += 1;
      lastOutputs = { ...scanCycle(preset.program, memory, inputsRef.current, SCAN_PERIOD_MS) };
      captureSample(recorder, memory, scanRef.current, SCAN_PERIOD_MS);
    }
    setSnapshot({ memory, recorder, outputs: lastOutputs, scans: scanRef.current });
  }, [preset]);

  React.useEffect(() => {
    if (!running) return;
    const interval = setInterval(runScans, TICK_MS);
    return () => clearInterval(interval);
  }, [running, runScans]);

  const handleToggleInput = React.useCallback((address: string) => {
    setInputs((current) => ({ ...current, [address]: !current[address] }));
  }, []);

  const labels = React.useMemo(() => {
    const map: Record<string, string> = {};
    for (const entry of preset.inputs) map[entry.address] = entry.labelAr;
    for (const entry of preset.outputs) map[entry.address] = entry.labelAr;
    return map;
  }, [preset]);

  return (
    <CardContent className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" size="sm" onClick={() => setRunning((v) => !v)}>
          {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
          {running ? "إيقاف مؤقت" : "تشغيل"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={runScans}>
          <SkipForward className="h-4 w-4" aria-hidden="true" />
          مسحة واحدة
        </Button>
        <Badge variant="secondary" dir="ltr" className="font-mono">
          المسحات: {snapshot.scans}
        </Badge>
        <Badge variant={running ? "default" : "outline"}>{running ? "RUN" : "STOP"}</Badge>
        <Badge variant="secondary" dir="ltr" className="font-mono">
          Scan = {SCAN_PERIOD_MS}ms × {SCANS_PER_TICK}/{TICK_MS}ms
        </Badge>
      </div>

      <p className="text-xs leading-6 text-muted-foreground">{preset.descriptionAr}</p>

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <LadderCanvas memory={snapshot.memory} rungs={preset.program.rungs} version={snapshot.scans} />
          <Oscilloscope recorder={snapshot.recorder} labels={labels} />
        </div>
        <IoPanel
          preset={preset}
          inputs={inputs}
          outputs={snapshot.outputs}
          memory={snapshot.memory}
          onToggleInput={handleToggleInput}
        />
      </div>
    </CardContent>
  );
}

export function PlcLabView() {
  const [presetId, setPresetId] = React.useState<string>(PLC_PRESETS[0].id);
  const [resetKey, setResetKey] = React.useState(0);
  const preset = React.useMemo(() => findPreset(presetId), [presetId]);

  return (
    <Card className="space-y-0">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <CardTitle className="text-lg">مختبر PLC والسلم المنطقي — دورة مسح حية</CardTitle>
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-64 space-y-1">
              <Label className="sr-only" htmlFor="plc-preset">البرنامج الجاهز</Label>
              <Select value={presetId} onValueChange={setPresetId}>
                <SelectTrigger id="plc-preset" aria-label="اختيار البرنامج الجاهز">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLC_PRESETS.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.nameAr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="button" size="sm" variant="ghost" onClick={() => setResetKey((key) => key + 1)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              تصفير كامل
            </Button>
          </div>
        </div>
      </CardHeader>
      <PlcLabContent key={`${presetId}-${resetKey}`} preset={preset} />
    </Card>
  );
}
