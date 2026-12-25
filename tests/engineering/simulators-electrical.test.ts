import { describe, expect, it } from "vitest";
import {
  cloneElectricalPreset,
  parseElectricalCircuit,
  serializeElectricalCircuit,
  solveElectricalCircuit,
} from "@/domains/engineering/simulators/electrical";
import type { ElectricalCircuitModel, ElectricalWire } from "@/domains/engineering/simulators/electrical";

/**
 * Constitution §11.3: simulators are only correct against measured textbook
 * examples. Every expectation below recomputes the physics independently
 * (Ohm's law, power balance, divider ratios) instead of echoing solver output.
 */

function loop(sourceVoltage: number, resistances: number[]): ElectricalCircuitModel {
  const components: ElectricalCircuitModel["components"] = [
    { id: "src", label: "المصدر", kind: "voltage-source", x: 0, y: 0, params: { voltage: sourceVoltage, maxCurrent: 100 } },
    ...resistances.map((resistance, index) => ({
      id: `r${index + 1}`,
      label: `مقاومة ${index + 1}`,
      kind: "resistor" as const,
      x: 0,
      y: 0,
      params: { resistance, maxCurrent: 100 },
    })),
  ];
  const ordered = ["src", ...resistances.map((_, index) => `r${index + 1}`)];
  const wires: ElectricalWire[] = ordered.slice(0, -1).map((id, index) => ({
    id: `wire-${index + 1}`,
    fromComponentId: id,
    fromTerminal: "b",
    toComponentId: ordered[index + 1],
    toTerminal: "a",
  }));
  wires.push({ id: "wire-return", fromComponentId: ordered[ordered.length - 1], fromTerminal: "b", toComponentId: "src", toTerminal: "a" });
  return { title: "اختبار", components, wires };
}

describe("electrical DC solver — Ohm's law and series circuits", () => {
  it("single resistor: I = V/R, ΔV = V, P = V²/R", () => {
    const result = solveElectricalCircuit(loop(10, [5]));
    expect(result.status).toBe("solved");
    const resistor = result.elements.find((element) => element.id === "r1");
    expect(resistor?.currentA).toBeCloseTo(2, 9);
    expect(resistor?.voltageDropV).toBeCloseTo(10, 9);
    expect(resistor?.powerW).toBeCloseTo(20, 9);
    expect(result.equivalentResistanceOhms).toBeCloseTo(5, 9);
  });

  it("series chain: same current, drops sum to source voltage", () => {
    const result = solveElectricalCircuit(loop(10, [2, 3]));
    const r1 = result.elements.find((element) => element.id === "r1");
    const r2 = result.elements.find((element) => element.id === "r2");
    expect(r1?.currentA).toBeCloseTo(r2?.currentA ?? 0, 9);
    expect(r1?.currentA).toBeCloseTo(10 / 5, 9);
    expect((r1?.voltageDropV ?? 0) + (r2?.voltageDropV ?? 0)).toBeCloseTo(10, 9);
    expect(result.equivalentResistanceOhms).toBeCloseTo(5, 9);
  });

  it("power balance: delivered power equals dissipated power", () => {
    const result = solveElectricalCircuit(loop(24, [4, 8, 12]));
    const dissipated = result.elements
      .filter((element) => element.kind === "resistor")
      .reduce((sum, element) => sum + element.powerW, 0);
    expect(result.totalDeliveredPowerW).toBeCloseTo(dissipated, 8);
    expect(result.equivalentResistanceOhms).toBeCloseTo(24, 6);
  });
});

describe("electrical DC solver — parallel branches", () => {
  it("parallel equivalence and current split for 6Ω ∥ 3Ω on 12V", () => {
    const model: ElectricalCircuitModel = {
      title: "توازي",
      components: [
        { id: "src", label: "المصدر", kind: "voltage-source", x: 0, y: 0, params: { voltage: 12, maxCurrent: 100 } },
        { id: "r1", label: "r1", kind: "resistor", x: 0, y: 0, params: { resistance: 6, maxCurrent: 100 } },
        { id: "r2", label: "r2", kind: "resistor", x: 0, y: 0, params: { resistance: 3, maxCurrent: 100 } },
      ],
      wires: [
        { id: "w1", fromComponentId: "src", fromTerminal: "b", toComponentId: "r1", toTerminal: "a" },
        { id: "w2", fromComponentId: "src", fromTerminal: "b", toComponentId: "r2", toTerminal: "a" },
        { id: "w3", fromComponentId: "r1", fromTerminal: "b", toComponentId: "src", toTerminal: "a" },
        { id: "w4", fromComponentId: "r2", fromTerminal: "b", toComponentId: "src", toTerminal: "a" },
      ],
    };
    const result = solveElectricalCircuit(model);
    expect(result.equivalentResistanceOhms).toBeCloseTo(2, 9);
    const source = result.elements.find((element) => element.id === "src");
    expect(source?.currentA).toBeCloseTo(6, 9);
    expect(result.elements.find((element) => element.id === "r1")?.currentA).toBeCloseTo(2, 9);
    expect(result.elements.find((element) => element.id === "r2")?.currentA).toBeCloseTo(4, 9);
  });
});

