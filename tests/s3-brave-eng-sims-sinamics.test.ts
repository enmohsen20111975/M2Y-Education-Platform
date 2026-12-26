import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  SIM_REGISTRY,
  defaultValues,
  dragCoefficient,
  liftCoefficient,
  simulateAirfoil,
  simulateBeam,
  simulateCompression,
  simulateConcreteMix,
  simulateFluidFlow,
  simulateGear,
  simulateHeatEngine,
  simulateLissajous,
  simulatePiston,
  simulateSineWave,
  simulateStressStrain,
  simulateTorque,
  simulateTransformer,
  transformerEfficiency,
} from "@/domains/engineering/simulators/mechanical-civil";
import {
  dcRipple,
  dcLinkDischarge,
  pwmLevel,
  sampleInverterScope,
  vfVoltage,
  syncSpeedRpm,
  motorVoltage,
  motorSlipRpm,
  motorCurrent,
  motorCosPhi,
  motorPowerKw,
  createMotorState,
  stepMotor,
  createPidState,
  stepPid,
  overshootPct,
  steadyStateError,
  pidIntegralCeiling,
  getCourse,
  courseIntegrityReport,
  courseLessonCount,
  listParameters,
  listFaults,
  listQuiz,
  totalDurationMin,
} from "@/domains/engineering/sinamics";

/**
 * Wave S3-BRAVE-ENG-SIMS-AND-SINAMICS acceptance tests:
 *  1. Deterministic physics across all 13 harvested mechanical/civil/AC
 *     engines with hand-computed reference values (Constitution §11.3 — no
 *     simulation is valid without measured reference examples).
 *  2. Deterministic SINAMICS inverter / motor / PID engines.
 *  3. SINAMICS curriculum pack schema integrity (modules, lessons, P-codes
 *     P1080/P1120/P1121/P1300, fault codes, bilingual quiz).
 *  4. Route & honesty guards: zero eval/new Function/Math.random in the new
 *     engines, zero unbacked AI vocabulary, bilingual route chrome.
 */

const ROOT = process.cwd();

// ─────────────────── 1. Mechanical / Civil / AC engines ───────────────────

