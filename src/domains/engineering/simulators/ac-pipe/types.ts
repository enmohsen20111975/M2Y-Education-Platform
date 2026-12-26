/**
 * AC/RLC phasor + pipe-network simulator contract (S3-OPERA MEGA-F). Two
 * pure deterministic engines — complex AC circuit math and Darcy-Weisbach /
 * Swamee-Jain hydraulics — returning bilingual series, markers and summary
 * items ready for ECharts. Zero eval(), zero network, zero AI.
 */

export interface LabParamSpec {
  id: string;
  labelAr: string;
  labelEn: string;
  unitAr: string;
  unitEn: string;
  min: number;
  max: number;
  step: number;
  default: number;
}

export interface LabSeries {
  key: string;
  nameAr: string;
  nameEn: string;
  yAxisIndex: 0 | 1;
  points: { x: number; y: number }[];
}

export interface LabSummaryItem {
  key: string;
  labelAr: string;
  labelEn: string;
  value: string;
}

export type LabParams = Readonly<Record<string, number>>;

export interface LabEngineResult {
  series: LabSeries[];
  summary: LabSummaryItem[];
}

/** ---------- AC/RLC ---------- */

export interface AcRlcInput {
  /** 1 = series, 2 = parallel. */
  mode: 1 | 2;
  rOhm: number;
  lHenry: number;
  cMicro: number;
  freqHz: number;
  vrms: number;
  targetPf: number;
}

export interface AcPfCorrection {
  pfBefore: number;
  pfAfter: number;
  phi1Deg: number;
  phi2Deg: number;
  /** Required capacitor-bank reactive power (kVAR). */
  qKvar: number;
  /** Required three-phase-per-phase bank capacitance (µF). */
  cMicro: number;
}

export interface AcRlcResult extends LabEngineResult {
  mode: 1 | 2;
  rOhm: number;
  freqHz: number;
  xlOhm: number;
  xcOhm: number;
  zOhm: number;
  phiDeg: number;
  irmsA: number;
  pW: number;
  qVar: number;
  sVa: number;
  pf: number;
  f0Hz: number;
  qFactor: number;
  bandwidthHz: number;
  correction: AcPfCorrection | null;
  /** Voltage phasor at 0° and current phasor at −φ (A, V-units on x/y). */
  phasorVoltage: { x: number; y: number };
  phasorCurrent: { x: number; y: number };
}

/** ---------- Pipe network ---------- */

export interface PipeSegmentInput {
  lengthM: number;
  diameterMm: number;
  minorK: number;
}

export interface PipeInput {
  /** 1 = series, 2 = parallel (2 branches). */
  mode: 1 | 2;
  qTotalLps: number;
  roughnessMm: number;
  inletHeadM: number;
  seg1: PipeSegmentInput;
  seg2: PipeSegmentInput;
  seg3Enabled: boolean;
  seg3: PipeSegmentInput;
}

export type FlowRegime = "laminar" | "transitional" | "turbulent";

export interface PipeSegmentResult {
  lengthM: number;
  flowQ: number;
  velocity: number;
  reynolds: number;
  regime: FlowRegime;
  friction: number;
  frictionHeadLoss: number;
  minorHeadLoss: number;
  headLoss: number;
  velocityHead: number;
}

export interface PipeProfilePoint {
  x: number;
  egl: number;
  hgl: number;
}

export interface PipeResult extends LabEngineResult {
  mode: 1 | 2;
  segments: PipeSegmentResult[];
  /** Parallel mode: balanced branch flows (m³/s). */
  qBranch1: number | null;
  qBranch2: number | null;
  totalHeadLoss: number;
  profiles: { branchAr: string; branchEn: string; points: PipeProfilePoint[] }[];
}

/** Water at 20 °C — the honest, documented reference fluid. */
export const WATER_NU = 1.004e-6; // m²/s
export const WATER_RHO = 998; // kg/m³
export const G = 9.81; // m/s²
