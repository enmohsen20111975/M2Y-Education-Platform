/**
 * Deterministic JSON serialization for hydraulic circuits (Wave W8-C).
 * Same versioned envelope contract as the electrical domain — malformed
 * input yields an explicit SimulatorError.
 */
import { SimulatorError } from "../shared/issues";
import { validateHydraulicCircuit } from "./solver";
import type { HydraulicCircuitModel, HydraulicComponent, HydraulicWire } from "./types";

const EXPORT_KIND = "m2y-engineering-simulator-hydraulic";
const EXPORT_VERSION = 1;

export function serializeHydraulicCircuit(model: HydraulicCircuitModel): string {
  validateHydraulicCircuit(model);
  return JSON.stringify({ kind: EXPORT_KIND, version: EXPORT_VERSION, model }, null, 2);
}

function asRecord(value: unknown, contextAr: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new SimulatorError("BAD_IMPORT", `شكل غير صالح داخل ${contextAr}`);
  }
  return value as Record<string, unknown>;
}

function num(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function parseComponent(raw: unknown): HydraulicComponent {
  const record = asRecord(raw, "العناصر");
  const id = typeof record.id === "string" ? record.id : "";
  const label = typeof record.label === "string" ? record.label : id;
  const x = num(record.x, 0);
  const y = num(record.y, 0);
  const params = asRecord(record.params ?? {}, "معاملات العنصر");
  switch (record.kind) {
    case "pump":
      return { id, label, kind: "pump", x, y, params: { flowRateLMin: num(params.flowRateLMin, 0), maxPressureBar: num(params.maxPressureBar, 0) } };
    case "relief-valve":
      return {
        id, label, kind: "relief-valve", x, y,
        params: { setPressureBar: num(params.setPressureBar, 0), resistanceBarPerLMin: num(params.resistanceBarPerLMin, 0) },
      };
    case "directional-valve":
      return { id, label, kind: "directional-valve", x, y, params: { open: params.open === true, areaMm2: num(params.areaMm2, 0) } };
    case "throttle-valve":
      return {
        id, label, kind: "throttle-valve", x, y,
        params: { areaMm2: num(params.areaMm2, 0), dischargeCoefficient: num(params.dischargeCoefficient, 0) },
      };
    case "pipe":
      return { id, label, kind: "pipe", x, y, params: { lengthM: num(params.lengthM, 0), diameterMm: num(params.diameterMm, 0) } };
    case "cylinder":
      return { id, label, kind: "cylinder", x, y, params: { boreMm: num(params.boreMm, 0), loadForceN: num(params.loadForceN, 0) } };
    default:
      throw new SimulatorError("BAD_IMPORT", `نوع عنصر غير معروف: ${String(record.kind)}`);
  }
}

function parseWire(raw: unknown): HydraulicWire {
  const record = asRecord(raw, "الأسلاك");
  const terminal = (value: unknown): "a" | "b" => (value === "b" ? "b" : "a");
  return {
    id: typeof record.id === "string" ? record.id : "",
    fromComponentId: typeof record.fromComponentId === "string" ? record.fromComponentId : "",
    fromTerminal: terminal(record.fromTerminal),
    toComponentId: typeof record.toComponentId === "string" ? record.toComponentId : "",
    toTerminal: terminal(record.toTerminal),
  };
}

export function parseHydraulicCircuit(json: string): HydraulicCircuitModel {
  let envelope: unknown;
  try {
    envelope = JSON.parse(json);
  } catch {
    throw new SimulatorError("BAD_IMPORT", "ملف JSON غير صالح");
  }
  const record = asRecord(envelope, "الملف");
  if (record.kind !== EXPORT_KIND) {
    throw new SimulatorError("BAD_IMPORT", "الملف ليس مخططاً هيدروليكياً M2Y صالحاً");
  }
  const model = asRecord(record.model, "النموذج");
  if (!Array.isArray(model.components) || !Array.isArray(model.wires)) {
    throw new SimulatorError("BAD_IMPORT", "النموذج لا يحتوي عناصر أو أسلاكاً");
  }
  const parsed: HydraulicCircuitModel = {
    title: typeof model.title === "string" ? model.title : "دائرة مستوردة",
    densityKgM3: num(model.densityKgM3, 870),
    viscosityPaS: num(model.viscosityPaS, 0.03),
    components: model.components.map(parseComponent),
    wires: model.wires.map(parseWire),
  };
  validateHydraulicCircuit(parsed);
  return parsed;
}