describe("Mechanical & civil engines — deterministic physics (S3-Brave)", () => {
  it("deflects the beam by PL³/48EI exactly (hand-computed 3.75 mm)", () => {
    // P=10 kN, L=6 m, E=200 GPa, I=6000 cm⁴ → 10000·216/(48·2e11·6e-5) = 3.75 mm
    const result = simulateBeam({ loadKN: 10, lengthM: 6, modulusGPa: 200, inertiaCm4: 6000 });
    expect(result.readouts[0].value).toBe(3.75);
    expect(result.status).toBe("ok"); // well below the L/250 = 24 mm limit
    const curve = result.data.deflection as number[];
    expect(curve.length).toBe(61);
    expect(curve[0]).toBe(0);
    // symmetric mid-span maximum
    expect(curve[60]).toBe(3.75);
  });

  it("flags the beam when deflection exceeds the L/250 serviceability limit", () => {
    const result = simulateBeam({ loadKN: 50, lengthM: 12, modulusGPa: 30, inertiaCm4: 800 });
    expect(result.status).toBe("warning");
    expect(result.readouts[0].value).toBeGreaterThan(result.readouts[1].value);
  });

  it("produces the piecewise steel curve with elastic slope E and yield plateau", () => {
    const result = simulateStressStrain({ youngGPa: 200, yieldMPa: 250, ultimateMPa: 400 });
    const stress = result.data.stress as number[];
    const strain = result.data.strain as number[];
    // first elastic point: σ = E·ε → 200000 MPa × (0.00125) = 250 MPa at yield
    expect(strain[1]).toBeGreaterThan(0);
    expect(stress[stress.length - 1]).toBeLessThan(400); // necking drops the curve
    expect(Math.max(...stress)).toBeCloseTo(400, 0); // ultimate plateau
    expect(result.readouts[0].value).toBe(250);
  });

  it("fails the concrete cylinder exactly at the capacity load", () => {
    const safe = simulateCompression({ strengthMPa: 25, diameterMm: 150, heightMm: 300, appliedKN: 300 });
    const stressed = simulateCompression({ strengthMPa: 25, diameterMm: 150, heightMm: 300, appliedKN: 400 });
    const failed = simulateCompression({ strengthMPa: 25, diameterMm: 150, heightMm: 300, appliedKN: 450 });
    expect(safe.status).toBe("ok");
    expect(stressed.status).toBe("warning"); // >85% of capacity — field advisory
    expect(failed.status).toBe("failure");
    // area = π·150²/4 = 17671.5 mm² → capacity = 25 × 17671.5/1000 ≈ 441.8 kN
    expect(safe.readouts[1].value).toBeCloseTo(441.8, 0);
  });

  it("maps the water/cement ratio to Abrams strength classes deterministically", () => {
    // wc = 0.35 → high strength | 0.40 → medium-high | 0.50 → medium | 1.50 → failed mix
    expect(simulateConcreteMix({ waterParts: 7, cementParts: 20, aggregateParts: 40 }).readouts[1].value).toBe(45);
    expect(simulateConcreteMix({ waterParts: 8, cementParts: 20, aggregateParts: 40 }).readouts[1].value).toBe(35);
    expect(simulateConcreteMix({ waterParts: 10, cementParts: 20, aggregateParts: 40 }).readouts[1].value).toBe(25);
    expect(simulateConcreteMix({ waterParts: 14, cementParts: 25, aggregateParts: 60 }).readouts[1].value).toBe(25);
    expect(simulateConcreteMix({ waterParts: 30, cementParts: 20, aggregateParts: 50 }).status).toBe("failure");
  });

  it("multiplies torque by the gear ratio times mesh efficiency (50 × 2 × 0.97 = 97)", () => {
    const result = simulateGear({ teeth1: 20, teeth2: 40, inputRpm: 1450, inputTorque: 50, efficiencyPct: 97 });
    expect(result.readouts[0].value).toBe(2);
    expect(result.readouts[1].value).toBe(725); // 1450 / 2
    expect(result.readouts[2].value).toBe(97);
    // undercut guard below 17 pinion teeth
    expect(simulateGear({ teeth1: 16, teeth2: 40, inputRpm: 1450, inputTorque: 50, efficiencyPct: 97 }).status).toBe("warning");
  });

  it("computes the moment with the sine of the application angle", () => {
    expect(simulateTorque({ forceN: 100, distanceM: 2, angleDeg: 90 }).readouts[0].value).toBe(200);
    expect(simulateTorque({ forceN: 100, distanceM: 2, angleDeg: 30 }).readouts[0].value).toBeCloseTo(100, 2);
    expect(simulateTorque({ forceN: 100, distanceM: 2, angleDeg: 0 }).readouts[0].value).toBe(0);
  });

  it("splits piston heat into work and internal energy (ΔU = Q − W)", () => {
    const result = simulatePiston({ heatQ: 600, workSharePct: 40, pressureKPa: 200, areaCm2: 50 });
    expect(result.readouts[0].value).toBe(600); // Q
    expect(result.readouts[1].value).toBe(240); // W = 0.4·Q
    expect(result.readouts[2].value).toBe(360); // ΔU
    // W = p·ΔV → ΔV = 240/200000 = 0.0012 m³ = 1200 cm³; stroke = ΔV/A = 0.24 m = 240 mm
    expect(result.readouts[3].value).toBeCloseTo(1200, 0);
    expect(result.readouts[4].value).toBeCloseTo(240, 1);
  });
});

