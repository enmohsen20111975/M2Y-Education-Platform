import { describe, expect, it } from "vitest";
import {
  cloneHydraulicPreset,
  cylinderCapAreaM2,
  cylinderLoadPressureBar,
  hydraulicPowerKw,
  orificeGainLMinPerSqrtBar,
  parseHydraulicCircuit,
  pipeResistanceBarPerLMin,
  serializeHydraulicCircuit,
  solveHydraulicCircuit,
} from "@/domains/engineering/simulators/hydraulic";
import type { HydraulicCircuitModel } from "@/domains/engineering/simulators/hydraulic";

/**
 * Constitution §11.3: hydraulic results are asserted against independently
 * recomputed physics (orifice law, Hagen–Poiseuille, relief slope, cylinder
 * force/velocity, P = p·Q/600) — never by echoing solver output.
 */

const RHO = 870;
const MU = 0.03;

describe("hydraulic solver — reference presets", () => {
  it("basic press: cylinder moves, force equals load, velocity = Q/A_cap", () => {
    const result = solveHydraulicCircuit(cloneHydraulicPreset("basic-press"));
    expect(result.status).toBe("solved");
    const cylinder = result.cylinders[0];
    expect(cylinder?.state).toBe("moving");

    const area = cylinderCapAreaM2(100);
    const required = cylinderLoadPressureBar(120000, 100);
    expect(cylinder?.requiredPressureBar).toBeCloseTo(required, 9);
    expect(cylinder?.achievedPressureBar).toBeCloseTo(required, 6);
    expect(cylinder?.forceN).toBeCloseTo(120000, 6);
    expect(cylinder?.velocityMmS).toBeCloseTo(((40 / 60000) / area) * 1000, 6);
    expect(cylinder?.flowLMin).toBeCloseTo(40, 6);
  });

  it("basic press: pump pressure = load pressure + orifice drop + pipe drop (recomputed)", () => {
    const result = solveHydraulicCircuit(cloneHydraulicPreset("basic-press"));
    const dvalve = result.elements.find((element) => element.id === "dv1");
    const pipe = result.elements.find((element) => element.id === "pipe1");
    const cylinder = result.cylinders[0];

    const gain = orificeGainLMinPerSqrtBar(50, 0.8, RHO);
    const expectedDvalveDrop = Math.pow(40 / gain, 2);
    const expectedPipeDrop = pipeResistanceBarPerLMin(3, 16, MU) * 40;
    expect(dvalve?.pressureDropBar).toBeCloseTo(expectedDvalveDrop, 6);
    expect(pipe?.pressureDropBar).toBeCloseTo(expectedPipeDrop, 6);
    expect(result.pumpOutletPressureBar).toBeCloseTo(
      (cylinder?.achievedPressureBar ?? 0) + expectedDvalveDrop + expectedPipeDrop,
      6,
    );
    // Relief stays closed: pump pressure below the 200 bar setpoint.
    expect(result.issues.some((issue) => issue.code === "RELIEF_OPEN")).toBe(false);
  });

  it("meter-in: relief clamps, throttle obeys the orifice law, flow splits", () => {
    const result = solveHydraulicCircuit(cloneHydraulicPreset("meter-in"));
    const relief = result.elements.find((element) => element.id === "relief1");
    const throttle = result.elements.find((element) => element.id === "thr1");
    const cylinder = result.cylinders[0];

    expect(result.issues.some((issue) => issue.code === "RELIEF_OPEN")).toBe(true);
    const qTotal = result.totalPumpFlowLMin;
    const qCyl = cylinder?.flowLMin ?? 0;
    const qRelief = relief?.flowLMin ?? 0;
    expect(qCyl + qRelief).toBeCloseTo(qTotal, 6);

    // Orifice identity: Δp across the throttle == (Q/K)² with K recomputed.
    const gain = orificeGainLMinPerSqrtBar(5, 0.61, RHO);
    const drop = throttle?.pressureDropBar ?? 0;
    expect(drop).toBeCloseTo(Math.pow(qCyl / gain, 2), 6);
    // Pump pressure = cylinder pressure + throttle drop, clamped near 150 by relief slope.
    const expectedPump = (cylinder?.achievedPressureBar ?? 0) + drop;
    expect(result.pumpOutletPressureBar).toBeCloseTo(expectedPump, 6);
    expect(qRelief).toBeCloseTo((expectedPump - 150) / 0.2, 6);
    // Cylinder velocity from its own flow.
    expect(cylinder?.velocityMmS).toBeCloseTo(((qCyl / 60000) / cylinderCapAreaM2(80)) * 1000, 6);
  });

  it("dual-branch relief: the lower setpoint opens first, heavy load stalls the cylinder", () => {
    const result = solveHydraulicCircuit(cloneHydraulicPreset("dual-branch-relief"));
    const reliefMain = result.elements.find((element) => element.id === "relief1");
    const reliefBranch = result.elements.find((element) => element.id === "relief2");
    expect(result.cylinders[0]?.state).toBe("stalled");
    expect(reliefBranch?.flowLMin).toBeGreaterThan(0);
    expect(reliefMain?.flowLMin).toBeCloseTo(0, 6);
    expect(result.issues.some((issue) => issue.code === "RELIEF_OPEN")).toBe(true);
    expect(result.issues.some((issue) => issue.code === "CYLINDER_STALLED")).toBe(true);
    // Junction B sits at the branch relief setting (+ slope drop); junction A higher by the pipe drop.
    const qBranch = reliefBranch?.flowLMin ?? 0;
    expect(reliefBranch?.pressureDropBar).toBeCloseTo(90 + qBranch * 0.2, 6);
    const pipe = result.elements.find((element) => element.id === "pipe1");
    expect(pipe?.pressureDropBar).toBeCloseTo(pipeResistanceBarPerLMin(5, 12, MU) * qBranch, 6);
  });
});

