/**
 * Industrial motor catalog (Wave SIM-PLC-ARMY) — extracted & normalized from
 * the staged reference `staging-sources/sim-plc-ref/catalogs/motors.ts`
 * (all 15 real units, one spec per line) + lookup/selection helpers.
 */

export interface MotorSpec {
  id: string;
  brand: string;
  model: string;
  category: string;
  phaseType: string;
  ratedPowerKw: number | null;
  outputHp: number | null;
  ratedVoltageV: number | null;
  ratedCurrentA: number | null;
  ratedFrequencyHz: number | null;
  ratedSpeedRpm: number | null;
  synchronousSpeedRpm: number | null;
  torqueNm: number | null;
  efficiencyPercent: number | null;
  powerFactor: number | null;
  startingCurrentX: number | null;
  startingTorqueX: number | null;
  slipPercent: number | null;
  dutyType: string;
  insulationClass: string;
  enclosureType: string;
  frameSize: string;
  ip: string;
  weightKg: number | null;
  contactorModel: string;
  overloadRelayModel: string;
}

/** Real normalized motor specs (source: staged sim-plc reference). */
export const MOTORS_CATALOG: readonly MotorSpec[] = [
    { id: "ACM001", brand: "Schneider Electric", model: "SC-90-0.75kW-8P", category: "AC_Induction", phaseType: "Three-phase", ratedPowerKw: 0.75, outputHp: 1.01, ratedVoltageV: 380, ratedCurrentA: 1.59, ratedFrequencyHz: 50, ratedSpeedRpm: 728, synchronousSpeedRpm: 750, torqueNm: 9.84, efficiencyPercent: 90.8, powerFactor: 0.79, startingCurrentX: 7.27, startingTorqueX: 1.99, slipPercent: 2.93, dutyType: "S3", insulationClass: "B", enclosureType: "IP23 (ODP)", frameSize: "90", ip: "IP54", weightKg: 157.4, contactorModel: "LC1D", overloadRelayModel: "LRD" },
    { id: "ACM002", brand: "Baldor", model: "BA-100L-0.55kW-4P", category: "AC_Induction", phaseType: "Single-phase", ratedPowerKw: 0.55, outputHp: 0.74, ratedVoltageV: 240, ratedCurrentA: 3.83, ratedFrequencyHz: 50, ratedSpeedRpm: 1457, synchronousSpeedRpm: 1500, torqueNm: 3.61, efficiencyPercent: 75.7, powerFactor: 0.79, startingCurrentX: 5.55, startingTorqueX: 2.3, slipPercent: 2.87, dutyType: "S3", insulationClass: "B", enclosureType: "IP23 (ODP)", frameSize: "100L", ip: "IP66", weightKg: 108.5, contactorModel: "AEM", overloadRelayModel: "EUM" },
    { id: "ACM003", brand: "TECO", model: "TE-160M-55kW-4P", category: "AC_Induction", phaseType: "Single-phase", ratedPowerKw: 55, outputHp: 73.75, ratedVoltageV: 240, ratedCurrentA: 425.26, ratedFrequencyHz: 50, ratedSpeedRpm: 1470, synchronousSpeedRpm: 1500, torqueNm: 357.31, efficiencyPercent: 75.9, powerFactor: 0.71, startingCurrentX: 5.51, startingTorqueX: 2.41, slipPercent: 2.0, dutyType: "S2", insulationClass: "F", enclosureType: "IP23 (ODP)", frameSize: "160M", ip: "IP55", weightKg: 274.3, contactorModel: "CN", overloadRelayModel: "TR" },
    { id: "ACM004", brand: "ABB", model: "M2BAX 71MA 4", category: "AC_Induction", phaseType: "Three-phase", ratedPowerKw: 0.37, outputHp: 0.5, ratedVoltageV: 380, ratedCurrentA: 0.96, ratedFrequencyHz: 50, ratedSpeedRpm: 1370, synchronousSpeedRpm: 1500, torqueNm: 2.58, efficiencyPercent: 72.1, powerFactor: 0.76, startingCurrentX: 5.1, startingTorqueX: 2.6, slipPercent: 8.67, dutyType: "S1", insulationClass: "F", enclosureType: "TEFC", frameSize: "71M", ip: "IP55", weightKg: 7.5, contactorModel: "AF09", overloadRelayModel: "TA25DU" },
    { id: "ACM005", brand: "Siemens", model: "SI-90-11kW-2P", category: "AC_Induction", phaseType: "Three-phase", ratedPowerKw: 11, outputHp: 14.75, ratedVoltageV: 415, ratedCurrentA: 19.58, ratedFrequencyHz: 50, ratedSpeedRpm: 2902, synchronousSpeedRpm: 3000, torqueNm: 36.2, efficiencyPercent: 90.9, powerFactor: 0.86, startingCurrentX: 6.45, startingTorqueX: 2.21, slipPercent: 3.27, dutyType: "S1", insulationClass: "H", enclosureType: "TEFC", frameSize: "90", ip: "IP56", weightKg: 331.2, contactorModel: "3RT10", overloadRelayModel: "3RU21" },
    { id: "ACM006", brand: "TECO", model: "TE-180M-18.5kW-8P", category: "AC_Induction", phaseType: "Three-phase", ratedPowerKw: 18.5, outputHp: 24.81, ratedVoltageV: 380, ratedCurrentA: 36.31, ratedFrequencyHz: 50, ratedSpeedRpm: 737, synchronousSpeedRpm: 750, torqueNm: 239.72, efficiencyPercent: 94.4, powerFactor: 0.82, startingCurrentX: 5.89, startingTorqueX: 2.35, slipPercent: 1.73, dutyType: "S3", insulationClass: "B", enclosureType: "TEFC", frameSize: "180M", ip: "IP65", weightKg: 30.0, contactorModel: "CN", overloadRelayModel: "TR" },
    { id: "ACM007", brand: "WEG", model: "WE-132S-30kW-8P", category: "AC_Induction", phaseType: "Three-phase", ratedPowerKw: 30, outputHp: 40.23, ratedVoltageV: 415, ratedCurrentA: 52.35, ratedFrequencyHz: 50, ratedSpeedRpm: 742, synchronousSpeedRpm: 750, torqueNm: 386.12, efficiencyPercent: 93.8, powerFactor: 0.85, startingCurrentX: 7.05, startingTorqueX: 2.58, slipPercent: 1.07, dutyType: "S2", insulationClass: "H", enclosureType: "TEFC", frameSize: "132S", ip: "IP55", weightKg: 250.2, contactorModel: "CWM", overloadRelayModel: "RW" },
    { id: "ACM008", brand: "Siemens", model: "SI-200L-0.37kW-4P", category: "AC_Induction", phaseType: "Single-phase", ratedPowerKw: 0.37, outputHp: 0.5, ratedVoltageV: 230, ratedCurrentA: 2.52, ratedFrequencyHz: 50, ratedSpeedRpm: 1456, synchronousSpeedRpm: 1500, torqueNm: 2.43, efficiencyPercent: 77.7, powerFactor: 0.82, startingCurrentX: 5.7, startingTorqueX: 1.93, slipPercent: 2.93, dutyType: "S3", insulationClass: "B", enclosureType: "Explosion Proof", frameSize: "200L", ip: "IP66", weightKg: 135.5, contactorModel: "3RT10", overloadRelayModel: "3RU21" },
    { id: "ACM009", brand: "TECO", model: "TE-112M-55kW-2P", category: "AC_Induction", phaseType: "Three-phase", ratedPowerKw: 55, outputHp: 73.75, ratedVoltageV: 415, ratedCurrentA: 103.7, ratedFrequencyHz: 50, ratedSpeedRpm: 2932, synchronousSpeedRpm: 3000, torqueNm: 179.14, efficiencyPercent: 88.9, powerFactor: 0.83, startingCurrentX: 6.2, startingTorqueX: 2.16, slipPercent: 2.27, dutyType: "S1", insulationClass: "B", enclosureType: "IP23 (ODP)", frameSize: "112M", ip: "IP66", weightKg: 32.9, contactorModel: "CN", overloadRelayModel: "TR" },
    { id: "ACM010", brand: "Siemens", model: "SI-132S-15kW-4P", category: "AC_Induction", phaseType: "Single-phase", ratedPowerKw: 15, outputHp: 20.11, ratedVoltageV: 240, ratedCurrentA: 101.35, ratedFrequencyHz: 50, ratedSpeedRpm: 1462, synchronousSpeedRpm: 1500, torqueNm: 97.98, efficiencyPercent: 88.1, powerFactor: 0.7, startingCurrentX: 6.54, startingTorqueX: 1.93, slipPercent: 2.53, dutyType: "S1", insulationClass: "F", enclosureType: "TEFC", frameSize: "132S", ip: "IP65", weightKg: 334.9, contactorModel: "3RT10", overloadRelayModel: "3RU21" },
    { id: "ACM011", brand: "WEG", model: "WE-80-1.1kW-6P", category: "AC_Induction", phaseType: "Three-phase", ratedPowerKw: 1.1, outputHp: 1.48, ratedVoltageV: 380, ratedCurrentA: 2.33, ratedFrequencyHz: 50, ratedSpeedRpm: 989, synchronousSpeedRpm: 1000, torqueNm: 10.62, efficiencyPercent: 87.6, powerFactor: 0.82, startingCurrentX: 7.07, startingTorqueX: 1.95, slipPercent: 1.1, dutyType: "S1", insulationClass: "F", enclosureType: "Explosion Proof", frameSize: "80", ip: "IP66", weightKg: 79.8, contactorModel: "CWM", overloadRelayModel: "RW" },
    { id: "ACM012", brand: "Siemens", model: "SI-112M-0.75kW-6P", category: "AC_Induction", phaseType: "Three-phase", ratedPowerKw: 0.75, outputHp: 1.01, ratedVoltageV: 380, ratedCurrentA: 1.44, ratedFrequencyHz: 50, ratedSpeedRpm: 960, synchronousSpeedRpm: 1000, torqueNm: 7.46, efficiencyPercent: 90.2, powerFactor: 0.88, startingCurrentX: 7.27, startingTorqueX: 2.12, slipPercent: 4, dutyType: "S3", insulationClass: "F", enclosureType: "TEFC", frameSize: "112M", ip: "IP66", weightKg: 191.1, contactorModel: "3RT10", overloadRelayModel: "3RU21" },
    { id: "DCM001", brand: "Generic", model: "DCM-24V-100W", category: "DC_Motor", phaseType: "N/A", ratedPowerKw: 0.1, outputHp: 0.134, ratedVoltageV: 24, ratedCurrentA: 5.2, ratedFrequencyHz: 0, ratedSpeedRpm: 3000, synchronousSpeedRpm: 3000, torqueNm: 0.318, efficiencyPercent: 80, powerFactor: 1, startingCurrentX: 4, startingTorqueX: 2.5, slipPercent: 0, dutyType: "S1", insulationClass: "B", enclosureType: "TENV", frameSize: "NEMA 34", ip: "IP40", weightKg: 2.5, contactorModel: "N/A", overloadRelayModel: "N/A" },
    { id: "SVM001", brand: "Generic", model: "SVM-48V-400W", category: "Servo_Motor", phaseType: "Three-phase", ratedPowerKw: 0.4, outputHp: 0.536, ratedVoltageV: 48, ratedCurrentA: 10.5, ratedFrequencyHz: 200, ratedSpeedRpm: 3000, synchronousSpeedRpm: 3000, torqueNm: 1.27, efficiencyPercent: 90, powerFactor: 0.95, startingCurrentX: 3, startingTorqueX: 3, slipPercent: 0, dutyType: "S1", insulationClass: "F", enclosureType: "TEFC", frameSize: "80mm", ip: "IP65", weightKg: 3.2, contactorModel: "N/A", overloadRelayModel: "N/A" },
    { id: "STM001", brand: "Generic", model: "STM-NEMA23-2.8A", category: "Stepper_Motor", phaseType: "Two-phase", ratedPowerKw: 0.05, outputHp: 0.067, ratedVoltageV: 3.6, ratedCurrentA: 2.8, ratedFrequencyHz: 0, ratedSpeedRpm: 500, synchronousSpeedRpm: 0, torqueNm: 1.26, efficiencyPercent: 70, powerFactor: 1, startingCurrentX: 1, startingTorqueX: 1, slipPercent: 0, dutyType: "S1", insulationClass: "B", enclosureType: "ODP", frameSize: "NEMA 23", ip: "IP40", weightKg: 1.1, contactorModel: "N/A", overloadRelayModel: "N/A" },
];