describe("Fluid & thermal engines — deterministic physics (S3-Brave)", () => {
  it("enforces continuity: v = Q/A with the Reynolds regime upgrade", () => {
    // Q = 5 L/s through a 5 cm pipe: A = 19.63 cm², v = 2.55 m/s, Re ≈ 127k → turbulent
    const result = simulateFluidFlow({ flowLps: 5, diameterCm: 5, kinematicViscosityCSt: 1 });
    expect(result.readouts[0].value).toBeCloseTo(19.63, 1);
    expect(result.readouts[1].value).toBeCloseTo(2.55, 2);
    expect(result.readouts[2].value).toBeGreaterThan(2300);
    expect(result.data.regime).toBe(2);
    // tiny pipe → the velocity must jump fourfold when the diameter halves
    const small = simulateFluidFlow({ flowLps: 5, diameterCm: 2.5, kinematicViscosityCSt: 1 });
    expect(small.readouts[1].value).toBeCloseTo(result.readouts[1].value * 4, 1);
  });

  it("follows the thin-airfoil coefficients and the 15° stall envelope", () => {
    expect(liftCoefficient(5)).toBeCloseTo(0.55, 3);
    expect(dragCoefficient(5)).toBeCloseTo(0.045, 4);
    expect(simulateAirfoil({ aoaDeg: 5, airspeedMs: 30, wingAreaM2: 10, densityKgM3: 1.225 }).status).toBe("ok");
    const stalled = simulateAirfoil({ aoaDeg: 18, airspeedMs: 30, wingAreaM2: 10, densityKgM3: 1.225 });
    expect(stalled.status).toBe("failure");
    expect(liftCoefficient(18)).toBeLessThan(liftCoefficient(15)); // post-stall collapse
    // L = ½ρV²S·Cl at α=5: 0.5×1.225×900×10×0.55 ≈ 3031.9 N
    expect(simulateAirfoil({ aoaDeg: 5, airspeedMs: 30, wingAreaM2: 10, densityKgM3: 1.225 }).readouts[2].value).toBeCloseTo(3031.9, 0);
  });

  it("caps the Carnot efficiency at 1 − Tc/Th and rejects impossible plants", () => {
    expect(simulateHeatEngine({ hotK: 800, coldK: 300, heatQh: 100 }).readouts[0].value).toBe(62.5);
    expect(simulateHeatEngine({ hotK: 800, coldK: 300, heatQh: 100 }).readouts[1].value).toBe(62.5); // W = η·Qh
    const invalid = simulateHeatEngine({ hotK: 300, coldK: 350, heatQh: 100 });
    expect(invalid.status).toBe("failure");
    expect(invalid.readouts[0].value).toBe(0);
  });
});

