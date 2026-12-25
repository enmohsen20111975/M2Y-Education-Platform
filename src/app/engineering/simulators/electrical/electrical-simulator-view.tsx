"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { BatteryCharging, Lightbulb, Spline, ToggleLeft } from "lucide-react";
import {
  cloneElectricalPreset,
  ELECTRICAL_KIND_LABELS_AR,
  ELECTRICAL_PRESETS,
  serializeElectricalCircuit,
  solveElectricalCircuit,
  type ElectricalCircuitModel,
  type ElectricalComponent,
  type ElectricalComponentKind,
  type ElectricalSolveResult,
} from "@/domains/engineering/simulators/electrical";
import { ElectricalParamsPanel } from "./electrical-params";
import { ElectricalResults } from "./electrical-results";
import { SimulatorShell } from "../shared/simulator-shell";

const ElectricalCanvas = dynamic(() => import("./electrical-canvas").then((m) => m.ElectricalCanvas), { ssr: false });

/**
 * Electrical simulator page state (Wave W8-C): owns the canonical model,
 * runs the deterministic domain solver on demand, and streams live metric
 * badges back onto the canvas nodes.
 */
const ADD_BUTTONS: { kind: ElectricalComponentKind; labelAr: string; icon: typeof BatteryCharging }[] = [
  { kind: "voltage-source", labelAr: "مصدر جهد", icon: BatteryCharging },
  { kind: "resistor", labelAr: "مقاومة", icon: Spline },
  { kind: "load", labelAr: "حمل", icon: Lightbulb },
  { kind: "switch", labelAr: "مفتاح", icon: ToggleLeft },
];

const DEFAULT_PARAMS: Record<ElectricalComponentKind, ElectricalComponent["params"]> = {
  "voltage-source": { voltage: 24, maxCurrent: 10 },
  resistor: { resistance: 100, maxCurrent: 5 },
  load: { ratedVoltage: 24, ratedPower: 100 },
  switch: { closed: true },
};

const ID_PREFIX: Record<ElectricalComponentKind, string> = {
  "voltage-source": "src",
  resistor: "res",
  load: "load",
  switch: "sw",
};

