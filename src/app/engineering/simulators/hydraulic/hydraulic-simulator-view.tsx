"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { ArrowLeftRight, Gauge, MoveHorizontal, ShieldAlert, SlidersHorizontal, Minus } from "lucide-react";
import {
  cloneHydraulicPreset,
  HYDRAULIC_KIND_LABELS_AR,
  HYDRAULIC_PRESETS,
  serializeHydraulicCircuit,
  solveHydraulicCircuit,
  type HydraulicCircuitModel,
  type HydraulicComponent,
  type HydraulicComponentKind,
  type HydraulicSolveResult,
} from "@/domains/engineering/simulators/hydraulic";
import { HydraulicParamsPanel } from "./hydraulic-params";
import { HydraulicResults } from "./hydraulic-results";
import { SimulatorShell } from "../shared/simulator-shell";

const HydraulicCanvas = dynamic(() => import("./hydraulic-canvas").then((m) => m.HydraulicCanvas), { ssr: false });

/**
 * Hydraulic simulator page state (Wave W8-C): owns the canonical model,
 * runs the deterministic domain solver on demand, and streams live metric
 * badges back onto the canvas nodes.
 */
const ADD_BUTTONS: { kind: HydraulicComponentKind; labelAr: string; icon: typeof Gauge }[] = [
  { kind: "pump", labelAr: "مضخة", icon: Gauge },
  { kind: "relief-valve", labelAr: "صمام أمان", icon: ShieldAlert },
  { kind: "directional-valve", labelAr: "صمام توجيه", icon: ArrowLeftRight },
  { kind: "throttle-valve", labelAr: "صمام خنق", icon: SlidersHorizontal },
  { kind: "pipe", labelAr: "أنبوب", icon: Minus },
  { kind: "cylinder", labelAr: "أسطوانة", icon: MoveHorizontal },
];

const DEFAULT_PARAMS: Record<HydraulicComponentKind, HydraulicComponent["params"]> = {
  pump: { flowRateLMin: 30, maxPressureBar: 250 },
  "relief-valve": { setPressureBar: 150, resistanceBarPerLMin: 0.2 },
  "directional-valve": { open: true, areaMm2: 50 },
  "throttle-valve": { areaMm2: 5, dischargeCoefficient: 0.61 },
  pipe: { lengthM: 2, diameterMm: 12 },
  cylinder: { boreMm: 80, loadForceN: 40000 },
};

const ID_PREFIX: Record<HydraulicComponentKind, string> = {
  pump: "pump",
  "relief-valve": "rel",
  "directional-valve": "dv",
  "throttle-valve": "thr",
  pipe: "pipe",
  cylinder: "cyl",
};