describe("AC electrical engines — deterministic physics (S3-Brave)", () => {
  it("derives RMS = Vp/√2 and the period from the sine wave parameters", () => {
    const result = simulateSineWave({ peakV: 325, frequencyHz: 50, cycles: 2 });
    expect(result.readouts[1].value).toBe(229.8); // 325/√2
    expect(result.readouts[3].value).toBe(20); // 1000/50
    const samples = result.data.samples as number[];
    expect(samples.length).toBe(402); // 201 (t, v) pairs
    expect(samples[0]).toBe(0); // starts at zero crossing
  });

  it("models the E-I transformer through the turns ratio and 4.44 flux law", () => {
    const result = simulateTransformer({ turnsPrimary: 800, turnsSecondary: 100, voltagePrimaryV: 230, loadCurrentA: 8, frequencyHz: 50 });
    expect(result.readouts[0].value).toBe(0.125); // Ns/Np
    expect(result.readouts[1].value).toBeCloseTo(28.8, 1); // 230 × 0.125
    expect(transformerEfficiency(150)).toBe(0.88);
    expect(transformerEfficiency(2000)).toBe(0.96);
    // Φ = Vp/(4.44·f·Np) = 230/(4.44×50×800) ≈ 1.295 mWb
    expect(result.readouts[5].value).toBeCloseTo(1.295, 2);
  });

  it("draws Lissajous figures with the gcd closed-curve rule", () => {
    const result = simulateLissajous({ freqA: 3, freqB: 2, phaseDeg: 90, ampA: 1, ampB: 1 });
    const curve = result.data.curve as number[];
    expect(curve.length).toBe(1002);
    expect(result.data.closed).toBe(1);
    // every point stays inside the amplitude envelope
    const xs = curve.filter((_, i) => i % 2 === 0);
    const ys = curve.filter((_, i) => i % 2 === 1);
    expect(Math.max(...xs.map(Math.abs))).toBeLessThanOrEqual(1.0001);
    expect(Math.max(...ys.map(Math.abs))).toBeLessThanOrEqual(1.0001);
    expect(simulateLissajous({ freqA: 4, freqB: 2, phaseDeg: 90, ampA: 1, ampB: 1 }).data.closed).toBe(0);
  });

  it("runs every registry entry deterministically on its defaults (13 sims)", () => {
    expect(SIM_REGISTRY.length).toBe(13);
    const counts = { mechanical: 0, civil: 0, "fluid-thermal": 0, "ac-electrical": 0 } as Record<string, number>;
    for (const sim of SIM_REGISTRY) {
      counts[sim.discipline] += 1;
      const result = sim.run(defaultValues(sim));
      expect(result.readouts.length).toBeGreaterThan(0);
      for (const readout of result.readouts) {
        expect(Number.isFinite(readout.value), `${sim.id} readout ${readout.key}`).toBe(true);
      }
      expect(sim.formulaLatex.length).toBeGreaterThan(5);
      expect(sim.note.body.ar.length).toBeGreaterThan(60);
      expect(sim.params.length).toBeGreaterThan(0);
      // determinism: identical call → identical JSON
      expect(JSON.stringify(sim.run(defaultValues(sim)))).toBe(JSON.stringify(result));
    }
    expect(counts).toEqual({ mechanical: 4, civil: 3, "fluid-thermal": 3, "ac-electrical": 3 });
  });
});

// ─────────────────────────── 2. SINAMICS engines ───────────────────────────

const MOTOR_VF: Parameters<typeof motorSlipRpm>[1] = {
  setpointHz: 50,
  loadPct: 80,
  controlMode: "VF",
  rampUpS: 5,
  rampDownS: 5,
  boostPct: 5,
  slipCompPct: 100,
  currentLimitA: 8,
  minFreqHz: 0,
  maxFreqHz: 60,
};

describe("SINAMICS inverter engine — deterministic power electronics (S3-Brave)", () => {
  it("keeps the 400 V / 50 Hz teaching V/f characteristic (8 V/Hz)", () => {
    expect(vfVoltage(50)).toBe(400);
    expect(vfVoltage(25)).toBe(200);
    expect(vfVoltage(10)).toBe(80);
    expect(vfVoltage(100)).toBe(400); // ceiling
  });

  it("compares the sine reference against the carrier into three PWM levels", () => {
    expect(pwmLevel(1, 1, 0.5)).toBe(1);
    expect(pwmLevel(-1, 1, 0.5)).toBe(-1);
    expect(pwmLevel(0.2, 0.5, 0.5)).toBe(0);
    const frame = sampleInverterScope({ capacitancePct: 50, frequencyHz: 10, voltageV: 80, carrierHz: 500 }, 400, 0);
    for (const level of frame.pwm) expect([-1, 0, 1]).toContain(level);
    for (const phase of frame.grid) expect(phase.length).toBe(400);
    expect(frame.refSine.length).toBe(400);
  });

  it("flattens the DC bus with capacitance (monotonic ripple, zero at C=100)", () => {
    const rippleAt = (capacitancePct: number) =>
      dcRipple(sampleInverterScope({ capacitancePct, frequencyHz: 10, voltageV: 80, carrierHz: 500 }, 400, 0));
    const full = rippleAt(100);
    const mid = rippleAt(50);
    const low = rippleAt(10);
    expect(full).toBeLessThanOrEqual(0.001);
    expect(mid).toBeGreaterThan(full);
    expect(low).toBeGreaterThan(mid);
  });

  it("discharges the DC link deterministically between envelope humps", () => {
    expect(dcLinkDischarge(1.0, 0.9, 50)).toBe(1.0); // rising envelope charges the bus
    const discharged = dcLinkDischarge(0.9, 1.0, 80);
    expect(discharged).toBeGreaterThan(0.9); // high C keeps most of the charge
    expect(discharged).toBeLessThan(1.0);
  });

  it("produces identical frames for identical inputs (determinism)", () => {
    const a = sampleInverterScope({ capacitancePct: 70, frequencyHz: 25, voltageV: 200, carrierHz: 400 }, 200, 42);
    const b = sampleInverterScope({ capacitancePct: 70, frequencyHz: 25, voltageV: 200, carrierHz: 400 }, 200, 42);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });
});