describe("electrical DC solver — switches, faults and warnings", () => {
  it("open switch yields the explicit open-circuit state with zero currents", () => {
    const model = loop(12, [4]);
    model.components.push({ id: "sw", label: "المفتاح", kind: "switch", x: 0, y: 0, params: { closed: false } });
    // Break the loop: src.b → sw.a, sw.b → r1.a (switch open isolates the resistor).
    model.wires = [
      { id: "w1", fromComponentId: "src", fromTerminal: "b", toComponentId: "sw", toTerminal: "a" },
      { id: "w2", fromComponentId: "sw", fromTerminal: "b", toComponentId: "r1", toTerminal: "a" },
      { id: "w3", fromComponentId: "r1", fromTerminal: "b", toComponentId: "src", toTerminal: "a" },
    ];
    const result = solveElectricalCircuit(model);
    expect(result.status).toBe("open-circuit");
    expect(result.issues.some((issue) => issue.code === "OPEN_CIRCUIT")).toBe(true);
    for (const element of result.elements) expect(Math.abs(element.currentA)).toBeLessThan(1e-9);
    // The live source terminal still sits at the source potential.
    expect(result.nodes.some((node) => Math.abs(node.voltageV - 12) < 1e-9)).toBe(true);
  });

  it("reports overcurrent when a branch exceeds its current limit", () => {
    const model = loop(12, [1]);
    (model.components[1].params as { maxCurrent: number }).maxCurrent = 0.5;
    const result = solveElectricalCircuit(model);
    expect(result.issues.some((issue) => issue.code === "OVERCURRENT")).toBe(true);
  });

  it("direct source short-circuit is an explicit error", () => {
    const model: ElectricalCircuitModel = {
      title: "قصر",
      components: [{ id: "src", label: "المصدر", kind: "voltage-source", x: 0, y: 0, params: { voltage: 12, maxCurrent: 100 } }],
      wires: [{ id: "w1", fromComponentId: "src", fromTerminal: "b", toComponentId: "src", toTerminal: "a" }],
    };
    expect(() => solveElectricalCircuit(model)).toThrowError(/قصر/);
  });

  it("missing source is rejected before solving", () => {
    const model: ElectricalCircuitModel = {
      title: "بلا مصدر",
      components: [{ id: "r1", label: "r1", kind: "resistor", x: 0, y: 0, params: { resistance: 10, maxCurrent: 1 } }],
      wires: [],
    };
    expect(() => solveElectricalCircuit(model)).toThrowError(/مصدر/);
  });

  it("dangling unwired resistor reads zeros instead of crashing", () => {
    const model = loop(12, [4]);
    model.components.push({ id: "float", label: "مقاومة معلقة", kind: "resistor", x: 0, y: 0, params: { resistance: 10, maxCurrent: 1 } });
    const result = solveElectricalCircuit(model);
    expect(result.status).toBe("solved");
    const floating = result.elements.find((element) => element.id === "float");
    expect(floating?.currentA).toBeCloseTo(0, 9);
    expect(floating?.voltageDropV).toBeCloseTo(0, 9);
  });
});

describe("electrical DC solver — reference presets", () => {
  it("voltage divider: 24V over 1kΩ + 2kΩ → 8mA and 16V output", () => {
    const result = solveElectricalCircuit(cloneElectricalPreset("voltage-divider"));
    const r1 = result.elements.find((element) => element.id === "r1");
    const r2 = result.elements.find((element) => element.id === "r2");
    expect(r1?.currentA).toBeCloseTo(0.008, 9);
    expect(r2?.voltageDropV).toBeCloseTo(16, 9);
    expect(result.equivalentResistanceOhms).toBeCloseTo(3000, 6);
  });

  it("motor starter (closed): 24V on a 120W/24V load → 5A and 120W", () => {
    const result = solveElectricalCircuit(cloneElectricalPreset("motor-starter"));
    expect(result.status).toBe("solved");
    const motor = result.elements.find((element) => element.id === "motor");
    expect(motor?.currentA).toBeCloseTo(5, 9);
    expect(motor?.powerW).toBeCloseTo(120, 9);
    expect(result.equivalentResistanceOhms).toBeCloseTo(24 * 24 / 120, 9);
  });

  it("parallel branches preset: R_eq = 12/7 Ω, total current 7A, branches 2/4/1 A", () => {
    const result = solveElectricalCircuit(cloneElectricalPreset("parallel-branches"));
    expect(result.equivalentResistanceOhms).toBeCloseTo(12 / 7, 9);
    const currents = ["r1", "r2", "r3"].map((id) => result.elements.find((element) => element.id === id)?.currentA ?? 0);
    expect(currents[0]).toBeCloseTo(2, 9);
    expect(currents[1]).toBeCloseTo(4, 9);
    expect(currents[2]).toBeCloseTo(1, 9);
    expect(result.issues.some((issue) => issue.code === "OVERCURRENT")).toBe(false);
  });
});

describe("electrical DC solver — serialization round trip", () => {
  it("serialize → parse reproduces identical solve output", () => {
    const model = cloneElectricalPreset("motor-starter");
    const json = serializeElectricalCircuit(model);
    const reparsed = parseElectricalCircuit(json);
    const first = solveElectricalCircuit(model);
    const second = solveElectricalCircuit(reparsed);
    expect(second.elements.map((element) => element.currentA)).toEqual(first.elements.map((element) => element.currentA));
    expect(second.equivalentResistanceOhms).toBeCloseTo(first.equivalentResistanceOhms ?? 0, 12);
  });

  it("rejects foreign or malformed payloads explicitly", () => {
    expect(() => parseElectricalCircuit(JSON.stringify({ kind: "something-else", version: 1 }))).toThrowError(/M2Y/);
    expect(() => parseElectricalCircuit("not json at all")).toThrowError(/JSON/);
  });
});
