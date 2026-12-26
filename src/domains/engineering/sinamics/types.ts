/**
 * SINAMICS VFD MasterClass domain types (Wave S3-BRAVE) — schema of
 * `content/engineering/sinamics/course.json` plus the deterministic lab
 * state/param contracts for the inverter, motor and PID engines.
 */

// ─────────────────────────── shared math helper ───────────────────────────

/** Rounds to `digits` places without float drift (deterministic output). */
export function round(value: number, digits = 1): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

// ─────────────────────────── course.json schema ───────────────────────────

export interface BilingualPair {
  ar: string;
  en: string;
}

export interface CourseTerm {
  /** English industrial term (kept LTR in the UI via <bdi>). */
  term: string;
  /** Arabic gloss by the instructor. */
  glossAr: string;
}

export interface CourseFormula {
  latex: string;
  captionAr: string;
  captionEn: string;
}

export interface CourseLesson {
  id: string;
  order: number;
  titleAr: string;
  titleEn: string;
  /** Planned minutes for the reading. */
  durationMin: number;
  /** Rich English technical content (industrial terminology). */
  contentEn: string;
  /** Rich Arabic teacher explanation (deep, human — docs/08 §2). */
  contentAr: string;
  keyTerms: readonly CourseTerm[];
  formulas: readonly CourseFormula[];
  fieldTipAr: string;
  fieldTipEn: string;
}

export interface CourseModule {
  id: string;
  order: number;
  titleAr: string;
  titleEn: string;
  summaryAr: string;
  summaryEn: string;
  /** Tab id of the paired lab, when the module ships one. */
  labTab?: "inverter" | "motor" | "pid";
  lessons: readonly CourseLesson[];
}

export interface CourseParameter {
  /** SINAMICS commissioning code, e.g. "P1080". */
  code: string;
  nameAr: string;
  nameEn: string;
  range: string;
  defaultValue: string;
  unit: string;
  descriptionAr: string;
  descriptionEn: string;
}

export interface CourseFault {
  code: string;
  nameAr: string;
  nameEn: string;
  causeAr: string;
  causeEn: string;
  remedyAr: string;
  remedyEn: string;
}

export interface CourseQuizItem {
  id: number;
  questionAr: string;
  questionEn: string;
  optionsAr: readonly string[];
  optionsEn: readonly string[];
  correctIndex: number;
  explanationAr: string;
}

export interface SinamicsCourse {
  id: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  level: "intermediate";
  durationHours: number;
  /** Honest positioning chips (deterministic engines, no unbacked promises). */
  positioningAr: readonly string[];
  positioningEn: readonly string[];
  modules: readonly CourseModule[];
  parameters: readonly CourseParameter[];
  faults: readonly CourseFault[];
  quiz: readonly CourseQuizItem[];
}

// ─────────────────────────── inverter lab ───────────────────────────

export interface InverterScopeParams {
  /** DC-link capacitor size factor [%] (1..100). */
  capacitancePct: number;
  /** Inverter output frequency [Hz] (1..100). */
  frequencyHz: number;
  /** Inverter output voltage [V] (0..400). */
  voltageV: number;
  /** PWM carrier frequency [Hz] (100..1000 scaled for on-screen pulses). */
  carrierHz: number;
}

/** One sampled oscilloscope frame (all arrays same length). */
export interface InverterScopeFrame {
  /** t axis in scope steps. */
  time: readonly number[];
  /** Three grid phase voltages (pu). */
  grid: readonly (readonly number[])[];
  /** Rectified DC-link voltage (pu). */
  dc: readonly number[];
  /** PWM output level: −1 | 0 | +1. */
  pwm: readonly number[];
  /** Ghost reference sine (pu). */
  refSine: readonly number[];
}

// ─────────────────────────── motor lab ───────────────────────────

export type MotorControlMode = "VF" | "SLVC";

export interface MotorParams {
  setpointHz: number;
  /** Mechanical load [0..120]% of rated torque. */
  loadPct: number;
  controlMode: MotorControlMode;
  /** Ramp-up time p1120 [s]. */
  rampUpS: number;
  /** Ramp-down time p1121 [s]. */
  rampDownS: number;
  /** Voltage boost p1310 [%] (V/f only). */
  boostPct: number;
  /** Slip compensation p1333 [%] (V/f only). */
  slipCompPct: number;
  /** Current limit p0640 [A]. */
  currentLimitA: number;
  minFreqHz: number;
  maxFreqHz: number;
}

export interface MotorState {
  running: boolean;
  frequencyHz: number;
  voltageV: number;
  rpm: number;
  currentA: number;
  temperatureC: number;
  torqueNm: number;
  powerKw: number;
  cosPhi: number;
  /** Simulation clock [s] — driven by the caller's dt, never wall-clock. */
  elapsedS: number;
}

/** One telemetry sample for the trend chart. */
export interface MotorSample {
  timeS: number;
  rpm: number;
  currentA: number;
  torqueNm: number;
}

// ─────────────────────────── PID lab ───────────────────────────

export interface PidParams {
  /** Speed setpoint [rpm] (0..2000). */
  setpointRpm: number;
  /** Proportional gain p1460. */
  kp: number;
  /** Integral time p1462 [ms]. */
  tnMs: number;
  /** Sudden mechanical load disturbance [N·m] (0 or ~400). */
  loadNm: number;
  /** Motor + driven inertia [kg·m²] (teaching value). */
  inertiaKgM2: number;
  /** Viscous friction coefficient [N·m·s/rad-equivalent]. */
  frictionCoeff: number;
  /** Torque ceiling (drive limit) [N·m]. */
  maxTorqueNm: number;
}

export interface PidState {
  actualRpm: number;
  /** Integral of the error in torque units (already divided by Tn). */
  integral: number;
  lastErrorRpm: number;
  elapsedS: number;
  lastTorqueNm: number;
}

export interface PidSample {
  timeS: number;
  actualRpm: number;
  setpointRpm: number;
  torqueNm: number;
}