export interface MotorFilter {
  query?: string;
  categories?: readonly string[];
  brands?: readonly string[];
  maxRatedPowerKw?: number;
  minEfficiencyPercent?: number;
}

function matchesMotorQuery(spec: MotorSpec, query: string): boolean {
  const haystack = `${spec.brand} ${spec.model} ${spec.category} ${spec.phaseType} ${spec.dutyType} ${spec.frameSize}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 0)
    .every((token) => haystack.includes(token));
}

/** Filters the motor catalog; every supplied criterion is AND-ed. */
export function filterMotors(filter: MotorFilter = {}): MotorSpec[] {
  return MOTORS_CATALOG.filter((spec) => {
    if (filter.categories && !filter.categories.includes(spec.category)) return false;
    if (filter.brands && !filter.brands.includes(spec.brand)) return false;
    if (filter.maxRatedPowerKw !== undefined && (spec.ratedPowerKw ?? Infinity) > filter.maxRatedPowerKw) return false;
    if (filter.minEfficiencyPercent !== undefined && (spec.efficiencyPercent ?? 0) < filter.minEfficiencyPercent) return false;
    if (filter.query && !matchesMotorQuery(spec, filter.query)) return false;
    return true;
  });
}

/** Finds one motor by exact id, or undefined. */
export function findMotorById(id: string): MotorSpec | undefined {
  return MOTORS_CATALOG.find((spec) => spec.id === id);
}

/**
 * Suggests motors able to drive a mechanical load of `loadKw`: rated power
 * ≥ load + 10% margin, sorted by efficiency then rated power.
 */
export function recommendMotorsForLoad(loadKw: number): MotorSpec[] {
  const target = loadKw * 1.1;
  return MOTORS_CATALOG.filter((spec) => (spec.ratedPowerKw ?? -1) >= target).sort(
    (a, b) => (b.efficiencyPercent ?? 0) - (a.efficiencyPercent ?? 0) || (a.ratedPowerKw ?? 0) - (b.ratedPowerKw ?? 0),
  );
}

/** Unique sorted facets for the filter UI. */
export function listMotorBrands(): string[] {
  return [...new Set(MOTORS_CATALOG.map((s) => s.brand))].sort();
}
export function listMotorCategories(): string[] {
  return [...new Set(MOTORS_CATALOG.map((s) => s.category))].sort();
}
