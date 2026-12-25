/**
 * Canonical deterministic DC circuit solver (Wave W8-C).
 * Modified Nodal Analysis (MNA) over the wired terminal graph:
 *  - wires merge terminals into electrical nodes (union-find);
 *  - resistors/loads stamp conductances, voltage sources and closed switches
 *    stamp branch-current unknowns;
 *  - every isolated island is grounded once (dangling branches read zero);
 *  - open circuits solve to zero current and an explicit "open-circuit"
 *    status; shorts and contradictory sources are explicit errors.
 * No randomness, no iteration heuristics — same input always yields the same
 * numbers (Constitution §11.6).
 */
import { DisjointSet } from "../shared/graph";
import { SimulatorError, type SimulatorIssue } from "../shared/issues";
import { LinearSystemError, solveLinearSystem } from "../shared/linalg";
import type {
  ElectricalCircuitModel,
  ElectricalComponent,
  ElectricalSolveResult,
  ElectricalTerminal,
  LoadParams,
} from "./types";

const MAX_COMPONENTS = 40;
const MAX_WIRES = 80;
const ZERO_CURRENT_A = 1e-9;

export function loadResistanceOhms(params: LoadParams): number {
  return (params.ratedVoltage * params.ratedVoltage) / params.ratedPower;
}

export function loadMaxCurrentA(params: LoadParams): number {
  return params.ratedPower / params.ratedVoltage;
}

function requireFiniteRange(nameAr: string, value: number, min: number, max: number): void {
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new SimulatorError("BAD_PARAM", `قيمة غير صالحة لـ ${nameAr}: المسموح بين ${min} و ${max}`);
  }
}

function resistanceOf(component: ElectricalComponent): number {
  if (component.kind === "resistor") return component.params.resistance;
  if (component.kind === "load") return loadResistanceOhms(component.params);
  return 0;
}

function maxCurrentOf(component: ElectricalComponent): number | null {
  if (component.kind === "resistor") return component.params.maxCurrent;
  if (component.kind === "load") return loadMaxCurrentA(component.params);
  if (component.kind === "voltage-source") return component.params.maxCurrent;
  return null;
}

export function validateElectricalCircuit(model: ElectricalCircuitModel): void {
  if (model.components.length === 0) {
    throw new SimulatorError("EMPTY_CIRCUIT", "الدائرة فارغة — أضف مكونات وأسلاكاً قبل التشغيل");
  }
  if (model.components.length > MAX_COMPONENTS || model.wires.length > MAX_WIRES) {
    throw new SimulatorError("TOO_LARGE", `الحد الأقصى ${MAX_COMPONENTS} مكوناً و ${MAX_WIRES} سلكاً`);
  }
  const ids = new Set<string>();
  const terminals = new Set<string>();
  for (const component of model.components) {
    if (ids.has(component.id)) throw new SimulatorError("DUPLICATE_ID", `معرّف مكرر: ${component.id}`);
    ids.add(component.id);
    for (const terminal of ["a", "b"] as const) terminals.add(`${component.id}#${terminal}`);
    if (component.kind === "voltage-source") {
      requireFiniteRange("جهد المصدر (V)", component.params.voltage, 0.1, 1000);
      requireFiniteRange("حد تيار المصدر (A)", component.params.maxCurrent, 0.001, 1000);
    } else if (component.kind === "resistor") {
      requireFiniteRange("مقاومة (Ω)", component.params.resistance, 0.1, 1e6);
      requireFiniteRange("حد التيار (A)", component.params.maxCurrent, 0.001, 1000);
    } else if (component.kind === "load") {
      requireFiniteRange("الجهد المقنن (V)", component.params.ratedVoltage, 1, 1000);
      requireFiniteRange("القدرة المقننة (W)", component.params.ratedPower, 0.1, 100000);
    }
  }
  for (const wire of model.wires) {
    if (!ids.has(wire.fromComponentId) || !ids.has(wire.toComponentId)) {
      throw new SimulatorError("BAD_WIRE", "سلك يشير إلى مكون غير موجود");
    }
    if (!terminals.has(`${wire.fromComponentId}#${wire.fromTerminal}`) || !terminals.has(`${wire.toComponentId}#${wire.toTerminal}`)) {
      throw new SimulatorError("BAD_WIRE", "سلك يشير إلى طرف غير موجود");
    }
  }
  if (!model.components.some((component) => component.kind === "voltage-source")) {
    throw new SimulatorError("NO_SOURCE", "لا يوجد مصدر جهد — أضف مصدراً لتشغيل المحاكاة");
  }
}

function terminalKey(componentId: string, terminal: ElectricalTerminal): string {
  return `${componentId}#${terminal}`;
}

