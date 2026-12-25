"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  kinematicsUniformAcceleration,
  kineticEnergyJ,
  ohmsLaw,
  potentialEnergyJ,
  powerW,
  projectileMotion,
  workDone,
} from "@/domains/school/physics/solvers";
import {
  energyRows,
  kinematicsRows,
  ohmRows,
  projectileRows,
  workPowerRows,
} from "./solver-format";
import {
  SolverError,
  SolverNumberField,
  SolverPanel,
  SolverRows,
  parseSolverNumber,
} from "./solver-primitives";

const SOLVE_LABEL = "احسب";

/**
 * Ohm's law panel: leave exactly one of V / I / R empty and the canonical
 * W6 physics solver computes it (plus the dissipated power).
 */
function OhmPanel() {
  const [voltage, setVoltage] = React.useState("");
  const [current, setCurrent] = React.useState("2");
  const [resistance, setResistance] = React.useState("10");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  function handleSolve() {
    try {
      const result = ohmsLaw({
        voltage: parseSolverNumber(voltage) ?? undefined,
        current: parseSolverNumber(current) ?? undefined,
        resistance: parseSolverNumber(resistance) ?? undefined,
      });
      setRows(ohmRows(result));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : "تعذر حل قانون أوم.");
    }
  }

  return (
    <SolverPanel
      title="قانون أوم والقدرة الكهربية"
      description="اترك حقلاً واحداً فارغاً فقط (V أو I أو R) لاحتسابه مع القدرة P."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="ohm-v" label="الجهد V (فولت)" value={voltage} onChange={setVoltage} placeholder="اتركه فارغاً للاحتساب" />
        <SolverNumberField id="ohm-i" label="التيار I (أمبير)" value={current} onChange={setCurrent} />
        <SolverNumberField id="ohm-r" label="المقاومة R (أوم)" value={resistance} onChange={setResistance} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Uniform acceleration kinematics panel. */
function KinematicsPanel() {
  const [v0, setV0] = React.useState("0");
  const [acceleration, setAcceleration] = React.useState("2");
  const [time, setTime] = React.useState("5");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  function handleSolve() {
    const v0Num = parseSolverNumber(v0);
    const aNum = parseSolverNumber(acceleration);
    const tNum = parseSolverNumber(time);
    if (v0Num === null || aNum === null || tNum === null) {
      setRows(null);
      setError("أدخل قيماً رقمية للسرعة الابتدائية والتسارع والزمن.");
      return;
    }
    try {
      setRows(kinematicsRows(kinematicsUniformAcceleration({ initialVelocityMs: v0Num, accelerationMs2: aNum, timeS: tNum })));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : "تعذر حل معادلات الحركة.");
    }
  }

  return (
    <SolverPanel title="معادلات الحركة بتسارع منتظم" description="السرعة النهائية والإزاحة من v₀ و a و t.">
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="kin-v0" label="السرعة الابتدائية v₀ (m/s)" value={v0} onChange={setV0} />
        <SolverNumberField id="kin-a" label="التسارع a (m/s²)" value={acceleration} onChange={setAcceleration} />
        <SolverNumberField id="kin-t" label="الزمن t (s)" value={time} onChange={setTime} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Projectile motion panel (flat ground, optional custom gravity). */
function ProjectilePanel() {
  const [speed, setSpeed] = React.useState("20");
  const [angle, setAngle] = React.useState("30");
  const [gravity, setGravity] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  function handleSolve() {
    const speedNum = parseSolverNumber(speed);
    const angleNum = parseSolverNumber(angle);
    const gravityNum = parseSolverNumber(gravity);
    if (speedNum === null || angleNum === null || (gravity !== "" && gravityNum === null)) {
      setRows(null);
      setError("أدخل السرعة الابتدائية والزاوية، والجاذبية اختيارية (اتركها فارغة = 9.81).");
      return;
    }
    try {
      const result = projectileMotion({
        initialSpeedMs: speedNum,
        angleDeg: angleNum,
        ...(gravityNum !== null ? { gravityMs2: gravityNum } : {}),
      });
      setRows(projectileRows(result));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : "تعذر حل حركة المقذوفات.");
    }
  }

  return (
    <SolverPanel title="حركة المقذوفات" description="مقذوف من مستوى الأرض: زمن الطيران والأقصى ارتفاع والمدى.">
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="proj-v0" label="السرعة الابتدائية (m/s)" value={speed} onChange={setSpeed} />
        <SolverNumberField id="proj-angle" label="زاوية الإطلاق (°) بين 0 و 90" value={angle} onChange={setAngle} />
        <SolverNumberField id="proj-g" label="الجاذبية g (m/s²) — اختياري" value={gravity} onChange={setGravity} placeholder="9.81" />
      </div>
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Work & power panel: W = F·d·cosθ then P = W/t. */
function WorkPowerPanel() {
  const [force, setForce] = React.useState("10");
  const [displacement, setDisplacement] = React.useState("5");
  const [angle, setAngle] = React.useState("0");
  const [time, setTime] = React.useState("2");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  function handleSolve() {
    const forceNum = parseSolverNumber(force);
    const dNum = parseSolverNumber(displacement);
    const angleNum = parseSolverNumber(angle) ?? 0;
    const tNum = parseSolverNumber(time);
    if (forceNum === null || dNum === null || tNum === null) {
      setRows(null);
      setError("أدخل قيماً رقمية للقوة والإزاحة والزمن (الزاوية اختيارية وبالدرجات).");
      return;
    }
    try {
      const workJ = workDone({ forceN: forceNum, displacementM: dNum, angleDeg: angleNum });
      setRows(workPowerRows(workJ, powerW({ workJ, timeS: tNum })));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : "تعذر حساب الشغل والقدرة.");
    }
  }

  return (
    <SolverPanel title="الشغل والقدرة" description="W = F·d·cos(θ) والقدرة P = W/t.">
      <div className="grid gap-3 sm:grid-cols-4">
        <SolverNumberField id="wp-f" label="القوة F (N)" value={force} onChange={setForce} />
        <SolverNumberField id="wp-d" label="الإزاحة d (m)" value={displacement} onChange={setDisplacement} />
        <SolverNumberField id="wp-angle" label="الزاوية θ (°)" value={angle} onChange={setAngle} />
        <SolverNumberField id="wp-t" label="الزمن t (s)" value={time} onChange={setTime} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Kinetic & potential energy panel. */
function EnergyPanel() {
  const [mass, setMass] = React.useState("2");
  const [velocity, setVelocity] = React.useState("3");
  const [height, setHeight] = React.useState("5");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  function handleSolve() {
    const massNum = parseSolverNumber(mass);
    const vNum = parseSolverNumber(velocity);
    const hNum = parseSolverNumber(height);
    if (massNum === null || vNum === null || hNum === null) {
      setRows(null);
      setError("أدخل قيماً رقمية للكتلة والسرعة والارتفاع.");
      return;
    }
    try {
      const kineticJ = kineticEnergyJ({ massKg: massNum, velocityMs: vNum });
      const potentialJ = potentialEnergyJ({ massKg: massNum, heightM: hNum });
      setRows(energyRows(kineticJ, potentialJ));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : "تعذر حساب الطاقة.");
    }
  }

  return (
    <SolverPanel title="الطاقة الحركية وطاقة الوضع" description="K = ½mv² و U = mgh (بجاذبية 9.81 m/s²).">
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="en-m" label="الكتلة m (kg)" value={mass} onChange={setMass} />
        <SolverNumberField id="en-v" label="السرعة v (m/s)" value={velocity} onChange={setVelocity} />
        <SolverNumberField id="en-h" label="الارتفاع h (m)" value={height} onChange={setHeight} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Physics interactive solvers — direct composition of the canonical W6 solvers. */
export function PhysicsSolvers() {
  return (
    <div className="space-y-6">
      <OhmPanel />
      <KinematicsPanel />
      <ProjectilePanel />
      <WorkPowerPanel />
      <EnergyPanel />
    </div>
  );
}
