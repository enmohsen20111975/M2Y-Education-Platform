import { describe, expect, it } from "vitest";
import {
  captureSample,
  createPlcMemory,
  createWaveformRecorder,
  findPreset,
  isValidAddress,
  normalizeAddress,
  PLC_PRESETS,
  resetWaveform,
  scanCycle,
  presetWatchSignals,
  type LadderProgram,
  type PlcMemory,
} from "@/domains/engineering/simulators/plc";
import {
  BREAKERS_CATALOG,
  filterBreakers,
  findBreakerById,
  listBreakerBrands,
  listBreakerCurves,
  listBreakerTypes,
  MOTORS_CATALOG,
  filterMotors,
  findMotorById,
  recommendMotorsForLoad,
} from "@/domains/engineering/simulators/catalogs";
import {
  COMPONENT_GLOSSARY,
  evaluateLessonInteractive,
  findLesson,
  TRAINING_LESSONS,
} from "@/domains/engineering/simulators/hydraulic-training";

/**
 * Wave SIM-PLC-ARMY verification: PLC scan cycles & seal-in latch, TON/TOF
 * timers, CTU counter, all 5 industrial presets, waveform capture, real
 * catalogs extracted from the staged reference, and training-module integrity.
 */

const DT = 50; // simulated scan period (ms)

function runScans(
  program: LadderProgram,
  memory: PlcMemory,
  inputsFor: (scan: number) => Record<string, boolean>,
  count: number,
): Record<string, boolean> {
  let outputs: Record<string, boolean> = {};
  for (let index = 0; index < count; index += 1) {
    outputs = scanCycle(program, memory, inputsFor(index), DT);
  }
  return outputs;
}

function presetMemory(id: string): { program: LadderProgram; memory: PlcMemory } {
  const preset = findPreset(id);
  return { program: preset.program, memory: createPlcMemory() };
}

describe("PLC engine: scan cycle & contacts", () => {
  it("copies inputs into memory and drives an OTE coil through XIC/XIO", () => {
    const program: LadderProgram = {
      id: "p",
      nameAr: "p",
      descriptionAr: "p",
      rungs: [
        {
          id: "R1",
          elements: [
            { kind: "contact", mode: "xic", address: "I0.0" },
            { kind: "contact", mode: "xio", address: "I0.1" },
            { kind: "coil", mode: "ote", address: "Q0.0" },
          ],
        },
      ],
    };
    const memory = createPlcMemory();
    const on = scanCycle(program, memory, { "I0.0": true, "I0.1": false }, DT);
    expect(on["Q0.0"]).toBe(true);
    expect(memory.inputs["I0.0"]).toBe(true);
    const blocked = scanCycle(program, memory, { "I0.0": true, "I0.1": true }, DT);
    expect(blocked["Q0.0"]).toBe(false);
    const off = scanCycle(program, memory, { "I0.0": false, "I0.1": false }, DT);
    expect(off["Q0.0"]).toBe(false);
  });

  it("validates and normalizes addresses loudly", () => {
    expect(isValidAddress("I0.7")).toBe(true);
    expect(isValidAddress("Q1.3")).toBe(true);
    expect(isValidAddress("T7")).toBe(true);
    expect(isValidAddress("C0")).toBe(true);
    expect(isValidAddress("X9.9")).toBe(false);
    expect(normalizeAddress("M0.4")).toBe("M0.4");
    expect(() => normalizeAddress("Q0.9")).toThrow();
  });
});

describe("preset 1: start/stop seal-in latch", () => {
  it("latches on a start pulse and breaks with stop", () => {
    const { program, memory } = presetMemory("start-stop-latch");
    runScans(program, memory, () => ({ "I0.0": true }), 1);
    expect(memory.outputs["Q0.0"]).toBe(true);
    // Release the momentary start button — the seal-in branch must hold.
    runScans(program, memory, () => ({}), 5);
    expect(memory.outputs["Q0.0"]).toBe(true);
    // Stop breaks the latch even while start is pressed again.
    runScans(program, memory, () => ({ "I0.0": true, "I0.1": true }), 3);
    expect(memory.outputs["Q0.0"]).toBe(false);
    runScans(program, memory, () => ({}), 2);
    expect(memory.outputs["Q0.0"]).toBe(false);
  });
});