describe("hydraulic solver — clamping, blocking and dead-head", () => {
  it("relief clamps pressure when the load exceeds the setpoint", () => {
    const model = cloneHydraulicPreset("basic-press");
    const cylinder = model.components.find((component) => component.id === "cyl1");
    if (cylinder?.kind === "cylinder") cylinder.params.loadForceN = 400000; // ≈ 509 bar > 200 bar setpoint
    const result = solveHydraulicCircuit(model);
    expect(result.status).toBe("solved");
    expect(result.cylinders[0]?.state).toBe("stalled");
    const relief = result.elements.find((element) => element.id === "relief1");
    expect(relief?.flowLMin).toBeCloseTo(40, 6);
    // Pump node = relief setpoint + slope drop across the dumped flow, plus the
    // pipe drop carrying that flow to the relief junction (the open directional
    // valve transmits pressure to the stalled cylinder with zero flow).
    const expectedPump = 200 + 40 * 0.2 + pipeResistanceBarPerLMin(3, 16, MU) * 40;
    expect(result.pumpOutletPressureBar).toBeCloseTo(expectedPump, 6);
    expect(result.cylinders[0]?.velocityMmS).toBeCloseTo(0, 9);
  });

  it("blocked directional valve stops the cylinder and sends all flow to the relief", () => {
    const model = cloneHydraulicPreset("basic-press");
    const dvalve = model.components.find((component) => component.id === "dv1");
    if (dvalve?.kind === "directional-valve") dvalve.params.open = false;
    const result = solveHydraulicCircuit(model);
    expect(result.cylinders[0]?.state).toBe("stalled");
    expect(result.cylinders[0]?.flowLMin).toBeCloseTo(0, 9);
    const relief = result.elements.find((element) => element.id === "relief1");
    expect(relief?.flowLMin).toBeCloseTo(40, 6);
    expect(result.issues.some((issue) => issue.code === "RELIEF_ALL_FLOW")).toBe(true);
  });

  it("dead-head without a relief valve is an explicit blocked state at pump limit", () => {
    const model: HydraulicCircuitModel = {
      title: "بلا صمام أمان",
      densityKgM3: RHO,
      viscosityPaS: MU,
      components: [
        { id: "pump", label: "المضخة", kind: "pump", x: 0, y: 0, params: { flowRateLMin: 30, maxPressureBar: 180 } },
        { id: "cyl1", label: "الأسطوانة", kind: "cylinder", x: 0, y: 0, params: { boreMm: 100, loadForceN: 500000 } },
      ],
      wires: [{ id: "w1", fromComponentId: "pump", fromTerminal: "b", toComponentId: "cyl1", toTerminal: "a" }],
    };
    const result = solveHydraulicCircuit(model);
    expect(result.status).toBe("blocked");
    expect(result.pumpOutletPressureBar).toBeCloseTo(180, 9);
    expect(result.issues.some((issue) => issue.code === "DEAD_HEAD")).toBe(true);
    expect(result.cylinders[0]?.velocityMmS).toBeCloseTo(0, 9);
    for (const element of result.elements) expect(element.flowLMin).toBeCloseTo(0, 9);
  });
});

