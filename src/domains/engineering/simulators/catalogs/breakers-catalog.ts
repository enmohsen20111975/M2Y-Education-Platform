/**
 * Industrial circuit-breaker catalog (Wave SIM-PLC-ARMY) — extracted &
 * normalized from the staged reference `staging-sources/sim-plc-ref/catalogs/
 * circuit_breakers.ts` (125 real units curated to 30 representative ones
 * covering every type, trip curve and brand). One spec per line + helpers.
 */

export type BreakerType = "MCB" | "MCCB" | "ACB" | "RCBO" | "MP";

export interface BreakerSpec {
  id: string;
  brand: string;
  model: string;
  series: string;
  type: BreakerType;
  poles: number | null;
  ratedCurrentA: number | null;
  ratedVoltageV: number | null;
  breakingCapacityKa: number | null;
  tripCurve: string;
  /** Fixed set value, or a [min, max] adjustable range for ACB/MCCB. */
  adjustableRangeA: number | [number, number] | null;
  protectionType: string;
  mountingType: string;
  standard: string;
  /** Magnetic trip range as multipliers of the rated current. */
  magneticTripX: [number, number] | null;
  instantTripTimeMs: number | null;
  powerLossW: number | null;
  ip: string;
  /** Residual (earth-leakage) trip current for RCBOs, otherwise null. */
  residualCurrentMa: number | null;
}