describe("preset 2: motor star-delta timer", () => {
  it("runs star until TON completes then switches to delta", () => {
    const { program, memory } = presetMemory("star-delta");
    runScans(program, memory, () => ({ "I0.0": true }), 1);
    // After 1s the timer is still timing: star ON, delta OFF.
    runScans(program, memory, () => ({}), 19); // +19 × 50ms = 1000ms total
    expect(memory.timers["T0"].accumulatedMs).toBe(1000);
    expect(memory.outputs["Q0.0"]).toBe(true);
    expect(memory.outputs["Q0.1"]).toBe(false);
    // Cross the 3s preset: star drops, delta picks up.
    runScans(program, memory, () => ({}), 50); // total ≥ 3500ms
    expect(memory.timers["T0"].done).toBe(true);
    expect(memory.outputs["Q0.0"]).toBe(false);
    expect(memory.outputs["Q0.1"]).toBe(true);
    // Stop unlatches the run command; delta drops on the next scan.
    runScans(program, memory, () => ({ "I0.1": true }), 2);
    expect(memory.memory["M0.0"]).toBe(false);
    expect(memory.outputs["Q0.1"]).toBe(false);
  });
});

describe("preset 3: conveyor bottle counter (CTU)", () => {
  it("counts 12 rising edges, lights done lamp and resets manually", () => {
    const { program, memory } = presetMemory("conveyor-counter");
    let toggle = false;
    const inputsFor = (): Record<string, boolean> => {
      toggle = !toggle; // one pulse every 2 scans
      return toggle ? { "I0.2": true } : {};
    };
    runScans(program, memory, inputsFor, 24);
    expect(memory.counters["C0"].accumulated).toBe(12);
    expect(memory.counters["C0"].done).toBe(true);
    expect(memory.outputs["Q0.2"]).toBe(true);
    // Reset pulse clears the counter and the done lamp on the next scan.
    runScans(program, memory, () => ({ "I0.3": true }), 1);
    expect(memory.counters["C0"].accumulated).toBe(0);
    runScans(program, memory, () => ({}), 1);
    expect(memory.outputs["Q0.2"]).toBe(false);
  });

  it("counts one rising edge per pulse — holding the sensor does not recount", () => {
    const { program, memory } = presetMemory("conveyor-counter");
    // Holding the sensor ON through several scans counts exactly once.
    runScans(program, memory, () => ({ "I0.2": true }), 4);
    expect(memory.counters["C0"].accumulated).toBe(1);
    // Release, then a new bottle passes — a legitimate second pulse.
    runScans(program, memory, () => ({}), 1);
    runScans(program, memory, () => ({ "I0.2": true }), 1);
    expect(memory.counters["C0"].accumulated).toBe(2);
  });
});

describe("preset 4: tank level auto-pump", () => {
  it("pumps between the low/high sensors with hysteresis latch", () => {
    const { program, memory } = presetMemory("tank-auto-pump");
    runScans(program, memory, () => ({ "I0.4": true }), 2);
    expect(memory.memory["M0.1"]).toBe(true);
    expect(memory.outputs["Q0.3"]).toBe(true);
    // Low sensor releases but the seal holds the pump.
    runScans(program, memory, () => ({}), 3);
    expect(memory.outputs["Q0.3"]).toBe(true);
    // High sensor cuts the pump and opens the drain valve.
    runScans(program, memory, () => ({ "I0.5": true }), 2);
    expect(memory.outputs["Q0.3"]).toBe(false);
    expect(memory.outputs["Q0.4"]).toBe(true);
  });
});

describe("preset 5: safety interlock E-Stop", () => {
  it("enables only with healthy E-stop and closed guard", () => {
    const { program, memory } = presetMemory("estop-interlock");
    runScans(program, memory, () => ({ "I0.7": true }), 2);
    expect(memory.outputs["Q0.5"]).toBe(true);
    expect(memory.outputs["Q0.6"]).toBe(false);
    // Pressing E-stop kills the enable and lights the fault lamp immediately.
    runScans(program, memory, () => ({ "I0.6": true, "I0.7": true }), 1);
    expect(memory.outputs["Q0.5"]).toBe(false);
    expect(memory.outputs["Q0.6"]).toBe(true);
  });
});

