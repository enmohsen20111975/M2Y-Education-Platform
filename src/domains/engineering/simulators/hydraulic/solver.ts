/**
 * Canonical deterministic hydraulic solver (Wave W8-C).
 * Orchestrates validation, bounded complementarity-case enumeration
 * (relief open/closed × cylinder moving/stalled, ≤ 2⁶) over the damped
 * Newton core in newton.ts, keeps the first physically consistent case, and
 * falls back to an explicit dead-head ("blocked") state — never silent, never
 * fake (Constitution §11.6). Physical laws live in network.ts.
 */
import { SimulatorError, type SimulatorIssue } from "../shared/issues";
import { allowedTerminals, cylinderLoadPressureBar, hydraulicPowerKw, prepareNetwork, type PreparedNetwork } from "./network";
import { enumerateCases, solveCase, type CaseSolution } from "./newton";
import type { HydraulicCircuitModel, HydraulicCylinderResult, HydraulicElementResult, HydraulicSolveResult } from "./types";
import { cylinderCapAreaM2 } from "./types";

const MAX_COMPONENTS = 40;
const MAX_WIRES = 80;
const MAX_CONTROL_ELEMENTS = 6;
const CONSISTENCY_TOLERANCE = 1e-6;
/** A "moving" cylinder must actually carry flow (rejects degenerate pinned states). */
const MOVING_FLOW_EPSILON_LMIN = 1e-9;

function requireFiniteRange(nameAr: string, value: number, min: number, max: number): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new SimulatorError("BAD_PARAM", `قيمة غير صالحة لـ ${nameAr}: المسموح بين ${min} و ${max}`);
  }
}

export function validateHydraulicCircuit(model: HydraulicCircuitModel): void {
  if (model.components.length === 0) {
    throw new SimulatorError("EMPTY_CIRCUIT", "الدائرة الهيدروليكية فارغة — أضف عناصر قبل التشغيل");
  }
  if (model.components.length > MAX_COMPONENTS || model.wires.length > MAX_WIRES) {
    throw new SimulatorError("TOO_LARGE", `الحد الأقصى ${MAX_COMPONENTS} عنصراً و ${MAX_WIRES} سلكاً`);
  }
  requireFiniteRange("كثافة المائع (kg/m³)", model.densityKgM3, 500, 1500);
  requireFiniteRange("لزوجة المائع (Pa·s)", model.viscosityPaS, 0.005, 0.2);
  const kindsById = new Map<string, HydraulicCircuitModel["components"][number]["kind"]>();
  for (const component of model.components) {
    if (kindsById.has(component.id)) throw new SimulatorError("DUPLICATE_ID", `معرّف مكرر: ${component.id}`);
    kindsById.set(component.id, component.kind);
    switch (component.kind) {
      case "pump":
        requireFiniteRange("تدفق المضخة (ل/د)", component.params.flowRateLMin, 0.1, 500);
        requireFiniteRange("حد ضغط المضخة (bar)", component.params.maxPressureBar, 5, 700);
        break;
      case "relief-valve":
        requireFiniteRange("ضبط صمام الأمان (bar)", component.params.setPressureBar, 5, 700);
        requireFiniteRange("ميل صمام الأمان", component.params.resistanceBarPerLMin, 0.01, 10);
        break;
      case "directional-valve":
        requireFiniteRange("مساحة الصمام (mm²)", component.params.areaMm2, 0.5, 1000);
        break;
      case "throttle-valve":
        requireFiniteRange("مساحة الخنق (mm²)", component.params.areaMm2, 0.5, 1000);
        requireFiniteRange("معامل التصريف", component.params.dischargeCoefficient, 0.1, 1);
        break;
      case "pipe":
        requireFiniteRange("طول الأنبوب (m)", component.params.lengthM, 0.1, 100);
        requireFiniteRange("قطر الأنبوب (mm)", component.params.diameterMm, 2, 200);
        break;
      case "cylinder":
        requireFiniteRange("قطر الأسطوانة (mm)", component.params.boreMm, 10, 500);
        requireFiniteRange("قوة الحمل (N)", component.params.loadForceN, 0, 2_000_000);
        break;
    }
  }
  const controlCount = model.components.filter((component) => component.kind === "relief-valve" || component.kind === "cylinder").length;
  if (controlCount > MAX_CONTROL_ELEMENTS) {
    throw new SimulatorError("TOO_LARGE", `الحد الأقصى ${MAX_CONTROL_ELEMENTS} صمام أمان/أسطوانة لضمان حسم الحالات`);
  }
  if (!model.components.some((component) => component.kind === "pump")) {
    throw new SimulatorError("NO_PUMP", "لا توجد مضخة — أضف مضخة لتشغيل المحاكاة");
  }
  if (!model.components.some((component) => component.kind === "relief-valve" || component.kind === "cylinder")) {
    throw new SimulatorError("NO_TANK_BRANCH", "أضف صمام أمان أو أسطوانة (فرع عودة إلى الخزان)");
  }
  for (const wire of model.wires) {
    for (const endpoint of [wire.fromComponentId, wire.toComponentId]) {
      if (!kindsById.has(endpoint)) throw new SimulatorError("BAD_WIRE", "سلك يشير إلى عنصر غير موجود");
    }
    for (const [componentId, terminal] of [
      [wire.fromComponentId, wire.fromTerminal],
      [wire.toComponentId, wire.toTerminal],
    ] as const) {
      const kind = kindsById.get(componentId);
      if (!kind || !allowedTerminals(kind).includes(terminal)) {
        throw new SimulatorError("BAD_WIRE", `الطرف «${terminal}» غير متاح للعنصر ${componentId}`);
      }
    }
  }
  const wiredTerminals = new Set(
    model.wires.flatMap((wire) => [`${wire.fromComponentId}#${wire.fromTerminal}`, `${wire.toComponentId}#${wire.toTerminal}`]),
  );
  for (const component of model.components) {
    if (component.kind === "pump" && !wiredTerminals.has(`${component.id}#b`)) {
      throw new SimulatorError("PUMP_UNCONNECTED", `مخرج المضخة «${component.label}» غير موصول بأي عنصر`);
    }
  }
}