describe("hydraulic solver — power identities", () => {
  it("pump hydraulic power equals pressure × flow / 600", () => {
    const result = solveHydraulicCircuit(cloneHydraulicPreset("meter-in"));
    expect(result.totalHydraulicPowerKw).toBeCloseTo(hydraulicPowerKw(result.pumpOutletPressureBar, result.totalPumpFlowLMin), 9);
    expect(result.totalHydraulicPowerKw).toBeGreaterThan(0);
  });

  it("power balance on meter-in: pump power = relief + throttle + cylinder dissipations", () => {
    const result = solveHydraulicCircuit(cloneHydraulicPreset("meter-in"));
    const relief = result.elements.find((element) => element.id === "relief1");
    const throttle = result.elements.find((element) => element.id === "thr1");
    const cylinder = result.cylinders[0];
    const dissipated =
      hydraulicPowerKw(relief?.pressureDropBar ?? 0, Math.abs(relief?.flowLMin ?? 0)) +
      hydraulicPowerKw(throttle?.pressureDropBar ?? 0, Math.abs(throttle?.flowLMin ?? 0)) +
      hydraulicPowerKw(cylinder?.achievedPressureBar ?? 0, Math.abs(cylinder?.flowLMin ?? 0));
    expect(result.totalHydraulicPowerKw).toBeCloseTo(dissipated, 6);
  });
});

describe("hydraulic solver — validation and determinism", () => {
  it("rejects circuits without a pump and unconnected pump outlets", () => {
    const noPump: HydraulicCircuitModel = {
      title: "بلا مضخة",
      densityKgM3: RHO,
      viscosityPaS: MU,
      components: [{ id: "relief1", label: "صمام", kind: "relief-valve", x: 0, y: 0, params: { setPressureBar: 100, resistanceBarPerLMin: 0.2 } }],
      wires: [],
    };
    expect(() => solveHydraulicCircuit(noPump)).toThrowError(/مضخة/);

    const unconnected = cloneHydraulicPreset("basic-press");
    unconnected.wires = [];
    expect(() => solveHydraulicCircuit(unconnected)).toThrowError(/غير موصول/);
  });

  it("rejects wires on terminals the component does not expose", () => {
    const bad = cloneHydraulicPreset("basic-press");
    bad.wires.push({ id: "w9", fromComponentId: "relief1", fromTerminal: "b", toComponentId: "cyl1", toTerminal: "a" });
    expect(() => solveHydraulicCircuit(bad)).toThrowError(/غير متاح/);
  });

  it("identical inputs produce identical structured output (determinism)", () => {
    const first = solveHydraulicCircuit(cloneHydraulicPreset("meter-in"));
    const second = solveHydraulicCircuit(cloneHydraulicPreset("meter-in"));
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
  });

  it("serialization round trip preserves the solution", () => {
    const model = cloneHydraulicPreset("basic-press");
    const reparsed = parseHydraulicCircuit(serializeHydraulicCircuit(model));
    expect(JSON.stringify(solveHydraulicCircuit(reparsed))).toBe(JSON.stringify(solveHydraulicCircuit(model)));
  });
});