describe("TOF timer (engine-level)", () => {
  it("holds done after power drop for the preset delay", () => {
    const program: LadderProgram = {
      id: "tof",
      nameAr: "tof",
      descriptionAr: "tof",
      rungs: [
        {
          id: "R1",
          elements: [
            { kind: "contact", mode: "xic", address: "I0.0" },
            { kind: "timer", mode: "tof", address: "T0", presetMs: 200 },
          ],
        },
        {
          id: "R2",
          elements: [
            { kind: "contact", mode: "xic", address: "T0" },
            { kind: "coil", mode: "ote", address: "Q0.1" },
          ],
        },
      ],
    };
    const memory = createPlcMemory();
    runScans(program, memory, () => ({ "I0.0": true }), 2);
    expect(memory.timers["T0"].done).toBe(true);
    expect(memory.outputs["Q0.1"]).toBe(true);
    runScans(program, memory, () => ({}), 2); // 100ms after drop — still done
    expect(memory.timers["T0"].accumulatedMs).toBe(100);
    expect(memory.timers["T0"].done).toBe(true);
    expect(memory.outputs["Q0.1"]).toBe(true);
    runScans(program, memory, () => ({}), 3); // past 200ms — done drops
    expect(memory.timers["T0"].done).toBe(false);
    expect(memory.outputs["Q0.1"]).toBe(false);
  });
});

describe("waveform recorder", () => {
  it("captures watched bits into a rolling capacity window", () => {
    const preset = findPreset("start-stop-latch");
    const memory = createPlcMemory();
    const recorder = createWaveformRecorder(presetWatchSignals(preset), 4);
    const program = preset.program;
    let on = false;
    for (let scan = 1; scan <= 10; scan += 1) {
      on = scan % 2 === 0;
      scanCycle(program, memory, { "I0.0": on }, DT);
      captureSample(recorder, memory, scan, DT);
    }
    expect(recorder.samples.length).toBe(4); // rolled past capacity
    expect(recorder.totalMs).toBe(10 * DT);
    const last = recorder.samples[recorder.samples.length - 1];
    expect(last.scan).toBe(10);
    expect(last.bits["Q0.0"]).toBe(true);
    resetWaveform(recorder);
    expect(recorder.samples.length).toBe(0);
    expect(recorder.totalMs).toBe(0);
  });

  it("exposes the watched signals of every preset as inputs+outputs", () => {
    for (const preset of PLC_PRESETS) {
      expect(presetWatchSignals(preset).length).toBe(preset.inputs.length + preset.outputs.length);
    }
  });
});

describe("breakers catalog (real staged reference data)", () => {
  it("carries the curated normalized subset with full facet coverage", () => {
    expect(BREAKERS_CATALOG.length).toBe(30);
    expect(listBreakerTypes()).toEqual(["ACB", "MCB", "MCCB", "MP", "RCBO"]);
    expect(listBreakerCurves()).toEqual(["Adjustable", "B", "C", "D", "K", "Motor Protector", "Z"]);
    expect(listBreakerBrands()).toEqual(["ABB", "Eaton", "Legrand", "Schneider Electric", "Siemens", "WEG"]);
  });

  it("finds a real unit with its exact staged specs", () => {
    const weg = findBreakerById("MCB001");
    expect(weg).toBeDefined();
    expect(weg?.brand).toBe("WEG");
    expect(weg?.model).toBe("MDW Z50");
    expect(weg?.ratedCurrentA).toBe(50);
    expect(weg?.poles).toBe(4);
    expect(weg?.tripCurve).toBe("Z");
    expect(weg?.magneticTripX).toEqual([2, 3]);
    expect(weg?.standard).toBe("IEC 60898-1");
  });

  it("filters by type, curve, query and limits (AND semantics)", () => {
    const mccbs = filterBreakers({ types: ["MCCB"] });
    expect(mccbs.length).toBeGreaterThan(0);
    for (const spec of mccbs) expect(spec.type).toBe("MCCB");
    const zCurve = filterBreakers({ curves: ["Z"] });
    for (const spec of zCurve) expect(spec.tripCurve).toBe("Z");
    const siemens = filterBreakers({ query: "siemens" });
    for (const spec of siemens) expect(spec.brand).toBe("Siemens");
    const small = filterBreakers({ maxRatedCurrentA: 63 });
    for (const spec of small) expect((spec.ratedCurrentA ?? Infinity) <= 63).toBe(true);
    const fourPole = filterBreakers({ minPoles: 4 });
    for (const spec of fourPole) expect((spec.poles ?? 0) >= 4).toBe(true);
    const sturdy = filterBreakers({ minBreakingCapacityKa: 35 });
    for (const spec of sturdy) expect((spec.breakingCapacityKa ?? 0) >= 35).toBe(true);
    expect(filterBreakers({ query: "لا يوجد" })).toEqual([]);
  });
});