export function ElectricalSimulatorView() {
  const [doc, setDoc] = React.useState(() => ({ model: cloneElectricalPreset("voltage-divider"), version: 0 }));
  /** Free-edit model (drags/wires) tracked by ref — structural edits bump doc (W7 pattern). */
  const latestModelRef = React.useRef<ElectricalCircuitModel>(doc.model);
  const [presetKey, setPresetKey] = React.useState("voltage-divider");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<ElectricalSolveResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const bump = React.useCallback((model: ElectricalCircuitModel) => {
    latestModelRef.current = model;
    setDoc((current) => ({ model, version: current.version + 1 }));
    setResult(null);
    setError(null);
  }, []);

  const handleModelChange = React.useCallback((model: ElectricalCircuitModel) => {
    latestModelRef.current = model;
  }, []);

  const handlePresetChange = React.useCallback(
    (key: string) => {
      setPresetKey(key);
      setSelectedId(null);
      bump(cloneElectricalPreset(key));
    },
    [bump],
  );

  const handleReset = React.useCallback(() => handlePresetChange(presetKey), [handlePresetChange, presetKey]);

  const handleAddComponent = React.useCallback(
    (kind: string) => {
      const componentKind = kind as ElectricalComponentKind;
      const model = doc.model;
      let serial = model.components.length + 1;
      let id = `${ID_PREFIX[componentKind]}-${serial}`;
      while (model.components.some((component) => component.id === id)) {
        serial += 1;
        id = `${ID_PREFIX[componentKind]}-${serial}`;
      }
      const component = {
        id,
        label: `${ELECTRICAL_KIND_LABELS_AR[componentKind]} ${serial}`,
        kind: componentKind,
        x: 80 + ((serial * 48) % 240),
        y: 60 + ((serial * 64) % 280),
        params: structuredClone(DEFAULT_PARAMS[componentKind]),
      } as ElectricalComponent;
      bump({ ...model, components: [...model.components, component] });
    },
    [bump, doc.model],
  );

  const handleUpdateParams = React.useCallback(
    (id: string, params: ElectricalComponent["params"]) => {
      bump({
        ...doc.model,
        components: doc.model.components.map((component) =>
          component.id === id ? ({ ...component, params } as ElectricalComponent) : component,
        ),
      });
    },
    [bump, doc.model],
  );

  const handleDelete = React.useCallback(
    (id: string) => {
      bump({
        ...doc.model,
        components: doc.model.components.filter((component) => component.id !== id),
        wires: doc.model.wires.filter((wire) => wire.fromComponentId !== id && wire.toComponentId !== id),
      });
      setSelectedId(null);
    },
    [bump, doc.model],
  );

  const handleRun = React.useCallback(() => {
    try {
      setResult(solveElectricalCircuit(latestModelRef.current));
      setError(null);
    } catch (caught: unknown) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "خطأ غير متوقع أثناء الحل");
    }
  }, []);

  const handleExport = React.useCallback(() => {
    const blob = new Blob([serializeElectricalCircuit(latestModelRef.current)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "m2y-electrical-circuit.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }, []);

  const badges = React.useMemo(() => {
    if (result) {
      const map: Record<string, string> = {};
      for (const element of result.elements) {
        map[element.id] = `${element.currentA.toFixed(2)} A · ΔV ${element.voltageDropV.toFixed(1)} V`;
      }
      return map;
    }
    const map: Record<string, string> = {};
    for (const component of doc.model.components) {
      if (component.kind === "switch") map[component.id] = component.params.closed ? "مغلق" : "مفتوح";
      else if (component.kind === "voltage-source") map[component.id] = `${component.params.voltage} V`;
      else if (component.kind === "resistor") map[component.id] = `${component.params.resistance} Ω`;
      else if (component.kind === "load") map[component.id] = `${component.params.ratedPower} W`;
    }
    return map;
  }, [result, doc.model]);

  const selected = doc.model.components.find((component) => component.id === selectedId) ?? null;

  return (
    <SimulatorShell
      badgeAr="محاكي الدوائر الكهربائية DC"
      titleAr="المحاكي الكهربائي التفاعلي"
      descriptionAr="ارسم دائرة كهربائية حقيقية على اللوحة: مصادر جهد ومقاومات وأحمال ومفاتيح، ثم شغّل المحاكاة لرؤية التيارات والجهود والقدرات ومقاومة الدائرة المكافئة — بحل MNA حتمي مسنود باختبارات مرجعية."
      presets={ELECTRICAL_PRESETS.map((preset) => ({ key: preset.key, labelAr: preset.labelAr }))}
      activePresetKey={presetKey}
      onPresetChange={handlePresetChange}
      addButtons={ADD_BUTTONS}
      onAddComponent={handleAddComponent}
      hintAr="اسحب من الطرف الأيمن «ب» لأي عنصر إلى الطرف الأيسر «أ» لعنصر آخر لإنشاء سلك. حدد عنصراً لتعديل معاملاته، ويمكن الحذف بزر Backspace أو من لوحة المعاملات."
      canvas={
        <ElectricalCanvas doc={doc} badges={badges} onModelChange={handleModelChange} onSelectionChange={setSelectedId} canvasLabel="لوحة الدائرة الكهربائية التفاعلية" />
      }
      paramsTitleAr="معاملات العنصر"
      paramsPanel={<ElectricalParamsPanel component={selected} onUpdateParams={handleUpdateParams} onDelete={handleDelete} />}
      results={<ElectricalResults result={result} error={error} />}
      onRun={handleRun}
      onExport={handleExport}
      onReset={handleReset}
    />
  );
}