function isConsistent(network: PreparedNetwork, reliefOpen: boolean[], cylinderMoving: boolean[], solution: CaseSolution): boolean {
  const tolerance = CONSISTENCY_TOLERANCE;
  for (let index = 0; index < network.reliefGroups.length; index += 1) {
    const { component, group } = network.reliefGroups[index];
    const pressure = solution.pressures.get(group) ?? 0;
    if (reliefOpen[index]) {
      if (solution.reliefFlows[index] < -tolerance) return false;
    } else if (pressure > component.params.setPressureBar + tolerance) {
      return false;
    }
  }
  for (let index = 0; index < network.cylinderGroups.length; index += 1) {
    const { component, group } = network.cylinderGroups[index];
    const pressure = solution.pressures.get(group) ?? 0;
    const required = cylinderLoadPressureBar(component.params.loadForceN, component.params.boreMm);
    if (cylinderMoving[index]) {
      if (solution.cylinderFlows[index] <= MOVING_FLOW_EPSILON_LMIN) return false;
    } else if (pressure > required + tolerance) {
      return false;
    }
  }
  for (const { component, group } of network.pumpGroups) {
    const pressure = solution.pressures.get(group) ?? 0;
    if (pressure > component.params.maxPressureBar + tolerance) return false;
  }
  return true;
}

function junctionLabel(network: PreparedNetwork, group: string, labelOf: (id: string) => string): string {
  const members = network.members.get(group) ?? [];
  return members
    .slice(0, 3)
    .map((key) => {
      const [componentId, terminal] = key.split("#");
      return `${labelOf(componentId)}.${terminal === "a" ? "أ" : "ب"}`;
    })
    .join(" · ");
}