export function solveElectricalCircuit(model: ElectricalCircuitModel): ElectricalSolveResult {
  validateElectricalCircuit(model);

  // 1. Wires merge terminals into electrical node groups.
  const wireSet = new DisjointSet();
  for (const component of model.components) {
    wireSet.find(terminalKey(component.id, "a"));
    wireSet.find(terminalKey(component.id, "b"));
  }
  for (const wire of model.wires) {
    wireSet.union(terminalKey(wire.fromComponentId, wire.fromTerminal), terminalKey(wire.toComponentId, wire.toTerminal));
  }

  const groupOf = (componentId: string, terminal: ElectricalTerminal) => wireSet.find(terminalKey(componentId, terminal));

  // Short-circuit guard: source terminals bridged purely by wires.
  for (const component of model.components) {
    if (component.kind !== "voltage-source") continue;
    if (groupOf(component.id, "a") === groupOf(component.id, "b") && component.params.voltage !== 0) {
      throw new SimulatorError("SHORT_CIRCUIT", "قصر ماس كهربائي: أطراف المصدر متصلتان بأسلاك مباشرة دون أي مقاومة");
    }
  }

  // 2. Islands over conducting elements (everything except open switches).
  //    Every wire group belongs to exactly one island (isolated open-switch
  //    terminals form singleton islands and still get grounded).
  const islandSet = new DisjointSet();
  for (const component of model.components) {
    if (component.kind === "switch" && !component.params.closed) continue;
    islandSet.union(groupOf(component.id, "a"), groupOf(component.id, "b"));
  }

  // 3. Ground the "b" terminal of the first source in each sourced island;
  //    sourceless islands ground their lexicographically-first group.
  const allGroupsSorted = [...wireSet.groups().keys()].sort();
  const groundedGroups = new Set<string>();
  const islandLabels = [...new Set(allGroupsSorted.map((group) => islandSet.find(group)))].sort();
  for (const island of islandLabels) {
    const islandGroups = allGroupsSorted.filter((group) => islandSet.find(group) === island);
    const firstSource = model.components
      .filter((component) => component.kind === "voltage-source")
      .filter(
        (component) =>
          islandSet.find(groupOf(component.id, "a")) === island || islandSet.find(groupOf(component.id, "b")) === island,
      )
      .sort((a, b) => a.id.localeCompare(b.id))[0];
    // Terminal "b" is the source's + pole (canvas output handle); the "a"
    // (−) terminal is the reference node of a sourced island.
    groundedGroups.add(firstSource ? groupOf(firstSource.id, "a") : islandGroups[0]);
  }

  // 4. Node + branch numbering for MNA.
  const allGroups = allGroupsSorted;
  const nodeIndex = new Map<string, number>();
  let nextNode = 1;
  for (const group of allGroups) {
    if (!groundedGroups.has(group)) {
      nodeIndex.set(group, nextNode);
      nextNode += 1;
    }
  }
  const nodeCount = nextNode - 1;
  const nodeOf = (componentId: string, terminal: ElectricalTerminal): number => {
    const group = groupOf(componentId, terminal);
    return groundedGroups.has(group) ? 0 : (nodeIndex.get(group) ?? 0);
  };

  const branches = model.components
    .filter((c) => c.kind === "voltage-source" || (c.kind === "switch" && c.params.closed))
    .sort((a, b) => a.id.localeCompare(b.id));
  const branchIndex = new Map<string, number>();
  branches.forEach((component, index) => branchIndex.set(component.id, index));
  const size = nodeCount + branches.length;

  if (size === 0) {
    throw new SimulatorError("INVALID_CIRCUIT", "دائرة غير قابلة للحل: لا توجد عقد فعلية");
  }

  // 5. MNA stamps.
  const matrix: number[][] = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const rhs = new Array<number>(size).fill(0);
  for (const component of model.components) {
    if (component.kind === "resistor" || component.kind === "load") {
      const conductance = 1 / resistanceOf(component);
      const i = nodeOf(component.id, "a");
      const j = nodeOf(component.id, "b");
      if (i === j) continue; // bypassed element
      if (i > 0) matrix[i - 1][i - 1] += conductance;
      if (j > 0) matrix[j - 1][j - 1] += conductance;
      if (i > 0 && j > 0) {
        matrix[i - 1][j - 1] -= conductance;
        matrix[j - 1][i - 1] -= conductance;
      }
    } else if (component.kind === "voltage-source" || (component.kind === "switch" && component.params.closed)) {
      // Element current flows a → b through the element: terminal "b" is the
      // + pole for sources (canvas output handle), 0 V for closed switches.
      const k = nodeCount + (branchIndex.get(component.id) ?? 0);
      const i = nodeOf(component.id, "a");
      const j = nodeOf(component.id, "b");
      if (i > 0) matrix[i - 1][k] += 1;
      if (j > 0) matrix[j - 1][k] -= 1;
      if (j > 0) matrix[k][j - 1] += 1;
      if (i > 0) matrix[k][i - 1] -= 1;
      rhs[k] = component.kind === "voltage-source" ? component.params.voltage : 0;
    }
  }

  // 6. Solve (singular matrices = contradictory sources or zero-ohm loops).
  let solution: number[];
  try {
    solution = solveLinearSystem(matrix, rhs);
  } catch (error) {
    if (error instanceof LinearSystemError) {
      throw new SimulatorError(
        "INVALID_CIRCUIT",
        "تعذر حل الدائرة: تحقق من اكتمال المسارات، وخلوّها من القصر أو مصادر متوازية متعارضة",
      );
    }
    throw error;
  }

  const groupVoltage = new Map<string, number>();
  for (const group of allGroups) {
    const index = groundedGroups.has(group) ? 0 : nodeIndex.get(group) ?? 0;
    groupVoltage.set(group, index === 0 ? 0 : solution[index - 1]);
  }

  // 7. Element results.
  const elementResults = model.components.map((component) => {
    const voltageDrop = Math.abs(
      (groupVoltage.get(groupOf(component.id, "a")) ?? 0) - (groupVoltage.get(groupOf(component.id, "b")) ?? 0),
    );
    if (component.kind === "voltage-source" || (component.kind === "switch" && component.params.closed)) {
      const branchCurrent = solution[nodeCount + (branchIndex.get(component.id) ?? 0)];
      if (component.kind === "voltage-source") {
        return {
          id: component.id,
          label: component.label,
          kind: component.kind,
          currentA: branchCurrent,
          voltageDropV: component.params.voltage,
          powerW: component.params.voltage * branchCurrent,
          detailAr: "التيار الخارج من الطرف الموجب",
        };
      }
      return {
        id: component.id,
        label: component.label,
        kind: component.kind,
        currentA: branchCurrent,
        voltageDropV: voltageDrop,
        powerW: Math.abs(branchCurrent) * voltageDrop,
        detailAr: "مفتاح مغلق (موصل)",
      };
    }
    if (component.kind === "switch") {
      return {
        id: component.id,
        label: component.label,
        kind: component.kind,
        currentA: 0,
        voltageDropV: voltageDrop,
        powerW: 0,
        detailAr: "مفتاح مفتوح (العزل)",
      };
    }
    const resistance = resistanceOf(component);
    const current =
      ((groupVoltage.get(groupOf(component.id, "a")) ?? 0) - (groupVoltage.get(groupOf(component.id, "b")) ?? 0)) / resistance;
    const detailAr = component.kind === "load" ? `حمل: ${component.params.ratedVoltage}V / ${component.params.ratedPower}W` : `المقاومة ${resistance} Ω`;
    return {
      id: component.id,
      label: component.label,
      kind: component.kind,
      currentA: current,
      voltageDropV: voltageDrop,
      powerW: current * current * resistance,
      detailAr,
    };
  });

  // 8. Status, equivalent resistance, warnings.
  const sourceResults = elementResults.filter((element) => element.kind === "voltage-source");
  const openCircuit = sourceResults.every((element) => Math.abs(element.currentA) < ZERO_CURRENT_A);
  const issues: SimulatorIssue[] = [];
  if (openCircuit) {
    issues.push({
      code: "OPEN_CIRCUIT",
      messageAr: "دائرة مفتوحة: لا يمر تيار — تحقق من إغلاق المفاتيح واكتمال مسار العودة إلى المصدر",
    });
  }
  for (const component of model.components) {
    const limit = maxCurrentOf(component);
    const result = elementResults.find((element) => element.id === component.id);
    if (!limit || !result) continue;
    if (Math.abs(result.currentA) > limit) {
      issues.push({
        code: "OVERCURRENT",
        messageAr: `تجاوز حد التيار (${limit} A) في «${component.label}»: ${Math.abs(result.currentA).toFixed(3)} A`,
      });
    }
  }
  if (model.components.filter((component) => component.kind === "voltage-source").length > 1) {
    issues.push({ code: "MULTI_SOURCE", messageAr: "أكثر من مصدر جهد: المقاومة المكافئة تُحسب لمصدر مفرد فقط" });
  }

  const singleSource = sourceResults.length === 1 ? model.components.find((c) => c.kind === "voltage-source") : undefined;
  const equivalentResistanceOhms =
    singleSource && !openCircuit && Math.abs(sourceResults[0].currentA) > ZERO_CURRENT_A
      ? singleSource.params.voltage / Math.abs(sourceResults[0].currentA)
      : null;

  const nodeResults = [...wireSet.groups().entries()].map(([group, members]) => ({
    label: members
      .slice(0, 3)
      .map((key) => {
        const [componentId, terminal] = key.split("#");
        const component = model.components.find((c) => c.id === componentId);
        return `${component?.label ?? componentId}.${terminal === "a" ? "أ" : "ب"}`;
      })
      .join(" · "),
    voltageV: groupVoltage.get(group) ?? 0,
  }));

  return {
    status: openCircuit ? "open-circuit" : "solved",
    equivalentResistanceOhms,
    totalDeliveredPowerW: sourceResults.reduce((sum, element) => sum + element.powerW, 0),
    nodes: nodeResults,
    elements: elementResults,
    issues,
  };
}