/** Real normalized breaker specs (source: staged sim-plc reference). */
export const BREAKERS_CATALOG: readonly BreakerSpec[] = [
    { id: "ACB002", brand: "ABB", model: "S200 ACB 1000A", series: "S200", type: "ACB", poles: 3, ratedCurrentA: 1000, ratedVoltageV: 415, breakingCapacityKa: 85, tripCurve: "Adjustable", adjustableRangeA: [600, 1000], protectionType: "Electronic", mountingType: "Withdrawable", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 40, powerLossW: 1178.0, ip: "IP54", residualCurrentMa: null },
    { id: "ACB012", brand: "Eaton", model: "FAZ ACB 1600A", series: "FAZ", type: "ACB", poles: 3, ratedCurrentA: 1600, ratedVoltageV: 415, breakingCapacityKa: 150, tripCurve: "Adjustable", adjustableRangeA: [960, 1600], protectionType: "Electronic", mountingType: "Withdrawable", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 30, powerLossW: 1144.32, ip: "IP54", residualCurrentMa: null },
    { id: "ACB008", brand: "Schneider Electric", model: "GV2ME ACB 2500A", series: "GV2ME", type: "ACB", poles: 3, ratedCurrentA: 2500, ratedVoltageV: 415, breakingCapacityKa: 50, tripCurve: "Adjustable", adjustableRangeA: [1500, 2500], protectionType: "Electronic", mountingType: "Withdrawable", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 50, powerLossW: 3781.25, ip: "IP40", residualCurrentMa: null },
    { id: "ACB003", brand: "Eaton", model: "FAZ ACB 3200A", series: "FAZ", type: "ACB", poles: 3, ratedCurrentA: 3200, ratedVoltageV: 415, breakingCapacityKa: 100, tripCurve: "Adjustable", adjustableRangeA: [1920, 3200], protectionType: "Electronic", mountingType: "Withdrawable", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 30, powerLossW: 4802.56, ip: "IP40", residualCurrentMa: null },
    { id: "ACB005", brand: "Siemens", model: "3VL ACB 4000A", series: "3VL", type: "ACB", poles: 3, ratedCurrentA: 4000, ratedVoltageV: 415, breakingCapacityKa: 50, tripCurve: "Adjustable", adjustableRangeA: [2400, 4000], protectionType: "Electronic", mountingType: "Withdrawable", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 50, powerLossW: 12992.0, ip: "IP40", residualCurrentMa: null },
    { id: "ACB006", brand: "Schneider Electric", model: "EasyPact EZC ACB 5000A", series: "EasyPact EZC", type: "ACB", poles: 3, ratedCurrentA: 5000, ratedVoltageV: 415, breakingCapacityKa: 85, tripCurve: "Adjustable", adjustableRangeA: [3000, 5000], protectionType: "Electronic", mountingType: "Withdrawable", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 50, powerLossW: 29300.0, ip: "IP54", residualCurrentMa: null },
    { id: "MCB013", brand: "WEG", model: "DWB C10", series: "DWB", type: "MCB", poles: 2, ratedCurrentA: 10, ratedVoltageV: 230, breakingCapacityKa: 6, tripCurve: "C", adjustableRangeA: null, protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60898-1", magneticTripX: [5, 10], instantTripTimeMs: 25, powerLossW: 0.74, ip: "IP20", residualCurrentMa: null },
    { id: "MCB036", brand: "Legrand", model: "DX3 C20", series: "DX3", type: "MCB", poles: 1, ratedCurrentA: 20, ratedVoltageV: 230, breakingCapacityKa: 6, tripCurve: "C", adjustableRangeA: null, protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-2", magneticTripX: [5, 10], instantTripTimeMs: 20, powerLossW: 3.24, ip: "IP40", residualCurrentMa: null },
    { id: "MCB014", brand: "Legrand", model: "DX3 K25", series: "DX3", type: "MCB", poles: 1, ratedCurrentA: 25, ratedVoltageV: 230, breakingCapacityKa: 10, tripCurve: "K", adjustableRangeA: null, protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-2", magneticTripX: [8, 12], instantTripTimeMs: 20, powerLossW: 2.75, ip: "IP40", residualCurrentMa: null },
    { id: "MCB017", brand: "Legrand", model: "DX3 D32", series: "DX3", type: "MCB", poles: 2, ratedCurrentA: 32, ratedVoltageV: 230, breakingCapacityKa: 6, tripCurve: "D", adjustableRangeA: null, protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-2", magneticTripX: [10, 20], instantTripTimeMs: 15, powerLossW: 6.96, ip: "IP54", residualCurrentMa: null },
    { id: "MCB001", brand: "WEG", model: "MDW Z50", series: "MDW", type: "MCB", poles: 4, ratedCurrentA: 50, ratedVoltageV: 415, breakingCapacityKa: 15, tripCurve: "Z", adjustableRangeA: null, protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60898-1", magneticTripX: [2, 3], instantTripTimeMs: 15, powerLossW: 12.75, ip: "IP40", residualCurrentMa: null },
    { id: "MCB002", brand: "Schneider Electric", model: "Compact NSX K80", series: "Compact NSX", type: "MCB", poles: 1, ratedCurrentA: 80, ratedVoltageV: 230, breakingCapacityKa: 10, tripCurve: "K", adjustableRangeA: null, protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60898-1", magneticTripX: [8, 12], instantTripTimeMs: 15, powerLossW: 53.76, ip: "IP20", residualCurrentMa: null },
    { id: "MCB043", brand: "ABB", model: "Emax 2 B80", series: "Emax 2", type: "MCB", poles: 1, ratedCurrentA: 80, ratedVoltageV: 230, breakingCapacityKa: 6, tripCurve: "B", adjustableRangeA: null, protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-2", magneticTripX: [3, 5], instantTripTimeMs: 30, powerLossW: 43.52, ip: "IP40", residualCurrentMa: null },
    { id: "MCB018", brand: "Siemens", model: "3VL B80", series: "3VL", type: "MCB", poles: 4, ratedCurrentA: 80, ratedVoltageV: 415, breakingCapacityKa: 15, tripCurve: "B", adjustableRangeA: null, protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-2", magneticTripX: [3, 5], instantTripTimeMs: 30, powerLossW: 28.8, ip: "IP40", residualCurrentMa: null },
    { id: "MCCB013", brand: "Eaton", model: "PL4 63A MCCB", series: "PL4", type: "MCCB", poles: 3, ratedCurrentA: 63, ratedVoltageV: 415, breakingCapacityKa: 25, tripCurve: "Adjustable", adjustableRangeA: [50, 63], protectionType: "Thermal-Magnetic", mountingType: "Panel", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 20, powerLossW: 6.91, ip: "IP54", residualCurrentMa: null },
    { id: "MCCB015", brand: "Legrand", model: "DX3 80A MCCB", series: "DX3", type: "MCCB", poles: 3, ratedCurrentA: 80, ratedVoltageV: 415, breakingCapacityKa: 70, tripCurve: "Adjustable", adjustableRangeA: [64, 80], protectionType: "Electronic", mountingType: "Fixed", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 40, powerLossW: 15.94, ip: "IP54", residualCurrentMa: null },
    { id: "MCCB017", brand: "Siemens", model: "3VL 80A MCCB", series: "3VL", type: "MCCB", poles: 4, ratedCurrentA: 80, ratedVoltageV: 415, breakingCapacityKa: 25, tripCurve: "Adjustable", adjustableRangeA: [64, 80], protectionType: "Electronic", mountingType: "Fixed", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 20, powerLossW: 11.97, ip: "IP54", residualCurrentMa: null },
    { id: "MCCB027", brand: "ABB", model: "Emax 2 100A MCCB", series: "Emax 2", type: "MCCB", poles: 3, ratedCurrentA: 100, ratedVoltageV: 415, breakingCapacityKa: 25, tripCurve: "Adjustable", adjustableRangeA: [80, 100], protectionType: "Thermal-Magnetic", mountingType: "Fixed", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 20, powerLossW: 18.6, ip: "IP40", residualCurrentMa: null },
    { id: "MCCB023", brand: "Schneider Electric", model: "Compact NSX 125A MCCB", series: "Compact NSX", type: "MCCB", poles: 4, ratedCurrentA: 125, ratedVoltageV: 415, breakingCapacityKa: 36, tripCurve: "Adjustable", adjustableRangeA: [100, 125], protectionType: "Electronic", mountingType: "Fixed", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 30, powerLossW: 30.47, ip: "IP54", residualCurrentMa: null },
    { id: "MCCB007", brand: "Eaton", model: "FAZ 200A MCCB", series: "FAZ", type: "MCCB", poles: 4, ratedCurrentA: 200, ratedVoltageV: 415, breakingCapacityKa: 50, tripCurve: "Adjustable", adjustableRangeA: [160, 200], protectionType: "Electronic", mountingType: "Fixed", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 20, powerLossW: 81.2, ip: "IP40", residualCurrentMa: null },
    { id: "MCCB026", brand: "Legrand", model: "DPX3 200A MCCB", series: "DPX3", type: "MCCB", poles: 3, ratedCurrentA: 200, ratedVoltageV: 415, breakingCapacityKa: 36, tripCurve: "Adjustable", adjustableRangeA: [160, 200], protectionType: "Thermal-Magnetic", mountingType: "Fixed", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 30, powerLossW: 57.6, ip: "IP40", residualCurrentMa: null },
    { id: "MCCB035", brand: "Schneider Electric", model: "Compact NSX 320A MCCB", series: "Compact NSX", type: "MCCB", poles: 4, ratedCurrentA: 320, ratedVoltageV: 415, breakingCapacityKa: 25, tripCurve: "Adjustable", adjustableRangeA: [256, 320], protectionType: "Electronic", mountingType: "Panel", standard: "IEC 60947-2", magneticTripX: [6, 12], instantTripTimeMs: 30, powerLossW: 276.48, ip: "IP40", residualCurrentMa: null },
    { id: "MPB001", brand: "Schneider Electric", model: "GV2ME MPB 12.5A", series: "GV2ME", type: "MP", poles: 3, ratedCurrentA: 12.5, ratedVoltageV: 415, breakingCapacityKa: 10, tripCurve: "Motor Protector", adjustableRangeA: [10.0, 13.75], protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-4-1", magneticTripX: [8, 12], instantTripTimeMs: 20, powerLossW: 0.26, ip: "IP40", residualCurrentMa: null },
    { id: "MPB013", brand: "Siemens", model: "SIRIUS MPB 12.5A", series: "SIRIUS", type: "MP", poles: 3, ratedCurrentA: 12.5, ratedVoltageV: 415, breakingCapacityKa: 10, tripCurve: "Motor Protector", adjustableRangeA: [10.0, 13.75], protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-4-1", magneticTripX: [8, 12], instantTripTimeMs: 25, powerLossW: 0.55, ip: "IP54", residualCurrentMa: null },
    { id: "MPB017", brand: "ABB", model: "Emax 2 MPB 25A", series: "Emax 2", type: "MP", poles: 3, ratedCurrentA: 25, ratedVoltageV: 415, breakingCapacityKa: 25, tripCurve: "Motor Protector", adjustableRangeA: [20.0, 27.5], protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-4-1", magneticTripX: [8, 12], instantTripTimeMs: 30, powerLossW: 1.15, ip: "IP54", residualCurrentMa: null },
    { id: "MPB011", brand: "Eaton", model: "FAZ MPB 63A", series: "FAZ", type: "MP", poles: 3, ratedCurrentA: 63, ratedVoltageV: 415, breakingCapacityKa: 10, tripCurve: "Motor Protector", adjustableRangeA: [50.4, 69.3], protectionType: "Thermal-Magnetic", mountingType: "DIN Rail", standard: "IEC 60947-4-1", magneticTripX: [8, 12], instantTripTimeMs: 20, powerLossW: 10.12, ip: "IP40", residualCurrentMa: null },
    { id: "RCBO002", brand: "Schneider Electric", model: "iC60N RCBO B6 300mA", series: "iC60N", type: "RCBO", poles: 2, ratedCurrentA: 6, ratedVoltageV: 230, breakingCapacityKa: 6, tripCurve: "B", adjustableRangeA: null, protectionType: "Thermal-Magnetic + Residual", mountingType: "DIN Rail", standard: "IEC 61009-1", magneticTripX: [3, 5], instantTripTimeMs: 25, powerLossW: 0.31, ip: "IP40", residualCurrentMa: 300 },
    { id: "RCBO005", brand: "Siemens", model: "5SY RCBO C6 30mA", series: "5SY", type: "RCBO", poles: 3, ratedCurrentA: 6, ratedVoltageV: 415, breakingCapacityKa: 6, tripCurve: "C", adjustableRangeA: null, protectionType: "Thermal-Magnetic + Residual", mountingType: "DIN Rail", standard: "IEC 61009-1", magneticTripX: [5, 10], instantTripTimeMs: 25, powerLossW: 0.28, ip: "IP40", residualCurrentMa: 30 },
    { id: "RCBO008", brand: "WEG", model: "DWB RCBO B20 300mA", series: "DWB", type: "RCBO", poles: 2, ratedCurrentA: 20, ratedVoltageV: 230, breakingCapacityKa: 6, tripCurve: "B", adjustableRangeA: null, protectionType: "Thermal-Magnetic + Residual", mountingType: "DIN Rail", standard: "IEC 61009-1", magneticTripX: [3, 5], instantTripTimeMs: 25, powerLossW: 1.96, ip: "IP20", residualCurrentMa: 300 },
    { id: "RCBO007", brand: "Siemens", model: "5SY RCBO B25 300mA", series: "5SY", type: "RCBO", poles: 2, ratedCurrentA: 25, ratedVoltageV: 230, breakingCapacityKa: 6, tripCurve: "B", adjustableRangeA: null, protectionType: "Thermal-Magnetic + Residual", mountingType: "DIN Rail", standard: "IEC 61009-1", magneticTripX: [3, 5], instantTripTimeMs: 25, powerLossW: 4.75, ip: "IP40", residualCurrentMa: 300 },
];

export interface BreakerFilter {
  query?: string;
  types?: readonly BreakerType[];
  curves?: readonly string[];
  brands?: readonly string[];
  maxRatedCurrentA?: number;
  minPoles?: number;
  minBreakingCapacityKa?: number;
}

/** Case-insensitive token match across brand/model/series/type/curve/standard. */
function matchesQuery(spec: BreakerSpec, query: string): boolean {
  const haystack = `${spec.brand} ${spec.model} ${spec.series} ${spec.type} ${spec.tripCurve} ${spec.standard}`.toLowerCase();
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter((token) => token.length > 0)
    .every((token) => haystack.includes(token));
}

/** Filters the catalog; every supplied criterion is AND-ed. */
export function filterBreakers(filter: BreakerFilter = {}): BreakerSpec[] {
  return BREAKERS_CATALOG.filter((spec) => {
    if (filter.types && !filter.types.includes(spec.type)) return false;
    if (filter.curves && !filter.curves.includes(spec.tripCurve)) return false;
    if (filter.brands && !filter.brands.includes(spec.brand)) return false;
    if (filter.maxRatedCurrentA !== undefined && (spec.ratedCurrentA ?? Infinity) > filter.maxRatedCurrentA) return false;
    if (filter.minPoles !== undefined && (spec.poles ?? 0) < filter.minPoles) return false;
    if (filter.minBreakingCapacityKa !== undefined && (spec.breakingCapacityKa ?? 0) < filter.minBreakingCapacityKa) return false;
    if (filter.query && !matchesQuery(spec, filter.query)) return false;
    return true;
  });
}

/** Finds one breaker by exact id, or undefined. */
export function findBreakerById(id: string): BreakerSpec | undefined {
  return BREAKERS_CATALOG.find((spec) => spec.id === id);
}

/** Unique sorted facets for the filter UI. */
export function listBreakerTypes(): BreakerType[] {
  return [...new Set(BREAKERS_CATALOG.map((s) => s.type))].sort();
}
export function listBreakerCurves(): string[] {
  return [...new Set(BREAKERS_CATALOG.map((s) => s.tripCurve))].sort();
}
export function listBreakerBrands(): string[] {
  return [...new Set(BREAKERS_CATALOG.map((s) => s.brand))].sort();
}