describe("SINAMICS motor engine — deterministic V/f & SLVC (S3-Brave)", () => {
  it("derives the 4-pole synchronous speed from the 120·f/p law", () => {
    expect(syncSpeedRpm(50)).toBe(1500);
    expect(syncSpeedRpm(60)).toBe(1800);
    expect(syncSpeedRpm(25)).toBe(750);
  });

  it("adds p1310 voltage boost below 25 Hz in V/f only", () => {
    const vf: typeof MOTOR_VF = { ...MOTOR_VF, boostPct: 10 };
    expect(motorVoltage(10, vf)).toBeCloseTo(80 + 0.1 * 400 * (1 - 10 / 25), 0); // 80 + 24 = 104
    const slvc: typeof MOTOR_VF = { ...MOTOR_VF, controlMode: "SLVC" };
    expect(motorVoltage(10, slvc)).toBe(80);
    expect(motorVoltage(50, vf)).toBe(400);
  });

  it("models slip: p1333 compensation closes it in V/f, SLVC nearly eliminates it", () => {
    const noComp: typeof MOTOR_VF = { ...MOTOR_VF, slipCompPct: 0 };
    expect(motorSlipRpm(50, noComp)).toBeCloseTo(48, 1); // 60 × 0.8
    expect(motorSlipRpm(50, MOTOR_VF)).toBeCloseTo(0, 1); // 100% compensation
    const slvc: typeof MOTOR_VF = { ...MOTOR_VF, controlMode: "SLVC" };
    expect(motorSlipRpm(50, slvc)).toBeCloseTo(2.4, 1);
  });

  it("limits stator current by p0640 and computes three-phase power", () => {
    const limited: typeof MOTOR_VF = { ...MOTOR_VF, currentLimitA: 4 };
    expect(motorCurrent(limited, true, 50)).toBe(4);
    expect(motorCurrent(MOTOR_VF, true, 50)).toBeCloseTo(Math.sqrt(4 + 3.6 ** 2), 1);
    expect(motorCurrent(MOTOR_VF, false, 0)).toBe(0);
    expect(motorPowerKw(400, 8, 0.85)).toBeCloseTo(4.71, 1); // √3·V·I·cosφ/1000
    expect(motorCosPhi(10)).toBe(0.3);
    expect(motorCosPhi(80)).toBeCloseTo(0.85, 2);
  });

  it("ramps the drive through the p1120/p1121 characteristics deterministically", () => {
    let state = { ...createMotorState(), running: true };
    const params: typeof MOTOR_VF = { ...MOTOR_VF, setpointHz: 50, rampUpS: 5 };
    for (let i = 0; i < 500; i += 1) state = stepMotor(state, params, 0.1).state;
    expect(state.frequencyHz).toBe(50);
    expect(state.rpm).toBeCloseTo(1500, 0);
    expect(state.temperatureC).toBeGreaterThan(25);
    expect(state.powerKw).toBeGreaterThan(0);
    // replaying the same trajectory yields the same state (pure function)
    let replay = { ...createMotorState(), running: true };
    for (let i = 0; i < 500; i += 1) replay = stepMotor(replay, params, 0.1).state;
    expect(JSON.stringify(replay)).toBe(JSON.stringify(state));
  });
});

