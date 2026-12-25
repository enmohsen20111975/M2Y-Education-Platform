/**
 * Deterministic JSON serialization for electrical circuits (Wave W8-C).
 * Export/import format is versioned and shape-guarded — malformed input
 * yields an explicit SimulatorError, never a partially-guessed model.
 */
import { SimulatorError } from "../shared/issues";
import { validateElectricalCircuit } from "./solver";
import type { ElectricalCircuitModel, ElectricalComponent, ElectricalWire } from "./types";

const EXPORT_KIND = "m2y-engineering-simulator-electrical";
const EXPORT_VERSION = 1;

export function serializeElectricalCircuit(model: ElectricalCircuitModel): string {
  validateElectricalCircuit(model);
  return JSON.stringify({ kind: EXPORT_KIND, version: EXPORT_VERSION, model }, null, 2);
}

function asRecord(value: unknown, contextAr: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new SimulatorError("BAD_IMPORT", `شكل غير صالح داخل ${contextAr}`);
  }
  return value as Record<string, unknown>;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function parseComponent(raw: unknown): ElectricalComponent {
  const record = asRecord(raw, "المكونات");
  const id = typeof record.id === "string" ? record.id : "";
  const label = typeof record.label === "string" ? record.label : id;
  const x = asNumber(record.x, 0);
  const y = asNumber(record.y, 0);
  const params = asRecord(record.params ?? {}, "معاملات المكون");
  switch (record.kind) {
    case "voltage-source":
      return {
        id, label, kind: "voltage-source", x, y,
        params: { voltage: asNumber(params.voltage, 0), maxCurrent: asNumber(params.maxCurrent, 0) },
      };
    case "resistor":
      return {
        id, label, kind: "resistor", x, y,
        params: { resistance: asNumber(params.resistance, 0), maxCurrent: asNumber(params.maxCurrent, 0) },
      };
    case "load":
      return {
        id, label, kind: "load", x, y,
        params: { ratedVoltage: asNumber(params.ratedVoltage, 0), ratedPower: asNumber(params.ratedPower, 0) },
      };
    case "switch":
      return { id, label, kind: "switch", x, y, params: { closed: params.closed === true } };
    default:
      throw new SimulatorError("BAD_IMPORT", `نوع مكون غير معروف: ${String(record.kind)}`);
  }
}

function parseWire(raw: unknown): ElectricalWire {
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

export function parseElectricalCircuit(json: string): ElectricalCircuitModel {
  let envelope: unknown;
  try {
    envelope = JSON.parse(json);
  } catch {
    throw new SimulatorError("BAD_IMPORT", "ملف JSON غير صالح");
  }
  const record = asRecord(envelope, "الملف");
  if (record.kind !== EXPORT_KIND) {
    throw new SimulatorError("BAD_IMPORT", "الملف ليس مخطط كهربائي M2Y صالحاً");
  }
  const model = asRecord(record.model, "النموذج");
  if (!Array.isArray(model.components) || !Array.isArray(model.wires)) {
    throw new SimulatorError("BAD_IMPORT", "النموذج لا يحتوي مكونات أو أسلاكاً");
  }
  const parsed: ElectricalCircuitModel = {
    title: typeof model.title === "string" ? model.title : "دائرة مستوردة",
    components: model.components.map(parseComponent),
    wires: model.wires.map(parseWire),
  };
  validateElectricalCircuit(parsed);
  return parsed;
}