export function solveHydraulicCircuit(model: HydraulicCircuitModel): HydraulicSolveResult {
  validateHydraulicCircuit(model);
  const network = prepareNetwork(model);
  const reliefCount = network.reliefGroups.length;
  const cylinderCount = network.cylinderGroups.length;

  let accepted: CaseSolution | null = null;
  let acceptedReliefOpen: boolean[] = [];
  let acceptedCylinderMoving: boolean[] = [];
  for (const choice of enumerateCases(reliefCount, cylinderCount)) {
    const solution = solveCase(network, choice);
    if (solution && isConsistent(network, choice.reliefOpen, choice.cylinderMoving, solution)) {
      accepted = solution;
      acceptedReliefOpen = choice.reliefOpen;
      acceptedCylinderMoving = choice.cylinderMoving;
      break;
    }
  }

  if (!accepted) return blockedResult(network);

  const solution = accepted;
  const labelOf = (id: string) => model.components.find((component) => component.id === id)?.label ?? id;
  const issues: SimulatorIssue[] = [];
  const flowById = new Map<string, number>();
  const dropById = new Map<string, number>();
  const detailById = new Map<string, string>();

  network.twoTerminal.forEach(({ component, fromGroup, toGroup }, index) => {
    const flow = solution.twoTerminalFlows[index];
    const drop = Math.abs((solution.pressures.get(fromGroup) ?? 0) - (solution.pressures.get(toGroup) ?? 0));
    flowById.set(component.id, flow);
    dropById.set(component.id, drop);
    detailById.set(
      component.id,
      component.kind === "pipe"
        ? `طول ${component.params.lengthM} m · قطر ${component.params.diameterMm} mm`
        : component.kind === "throttle-valve"
          ? `مساحة ${component.params.areaMm2} mm² · Cd ${component.params.dischargeCoefficient}`
          : component.kind === "directional-valve"
            ? component.params.open
              ? "صمام توجيه مفتوح"
              : "صمام توجيه مغلق (مسدود)"
            : "",
    );
    if (component.kind === "directional-valve" && !component.params.open) {
      issues.push({ code: "BLOCKED_BRANCH", messageAr: `صمام التوجيه «${component.label}» مغلق — الفرع المسدود لا يمر تدفق` });
    }
  });

  network.reliefGroups.forEach((entry, index) => {
    const flow = solution.reliefFlows[index];
    const pressure = solution.pressures.get(entry.group) ?? 0;
    flowById.set(entry.component.id, flow);
    dropById.set(entry.component.id, pressure);
    detailById.set(entry.component.id, `الضبط ${entry.component.params.setPressureBar} bar`);
    if (acceptedReliefOpen[index]) {
      issues.push({
        code: "RELIEF_OPEN",
        messageAr: `صمام الأمان «${entry.component.label}» مفتوح ويصرف ${flow.toFixed(2)} ل/د إلى الخزان`,
      });
    }
  });

  const cylinders: HydraulicCylinderResult[] = network.cylinderGroups.map((entry, index) => {
    const { component } = entry;
    const pressure = solution.pressures.get(entry.group) ?? 0;
    const required = cylinderLoadPressureBar(component.params.loadForceN, component.params.boreMm);
    const moving = acceptedCylinderMoving[index];
    const area = cylinderCapAreaM2(component.params.boreMm);
    const flow = solution.cylinderFlows[index];
    flowById.set(component.id, flow);
    dropById.set(component.id, pressure);
    detailById.set(component.id, moving ? "الأسطوانة تتحرك" : "الأسطوانة متوقفة (الحمل أكبر من الضغط المتاح)");
    if (!moving) {
      issues.push({
        code: "CYLINDER_STALLED",
        messageAr: `الأسطوانة «${component.label}» متوقفة: تحتاج ${required.toFixed(1)} bar والضغط المتاح ${pressure.toFixed(1)} bar`,
      });
    }
    return {
      id: component.id,
      label: component.label,
      state: moving ? "moving" : "stalled",
      flowLMin: flow,
      forceN: pressure * 1e5 * area,
      velocityMmS: moving ? ((flow / 60000) / area) * 1000 : 0,
      requiredPressureBar: required,
      achievedPressureBar: pressure,
    };
  });

  let totalPowerKw = 0;
  for (const { component, group } of network.pumpGroups) {
    const pressure = solution.pressures.get(group) ?? 0;
    flowById.set(component.id, component.params.flowRateLMin);
    dropById.set(component.id, pressure);
    detailById.set(component.id, `تدفق ${component.params.flowRateLMin} ل/د · حد ${component.params.maxPressureBar} bar`);
    totalPowerKw += hydraulicPowerKw(pressure, component.params.flowRateLMin);
  }

  const pumpFlowTotal = network.pumpGroups.reduce((sum, entry) => sum + entry.component.params.flowRateLMin, 0);
  const reliefFlowTotal = solution.reliefFlows.reduce((sum, flow) => sum + Math.max(flow, 0), 0);
  const cylinderFlowTotal = solution.cylinderFlows.reduce((sum, flow) => sum + Math.max(flow, 0), 0);
  if (pumpFlowTotal > 0 && Math.abs(pumpFlowTotal - reliefFlowTotal) < 1e-6 && cylinderFlowTotal < 1e-6) {
    issues.push({ code: "RELIEF_ALL_FLOW", messageAr: "كل تدفق المضخة يمر عبر صمام الأمان — لا يوجد عمل مفيد" });
  }

  const elements: HydraulicElementResult[] = model.components.map((component) => ({
    id: component.id,
    label: component.label,
    kind: component.kind,
    flowLMin: flowById.get(component.id) ?? 0,
    pressureDropBar: dropById.get(component.id) ?? 0,
    detailAr: detailById.get(component.id) ?? "",
  }));

  return {
    status: "solved",
    pumpOutletPressureBar: Math.max(...network.pumpGroups.map(({ group }) => solution.pressures.get(group) ?? 0)),
    totalPumpFlowLMin: pumpFlowTotal,
    totalHydraulicPowerKw: totalPowerKw,
    nodes: network.groups.map((group) => ({ label: junctionLabel(network, group, labelOf), pressureBar: solution.pressures.get(group) ?? 0 })),
    elements,
    cylinders,
    issues,
  };
}