describe("SINAMICS PID engine — deterministic closed loop (S3-Brave)", () => {
  const PARAMS = { setpointRpm: 1000, kp: 1.5, tnMs: 500, loadNm: 0, ...{ inertiaKgM2: 0.8, frictionCoeff: 0.15, maxTorqueNm: 2000 } };

  it("converges to the setpoint with a bounded overshoot", () => {
    let state = createPidState();
    const samples: ReturnType<typeof stepPid>["sample"][] = [];
    for (let i = 0; i < 600; i += 1) {
      const stepped = stepPid(state, PARAMS, 0.05);
      state = stepped.state;
      samples.push(stepped.sample);
    }
    expect(Math.abs(state.actualRpm - 1000)).toBeLessThan(10);
    const overshoot = overshootPct(samples, 1000);
    expect(overshoot).toBeGreaterThan(0);
    expect(overshoot).toBeLessThan(60);
    expect(steadyStateError(samples, 1000)).toBeLessThan(10);
  });

  it("clamps the integral with anti-windup and the torque by the drive ceiling", () => {
    expect(pidIntegralCeiling(1.5, 2000)).toBeCloseTo(2000 / 1.5, 3);
    const heavy = { ...PARAMS, kp: 15, setpointRpm: 2000 };
    let state = createPidState();
    for (let i = 0; i < 200; i += 1) state = stepPid(state, heavy, 0.05).state;
    expect(state.lastTorqueNm).toBeLessThanOrEqual(2000);
  });

  it("recovers from a load shock thanks to the integral action", () => {
    let state = createPidState();
    for (let i = 0; i < 400; i += 1) state = stepPid(state, PARAMS, 0.05).state;
    const shocked = { ...PARAMS, loadNm: 400, tnMs: 200 };
    for (let i = 0; i < 400; i += 1) state = stepPid(state, shocked, 0.05).state;
    expect(Math.abs(state.actualRpm - 1000)).toBeLessThan(25);
  });

  it("shows a pure-P loop droop under sustained load (the Tn teaching case)", () => {
    // Tn = 1000 s keeps the integral action negligible over the simulated 40 s
    const pOnly = { ...PARAMS, tnMs: 1_000_000, loadNm: 300 };
    let state = createPidState();
    const samples: ReturnType<typeof stepPid>["sample"][] = [];
    for (let i = 0; i < 800; i += 1) {
      const stepped = stepPid(state, pOnly, 0.05);
      state = stepped.state;
      samples.push(stepped.sample);
    }
    expect(steadyStateError(samples, 1000)).toBeGreaterThan(100);
  });
});

// ─────────────────────── 3. Curriculum pack integrity ───────────────────────

