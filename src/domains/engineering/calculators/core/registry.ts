import { runCalculator } from "./runner";
import type {
  CalculatorDefinition,
  CalculatorRunOutcome,
  Discipline,
} from "./types";
import { threePhasePower } from "../electrical/three-phase-power";
import { voltageDrop } from "../electrical/voltage-drop";
import { transformerSizing } from "../electrical/transformer-sizing";
import { powerFactorCorrection } from "../electrical/power-factor-correction";
import { cableFaultCurrent } from "../electrical/cable-fault-current";
import { shaftTorquePower } from "../mechanical/shaft-torque-power";
import { pumpPower } from "../mechanical/pump-power";
import { beltPulleyDrive } from "../mechanical/belt-pulley-drive";
import { gearTrain } from "../mechanical/gear-train";
import { bearingL10Life } from "../mechanical/bearing-l10-life";
import { pipeHeadLoss } from "../hydraulic/pipe-head-loss";
import { hydraulicCylinder } from "../hydraulic/hydraulic-cylinder";
import { orificeFlow } from "../hydraulic/orifice-flow";
import { pumpNpsha } from "../hydraulic/pump-npsha";
import { rcBeamBending } from "../civil/rc-beam-bending";
import { concreteMixVolume } from "../civil/concrete-mix-volume";
import { coolingLoad } from "../hvac/cooling-load";
import { ductSizing } from "../hvac/duct-sizing";
import { oeeCalculator } from "../reliability/oee-calculator";
import { mtbfReliability } from "../reliability/mtbf-reliability";

/**
 * Single canonical calculator registry (Constitution §4 & §8 — one source of
 * truth for every engineering calculator). The registry enforces slug
 * uniqueness at module load so a duplicate definition fails fast, and every
 * consumer (API routes, future UI) reads calculators ONLY from here.
 */

const CALCULATOR_LIST: readonly CalculatorDefinition[] = [
  threePhasePower,
  voltageDrop,
  transformerSizing,
  powerFactorCorrection,
  cableFaultCurrent,
  shaftTorquePower,
  pumpPower,
  beltPulleyDrive,
  gearTrain,
  bearingL10Life,
  pipeHeadLoss,
  hydraulicCylinder,
  orificeFlow,
  pumpNpsha,
  rcBeamBending,
  concreteMixVolume,
  coolingLoad,
  ductSizing,
  oeeCalculator,
  mtbfReliability,
];

const BY_SLUG = new Map<string, CalculatorDefinition>();
for (const definition of CALCULATOR_LIST) {
  const existing = BY_SLUG.get(definition.slug);
  if (existing) {
    throw new Error(
      `Duplicate calculator slug "${definition.slug}" in the canonical registry.`,
    );
  }
  BY_SLUG.set(definition.slug, definition);
}

export const CALCULATORS: readonly CalculatorDefinition[] = CALCULATOR_LIST;

export function getCalculatorBySlug(slug: string): CalculatorDefinition | undefined {
  return BY_SLUG.get(slug);
}

export function listCalculatorsByDiscipline(discipline: Discipline): CalculatorDefinition[] {
  return CALCULATOR_LIST.filter((definition) => definition.discipline === discipline);
}

export interface CalculatorSummary {
  slug: string;
  discipline: Discipline;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  inputCount: number;
  outputCount: number;
  referenceExampleCount: number;
}

export function listCalculatorSummaries(): CalculatorSummary[] {
  return CALCULATOR_LIST.map((definition) => ({
    slug: definition.slug,
    discipline: definition.discipline,
    nameAr: definition.nameAr,
    nameEn: definition.nameEn,
    descriptionAr: definition.descriptionAr,
    inputCount: definition.inputFields.length,
    outputCount: definition.outputFields.length,
    referenceExampleCount: definition.referenceExamples.length,
  }));
}

/**
 * Runs a calculator by slug. Returns `undefined` when the slug is unknown so
 * callers (API layer) can map it to a 404 without duplicating lookups.
 */
export function runCalculatorBySlug(
  slug: string,
  rawInputs: unknown,
): CalculatorRunOutcome | undefined {
  const definition = getCalculatorBySlug(slug);
  if (!definition) return undefined;
  return runCalculator(definition, rawInputs);
}
