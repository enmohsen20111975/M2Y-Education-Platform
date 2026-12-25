/**
 * Rolling waveform history for the PLC lab oscilloscope (Wave SIM-PLC-ARMY).
 * Captures watched bits once per scan into a fixed-capacity buffer — the UI
 * renders lanes straight from `samples`. Pure TypeScript, zero dependencies.
 */
import type { PlcMemory } from "./types";

export interface WaveformSample {
  /** Scan index (monotonic). */
  scan: number;
  /** Cumulative simulated time in ms (scanIndex × dt). */
  tMs: number;
  /** Watched signal → boolean at this scan. */
  bits: Record<string, boolean>;
}

export interface WaveformRecorder {
  readonly signals: readonly string[];
  readonly capacity: number;
  readonly samples: WaveformSample[];
  lastScan: number;
  totalMs: number;
}

export function createWaveformRecorder(
  signals: readonly string[],
  capacity = 240,
): WaveformRecorder {
  return {
    signals: [...signals],
    capacity: Math.max(1, Math.floor(capacity)),
    samples: [],
    lastScan: 0,
    totalMs: 0,
  };
}

/** Captures one sample of the watched signals at the current scan. */
export function captureSample(
  recorder: WaveformRecorder,
  memory: PlcMemory,
  scan: number,
  dtMs: number,
): WaveformSample {
  const bits: Record<string, boolean> = {};
  for (const signal of recorder.signals) {
    bits[signal] = readWatchedBit(memory, signal);
  }
  const sample: WaveformSample = { scan, tMs: recorder.totalMs, bits };
  recorder.samples.push(sample);
  if (recorder.samples.length > recorder.capacity) {
    recorder.samples.shift();
  }
  recorder.lastScan = scan;
  recorder.totalMs += dtMs;
  return sample;
}

function readWatchedBit(memory: PlcMemory, signal: string): boolean {
  const head = signal.charAt(0);
  if (head === "I") return memory.inputs[signal] === true;
  if (head === "Q") return memory.outputs[signal] === true;
  if (head === "M") return memory.memory[signal] === true;
  if (head === "T") return memory.timers[signal]?.done === true;
  if (head === "C") return memory.counters[signal]?.done === true;
  return false;
}

/** Clears history (used on preset load / reset). */
export function resetWaveform(recorder: WaveformRecorder): void {
  recorder.samples.length = 0;
  recorder.lastScan = 0;
  recorder.totalMs = 0;
}