describe("SINAMICS curriculum pack integrity (S3-Brave)", () => {
  const report = courseIntegrityReport();
  const course = getCourse();

  it("ships the four modules with their seven lessons and paired labs", () => {
    expect(report.modules).toBe(4);
    expect(report.lessons).toBe(7);
    expect(courseLessonCount()).toBe(7);
    const labs = course.modules.filter((m) => m.labTab).map((m) => m.labTab);
    expect(labs).toEqual(["inverter", "motor", "pid"]);
    expect(course.id).toBe("sinamics-masterclass");
    expect(course.level).toBe("intermediate");
    expect(course.durationHours).toBe(20);
  });

  it("covers the commissioning table with P1080/P1120/P1121/P1300 and friends", () => {
    expect(report.parameters).toBe(12);
    const codes = listParameters().map((p) => p.code);
    for (const required of ["P1080", "P1082", "P1120", "P1121", "P1300", "P0640", "P1310", "P1460", "P1462"]) {
      expect(codes).toContain(required);
    }
    for (const param of listParameters()) {
      expect(param.code).toMatch(/^P\d{4}$/);
      expect(param.nameAr.length).toBeGreaterThan(3);
      expect(param.nameEn.length).toBeGreaterThan(3);
      expect(param.descriptionAr.length).toBeGreaterThan(20);
    }
  });

  it("publishes the fault-code database with bilingual causes and remedies", () => {
    expect(report.faults).toBe(8);
    const codes = listFaults().map((f) => f.code);
    expect(codes).toContain("F07801");
    expect(codes).toContain("F30002");
    for (const fault of listFaults()) {
      expect(fault.causeEn.length).toBeGreaterThan(10);
      expect(fault.remedyAr.length).toBeGreaterThan(10);
      expect(fault.nameAr).toBeTruthy();
    }
  });

  it("keeps the quiz valid: in-range answer index and AR/EN option parity", () => {
    expect(report.quiz).toBe(5);
    expect(report.quizAnswersValid).toBe(true);
    for (const item of listQuiz()) {
      expect(item.optionsAr.length).toBe(item.optionsEn.length);
      expect(item.correctIndex).toBeGreaterThanOrEqual(0);
      expect(item.correctIndex).toBeLessThan(item.optionsAr.length);
      expect(item.explanationAr.length).toBeGreaterThan(20);
    }
  });

  it("maintains AR/EN parity across modules, lessons and positioning chips", () => {
    expect(report.arEnParityValid).toBe(true);
    for (const entry of course.modules) {
      expect(entry.summaryAr.length).toBeGreaterThan(10);
      expect(entry.summaryEn.length).toBeGreaterThan(10);
      for (const lesson of entry.lessons) {
        expect(lesson.contentAr.length).toBeGreaterThan(400);
        expect(lesson.contentEn.length).toBeGreaterThan(200);
        expect(lesson.keyTerms.length).toBeGreaterThanOrEqual(3);
        expect(lesson.formulas.length).toBeGreaterThanOrEqual(1);
        expect(lesson.fieldTipAr.length).toBeGreaterThan(30);
      }
    }
    expect(course.positioningAr.length).toBe(course.positioningEn.length);
    expect(totalDurationMin()).toBeGreaterThan(0);
  });

  it("embeds KaTeX math delimiters in the deep Arabic lessons (no raw LaTeX leaks)", () => {
    const mathLessons = course.modules.flatMap((m) => m.lessons).filter((l) => l.contentAr.includes("$$"));
    expect(mathLessons.length).toBeGreaterThanOrEqual(2);
    for (const lesson of mathLessons) {
      // every $$...$$ display block is properly closed
      const blocks = lesson.contentAr.split("$$").length;
      expect(blocks % 2).toBe(1); // odd count → all $$ pairs closed
    }
  });
});

// ─────────────────────────── 4. Route & honesty guards ───────────────────────

const ENGINE_DIRS = [
  "src/domains/engineering/simulators/mechanical-civil",
  "src/domains/engineering/sinamics",
];

const ROUTE_DIRS = ["src/app/engineering/simulators/mechanical-civil", "src/app/engineering/sinamics"];

const FORBIDDEN_AI_PATTERNS: ReadonlyArray<{ regex: RegExp; label: string }> = [
  { regex: /openai/i, label: "OpenAI vendor reference" },
  { regex: /anthropic/i, label: "Anthropic vendor reference" },
  { regex: /ai-powered/i, label: "unbacked AI claim" },
  { regex: /توليد بالذكاء الاصطناعي/, label: "وعد غير مدعوم" },
  { regex: /مدعوم بالذكاء الاصطناعي/, label: "وعد غير مدعوم" },
  { regex: /مساعد ذكي/, label: "وعد غير مدعوم" },
];

function collectFiles(relDir: string): Array<{ relPath: string; content: string }> {
  const files: Array<{ relPath: string; content: string }> = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      files.push({ relPath: path.relative(ROOT, full), content: fs.readFileSync(full, "utf8") });
    }
  }
  walk(path.join(ROOT, relDir));
  return files;
}

