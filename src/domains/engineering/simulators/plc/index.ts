export {
  createPlcMemory,
  evaluateRung,
  readBit,
  scanCycle,
} from "./plc-engine";
export { PLC_PRESETS, findPreset, presetWatchSignals } from "./plc-presets";
export {
  createWaveformRecorder,
  captureSample,
  resetWaveform,
  type WaveformRecorder,
  type WaveformSample,
} from "./plc-waveform";
export {
  INPUT_LIMIT,
  isValidAddress,
  MEMORY_LIMIT,
  normalizeAddress,
  OUTPUT_LIMIT,
  type BranchElement,
  type CoilElement,
  type ContactElement,
  type CounterElement,
  type CounterState,
  type IoLegendEntry,
  type LadderElement,
  type LadderProgram,
  type LadderRung,
  type PlcMemory,
  type PlcPreset,
  type TimerElement,
  type TimerState,
} from "./types";