describe("motors catalog (all 15 staged units)", () => {
  it("carries every staged motor and finds them by id", () => {
    expect(MOTORS_CATALOG.length).toBe(15);
    const first = MOTORS_CATALOG[0];
    expect(findMotorById(first.id)?.model).toBe(first.model);
    expect(findMotorById("nonexistent")).toBeUndefined();
  });

  it("recommends motors above the load with 10% margin, efficiency-sorted", () => {
    const suggestions = recommendMotorsForLoad(7.5);
    expect(suggestions.length).toBeGreaterThan(0);
    for (let index = 0; index < suggestions.length; index += 1) {
      expect((suggestions[index].ratedPowerKw ?? -1)).toBeGreaterThanOrEqual(7.5 * 1.1 - 1e-9);
      if (index > 0) {
        expect(suggestions[index - 1].efficiencyPercent ?? 0).toBeGreaterThanOrEqual(
          suggestions[index].efficiencyPercent ?? 0,
        );
      }
    }
  });

  it("filters by brand query (same haystack as the helper)", () => {
    const list = filterMotors({ query: "" });
    expect(list.length).toBe(15);
    const brand = MOTORS_CATALOG[0].brand;
    for (const spec of filterMotors({ query: brand })) {
      expect(spec.brand).toBe(brand);
    }
  });
});

describe("interactive training modules", () => {
  it("exposes 12 bilingual lessons with unique ids and teaching order", () => {
    expect(TRAINING_LESSONS.length).toBe(12);
    const ids = new Set(TRAINING_LESSONS.map((lesson) => lesson.id));
    expect(ids.size).toBe(12);
    TRAINING_LESSONS.forEach((lesson, index) => {
      expect(lesson.order).toBe(index + 1);
      expect(lesson.titleAr.length).toBeGreaterThan(4);
      expect(lesson.titleEn.length).toBeGreaterThan(4);
      expect(lesson.summaryAr.length).toBeGreaterThan(60);
      expect(lesson.keyPointsAr.length).toBeGreaterThanOrEqual(3);
      expect(lesson.sourceFile.length).toBeGreaterThan(4);
    });
  });

  it("declares interactive widgets with sane slider ranges", () => {
    const widgets = TRAINING_LESSONS.flatMap((lesson) =>
      lesson.interactive ? [lesson.interactive] : [],
    );
    expect(widgets.length).toBe(5);
    for (const widget of widgets) {
      for (const param of widget.params) {
        expect(param.min).toBeLessThanOrEqual(param.default);
        expect(param.default).toBeLessThanOrEqual(param.max);
        expect(param.labelAr.length).toBeGreaterThan(2);
      }
    }
  });

  it("evaluates Pascal's law multiplication exactly", () => {
    const results = evaluateLessonInteractive("pascal", { force1: 10, area1: 1, area2: 10 });
    expect(results[0].valueAr).toContain("10.00");
    expect(results[1].valueAr).toContain("100.0");
    expect(results[2].valueAr).toContain("× 10.00");
  });

  it("evaluates pneumatics force and pump efficiency losses", () => {
    const force = evaluateLessonInteractive("pneumatics", { pressureBar: 6, boreCm: 8 });
    // F = 6 bar × 0.1 N/mm²/bar × (π·4² cm² × 100 mm²/cm²) ≈ 3016 N
    expect(Number.parseFloat(force[1].valueAr)).toBeCloseTo(6 * 0.1 * Math.PI * 16 * 100, -1);
    const pump = evaluateLessonInteractive("pump-efficiency", { inputKw: 10, efficiency: 85 });
    expect(pump[0].valueAr).toContain("8.50");
    expect(pump[1].valueAr).toContain("1.50");
    expect(evaluateLessonInteractive(null, {})).toEqual([]);
  });

  it("ships the hydraulic component glossary and a lesson finder", () => {
    expect(COMPONENT_GLOSSARY.length).toBe(8);
    expect(new Set(COMPONENT_GLOSSARY.map((entry) => entry.id)).size).toBe(8);
    expect(findLesson("pascals-law")?.order).toBe(1);
    expect(findLesson("missing")).toBeUndefined();
  });
});