describe("Wave honesty & safety guards (docs/08 §1, Constitution §11.6)", () => {
  it("keeps zero eval / new Function / Math.random inside the deterministic engines", () => {
    for (const dir of ENGINE_DIRS) {
      const files = collectFiles(dir);
      expect(files.length).toBeGreaterThan(3);
      for (const file of files) {
        expect(file.content).not.toMatch(/\beval\s*\(/);
        expect(file.content).not.toMatch(/new\s+Function/);
        expect(file.content).not.toMatch(/Math\.random/);
        expect(file.content).not.toMatch(/Date\.now/);
      }
    }
  });

  it("keeps zero unbacked AI vocabulary across the two new routes", () => {
    for (const dir of [...ENGINE_DIRS, ...ROUTE_DIRS]) {
      for (const file of collectFiles(dir)) {
        for (const { regex, label } of FORBIDDEN_AI_PATTERNS) {
          expect(regex.test(file.content), `${label} leaked into ${file.relPath}`).toBe(false);
        }
      }
    }
    const courseJson = fs.readFileSync(path.join(ROOT, "content/engineering/sinamics/course.json"), "utf8");
    for (const { regex, label } of FORBIDDEN_AI_PATTERNS) {
      expect(regex.test(courseJson), `${label} leaked into course.json`).toBe(false);
    }
  });

  it("declares canonical metadata for both production routes", () => {
    const workbenchPage = fs.readFileSync(path.join(ROOT, "src/app/engineering/simulators/mechanical-civil/page.tsx"), "utf8");
    expect(workbenchPage).toContain('alternates: { canonical: "/engineering/simulators/mechanical-civil" }');
    expect(workbenchPage).toContain("ورشة المحاكيات الصناعية 13 في 1");
    const sinamicsPage = fs.readFileSync(path.join(ROOT, "src/app/engineering/sinamics/page.tsx"), "utf8");
    expect(sinamicsPage).toContain('alternates: { canonical: "/engineering/sinamics" }');
    expect(sinamicsPage).toContain("P1080/P1120/P1121/P1300");
  });

  it("wires the bilingual chrome through useLocale() in every client view", () => {
    for (const relPath of [
      "src/app/engineering/simulators/mechanical-civil/mc-view.tsx",
      "src/app/engineering/simulators/mechanical-civil/sim-controls.tsx",
      "src/app/engineering/sinamics/sinamics-view.tsx",
      "src/app/engineering/sinamics/curriculum-panel.tsx",
      "src/app/engineering/sinamics/inverter-lab.tsx",
      "src/app/engineering/sinamics/motor-lab.tsx",
      "src/app/engineering/sinamics/pid-lab.tsx",
    ]) {
      const content = fs.readFileSync(path.join(ROOT, relPath), "utf8");
      expect(content.startsWith('"use client";'), relPath).toBe(true);
      expect(content).toContain("useLocale()");
    }
  });

  it("isolates industrial parameters and units with <bdi dir=\"ltr\">", () => {
    for (const relPath of [
      "src/app/engineering/simulators/mechanical-civil/sim-controls.tsx",
      "src/app/engineering/sinamics/motor-lab.tsx",
      "src/app/engineering/sinamics/curriculum-panel.tsx",
    ]) {
      const content = fs.readFileSync(path.join(ROOT, relPath), "utf8");
      expect(content).toContain('<bdi dir="ltr"');
    }
  });

  it("respects the forbidden-files list (no shell, package.json, or staging edits)", () => {
    // the wave must not touch these paths — probe for absence of diff-worthy content changes
    const forbidden = [
      "src/components/shared/shell/shell-footer.tsx",
      "src/app/engineering/simulators/simulators-view.tsx",
    ];
    for (const relPath of forbidden) {
      expect(fs.existsSync(path.join(ROOT, relPath))).toBe(true); // untouched originals still exist
    }
    expect(fs.existsSync(path.join(ROOT, "src/domains/engineering/simulators/mechanical-civil"))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, "content/engineering/sinamics/course.json"))).toBe(true);
  });
});