/** Dead-head fallback: pump at its pressure limit with zero external flow. */
function blockedResult(network: PreparedNetwork): HydraulicSolveResult {
  const maxPressure = Math.max(...network.pumpGroups.map(({ component }) => component.params.maxPressureBar));
  const reachable = reachableFromPumps(network);
  const pressures = new Map<string, number>();
  for (const group of network.groups) pressures.set(group, reachable.has(group) ? maxPressure : 0);
  const issues: SimulatorIssue[] = [
    { code: "DEAD_HEAD", messageAr: `المضخة عند حد الضغط الأقصى (${maxPressure} bar) دون مسار تشغيل — أضف صمام أمان أو خفّف الحمل` },
  ];
  const labelOf = (id: string) => network.model.components.find((component) => component.id === id)?.label ?? id;
  const elements: HydraulicElementResult[] = network.model.components.map((component) => ({
    id: component.id,
    label: component.label,
    kind: component.kind,
    flowLMin: 0,
    pressureDropBar: component.kind === "pump" ? maxPressure : 0,
    detailAr: component.kind === "pump" ? "النظام مسدود — الضغط عند الحد الأقصى" : "لا يوجد تدفق (النظام مسدود)",
  }));
  const cylinders: HydraulicCylinderResult[] = network.cylinderGroups.map(({ component, group }) => {
    issues.push({ code: "CYLINDER_STALLED", messageAr: `الأسطوانة «${component.label}» متوقفة — النظام عند حد الضغط دون حركة` });
    return {
      id: component.id,
      label: component.label,
      state: "stalled" as const,
      flowLMin: 0,
      forceN: (pressures.get(group) ?? 0) * 1e5 * cylinderCapAreaM2(component.params.boreMm),
      velocityMmS: 0,
      requiredPressureBar: cylinderLoadPressureBar(component.params.loadForceN, component.params.boreMm),
      achievedPressureBar: pressures.get(group) ?? 0,
    };
  });
  return {
    status: "blocked",
    pumpOutletPressureBar: maxPressure,
    totalPumpFlowLMin: network.pumpGroups.reduce((sum, entry) => sum + entry.component.params.flowRateLMin, 0),
    totalHydraulicPowerKw: 0,
    nodes: network.groups.map((group) => ({ label: junctionLabel(network, group, labelOf), pressureBar: pressures.get(group) ?? 0 })),
    elements,
    cylinders,
    issues,
  };
}

/** Groups reachable from the pump outlets through conducting elements. */
function reachableFromPumps(network: PreparedNetwork): Set<string> {
  const adjacency = new Map<string, string[]>();
  for (const { component, fromGroup, toGroup } of network.twoTerminal) {
    if (component.kind === "directional-valve" && !component.params.open) continue;
    if (!adjacency.has(fromGroup)) adjacency.set(fromGroup, []);
    if (!adjacency.has(toGroup)) adjacency.set(toGroup, []);
    adjacency.get(fromGroup)?.push(toGroup);
    adjacency.get(toGroup)?.push(fromGroup);
  }
  const visited = new Set<string>();
  const queue = network.pumpGroups.map(({ group }) => group);
  while (queue.length > 0) {
    const group = queue.pop();
    if (group === undefined || visited.has(group)) continue;
    visited.add(group);
    for (const neighbor of adjacency.get(group) ?? []) {
      if (!visited.has(neighbor)) queue.push(neighbor);
    }
  }
  return visited;
}