export function HydraulicSimulatorView() {
  const [doc, setDoc] = React.useState(() => ({ model: cloneHydraulicPreset("basic-press"), version: 0 }));
  /** Free-edit model (drags/wires) tracked by ref — structural edits bump doc (W7 pattern). */
  const latestModelRef = React.useRef<HydraulicCircuitModel>(doc.model);
  const [presetKey, setPresetKey] = React.useState("basic-press");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<HydraulicSolveResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const bump = React.useCallback((model: HydraulicCircuitModel) => {
    latestModelRef.current = model;
    setDoc((current) => ({ model, version: current.version + 1 }));
    setResult(null);
    setError(null);
  }, []);

  const handleModelChange = React.useCallback((model: HydraulicCircuitModel) => {
    latestModelRef.current = model;
  }, []);

  const handlePresetChange = React.useCallback(
    (key: string) => {
      setPresetKey(key);
      setSelectedId(null);
      bump(cloneHydraulicPreset(key));
    },
    [bump],
  );

  const handleReset = React.useCallback(() => handlePresetChange(presetKey), [handlePresetChange, presetKey]);

  const handleAddComponent = React.useCallback(
    (kind: string) => {
      const componentKind = kind as HydraulicComponentKind;
      const model = doc.model;
      let serial = model.components.length + 1;
      let id = `${ID_PREFIX[componentKind]}-${serial}`;
      while (model.components.some((component) => component.id === id)) {
        serial += 1;
        id = `${ID_PREFIX[componentKind]}-${serial}`;
      }
      const component = {
        id,
        label: `${HYDRAULIC_KIND_LABELS_AR[componentKind]} ${serial}`,
        kind: componentKind,
        x: 80 + ((serial * 48) % 260),
        y: 60 + ((serial * 64) % 300),
        params: structuredClone(DEFAULT_PARAMS[componentKind]),
      } as HydraulicComponent;
      bump({ ...model, components: [...model.components, component] });
    },
    [bump, doc.model],
  );

  const handleUpdateParams = React.useCallback(
    (id: string, params: HydraulicComponent["params"]) => {
      bump({
        ...doc.model,
        components: doc.model.components.map((component) =>
          component.id === id ? ({ ...component, params } as HydraulicComponent) : component,
        ),
      });
    },
    [bump, doc.model],
  );

  const handleFluidChange = React.useCallback(
    (patch: { densityKgM3?: number; viscosityPaS?: number }) => {
      bump({ ...doc.model, ...patch });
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
      setResult(solveHydraulicCircuit(latestModelRef.current));
      setError(null);
    } catch (caught: unknown) {
      setResult(null);
      setError(caught instanceof Error ? caught.message : "خطأ غير متوقع أثناء الحل");
    }
  }, []);

  const handleExport = React.useCallback(() => {
    const blob = new Blob([serializeHydraulicCircuit(latestModelRef.current)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "m2y-hydraulic-circuit.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }, []);

  const badges = React.useMemo(() => {
    if (result) {
      const map: Record<string, string> = {};
      for (const element of result.elements) {
        map[element.id] = `${element.flowLMin.toFixed(1)} l/min · Δp ${element.pressureDropBar.toFixed(1)} bar`;
      }
      return map;
    }
    const map: Record<string, string> = {};
    for (const component of doc.model.components) {
      map[component.id] = defaultBadge(component);
    }
    return map;
  }, [result, doc.model]);

  const selected = doc.model.components.find((component) => component.id === selectedId) ?? null;

  return (
    <SimulatorShell
      badgeAr="محاكي الدوائر الهيدروليكية"
      titleAr="المحاكي الهيدروليكي التفاعلي"
      descriptionAr="ارسم دائرة هيدروليكية: مضخات وصمامات أمان وتوجيه وخنق وأنابيب وأسطوانات، ثم شغّل المحاكاة لرؤية الضغوط والتدفقات والقدرة الهيدروليكية وقوى الأسطوانات وسرعاتها — بحل شبكة ضغوط حتمي مسنود باختبارات مرجعية."
      presets={HYDRAULIC_PRESETS.map((preset) => ({ key: preset.key, labelAr: preset.labelAr }))}
      activePresetKey={presetKey}
      onPresetChange={handlePresetChange}
      addButtons={ADD_BUTTONS}
      onAddComponent={handleAddComponent}
      hintAr="اسحب من مخرج «ب» أي عنصر إلى مدخل «أ» لعنصر آخر لإنشاء خط تدفق. عودة الخزان ضمنية لعناصر المخرج الواحد (مضخة/صمام أمان/أسطوانة). حدد عنصراً لتعديل معاملاته."
      canvas={
        <HydraulicCanvas doc={doc} badges={badges} onModelChange={handleModelChange} onSelectionChange={setSelectedId} canvasLabel="لوحة الدائرة الهيدروليكية التفاعلية" />
      }
      paramsTitleAr="معاملات العنصر"
      paramsPanel={
        <HydraulicParamsPanel
          component={selected}
          model={doc.model}
          onUpdateParams={handleUpdateParams}
          onFluidChange={handleFluidChange}
          onDelete={handleDelete}
        />
      }
      results={<HydraulicResults result={result} error={error} />}
      onRun={handleRun}
      onExport={handleExport}
      onReset={handleReset}
    />
  );
}

function defaultBadge(component: HydraulicComponent): string {
  switch (component.kind) {
    case "pump":
      return `${component.params.flowRateLMin} l/min`;
    case "relief-valve":
      return `${component.params.setPressureBar} bar`;
    case "directional-valve":
      return component.params.open ? "مفتوح" : "مسدود";
    case "throttle-valve":
      return `${component.params.areaMm2} mm²`;
    case "pipe":
      return `L ${component.params.lengthM} m · D ${component.params.diameterMm} mm`;
    case "cylinder":
      return `${(component.params.loadForceN / 1000).toFixed(0)} kN`;
  }
}
