#!/usr/bin/env python3
"""Generates the normalized TypeScript equipment catalogs (Wave SIM-PLC-ARMY).

Reads /tmp/catalogs.json (produced by extract-sim-plc-catalogs.py from the
staged reference) and writes compact one-line-per-unit catalogs:
  - src/domains/engineering/simulators/catalogs/breakers-catalog.ts
    (30 curated units covering every type/curve/brand, anchor units forced in)
  - src/domains/engineering/simulators/catalogs/motors-catalog.ts (all 15)
"""
import json
from collections import defaultdict
from pathlib import Path

DATA = json.load(open("/tmp/catalogs.json"))
OUT = Path("src/domains/engineering/simulators/catalogs")

BT = {"MCB": "MCB", "MCCB": "MCCB", "ACB": "ACB", "RCBO": "RCBO", "Motor Protector": "MP"}
PER_TYPE = {"MCB": 8, "MCCB": 8, "RCBO": 4, "Motor Protector": 4, "ACB": 6}
ANCHORS = ["MCB001", "MCB002"]  # canonical staged units kept verbatim for tests


def n(v):
    return "null" if v is None else json.dumps(v)


def s(v):
    return json.dumps(v if v is not None else "", ensure_ascii=False)


def pick(entries):
    pools = defaultdict(list)
    for e in entries:
        if e.get("type") in BT and e.get("trip_curve_type"):
            pools[e["type"]].append(e)
    picked = []
    for btype, pool in pools.items():
        pool.sort(key=lambda d: (d.get("trip_curve_type", ""), d.get("brand", ""), d.get("rated_current_a") or 0))
        quota = PER_TYPE.get(btype, 4)
        chosen = [e for e in pool if e["id"] in ANCHORS][:quota]
        step = max(1, len(pool) // quota)
        cursor = 0
        while len(chosen) < quota and cursor < len(pool) * 2:
            c = pool[cursor % len(pool)]
            if c["id"] not in [x["id"] for x in chosen]:
                chosen.append(c)
            cursor += step
        picked.extend(chosen)
    picked.sort(key=lambda d: (d["type"], d.get("rated_current_a") or 0))
    return picked


def b_line(e):
    return ('    { id: %s, brand: %s, model: %s, series: %s, type: %s, poles: %s, ratedCurrentA: %s, ratedVoltageV: %s, '
            'breakingCapacityKa: %s, tripCurve: %s, adjustableRangeA: %s, protectionType: %s, mountingType: %s, standard: %s, '
            'magneticTripX: %s, instantTripTimeMs: %s, powerLossW: %s, ip: %s, residualCurrentMa: %s },'
            ) % (s(e["id"]), s(e.get("brand")), s(e.get("model")), s(e.get("series")), s(BT[e["type"]]),
                 n(e.get("poles")), n(e.get("rated_current_a")), n(e.get("rated_voltage_v")), n(e.get("breaking_capacity_ka")),
                 s(e.get("trip_curve_type")), n(e.get("adjustable_range_a")), s(e.get("protection_type")), s(e.get("mounting_type")),
                 s(e.get("standard")), n(e.get("magnetic_trip_current_multiplier")), n(e.get("instant_trip_time_ms")),
                 n(e.get("power_loss_w")), s(e.get("protection_class_ip")), n(e.get("residual_current_ma")))


def m_line(e):
    return ('    { id: %s, brand: %s, model: %s, category: %s, phaseType: %s, ratedPowerKw: %s, outputHp: %s, ratedVoltageV: %s, '
            'ratedCurrentA: %s, ratedFrequencyHz: %s, ratedSpeedRpm: %s, synchronousSpeedRpm: %s, torqueNm: %s, efficiencyPercent: %s, '
            'powerFactor: %s, startingCurrentX: %s, startingTorqueX: %s, slipPercent: %s, dutyType: %s, insulationClass: %s, '
            'enclosureType: %s, frameSize: %s, ip: %s, weightKg: %s, contactorModel: %s, overloadRelayModel: %s },'
            ) % (s(e["id"]), s(e.get("brand")), s(e.get("model")), s(e.get("category")), s(e.get("phase_type")),
                 n(e.get("rated_power_kw")), n(e.get("mechanical_output_hp")), n(e.get("rated_voltage_v")), n(e.get("rated_current_a")),
                 n(e.get("rated_frequency_hz")), n(e.get("rated_speed_rpm")), n(e.get("synchronous_speed_rpm")), n(e.get("torque_nm")),
                 n(e.get("efficiency_percent")), n(e.get("power_factor_pf")), n(e.get("starting_current_ratio")), n(e.get("starting_torque_ratio")),
                 n(e.get("slip_percent")), s(e.get("duty_type")), s(e.get("insulation_class")), s(e.get("enclosure_type")),
                 s(e.get("frame_size")), s(e.get("protection_class_ip")), n(e.get("weight_kg")), s(e.get("contactor_model")),
                 s(e.get("overload_relay_model")))


BREAKERS_TS = '''/**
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
%s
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
    .split(/\\s+/)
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
''' % "\n".join(b_line(e) for e in pick(DATA["breakers"]))

MOTORS_TS = '''/**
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
%s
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
    .split(/\\s+/)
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
 * ≥ load + 10%% margin, sorted by efficiency then rated power.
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
''' % "\n".join(m_line(e) for e in DATA["motors"])

(OUT / "breakers-catalog.ts").write_text(BREAKERS_TS)
(OUT / "motors-catalog.ts").write_text(MOTORS_TS)
breakers = pick(DATA["breakers"])
print(f"breakers: {len(breakers)} | anchors in: {'MCB001' in [e['id'] for e in breakers]}")
