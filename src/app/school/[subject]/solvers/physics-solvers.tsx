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
import { useSchoolLocale } from "@/lib/school-i18n";
import {
  SolverError,
  SolverNumberField,
  SolverPanel,
  SolverRows,
  parseSolverNumber,
} from "./solver-primitives";

function useSolverT() {
  return useSchoolLocale().t;
}

/**
 * Ohm's law panel: leave exactly one of V / I / R empty and the canonical
 * W6 physics solver computes it (plus the dissipated power).
 */
function OhmPanel() {
  const t = useSolverT();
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
      setRows(ohmRows(result, t));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : t("errOhm"));
    }
  }

  return (
    <SolverPanel
      title={t("ohmTitle")}
      description={t("ohmDesc")}
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="ohm-v" label={<bdi dir="ltr">V (volt)</bdi>} value={voltage} onChange={setVoltage} placeholder={t("leaveEmptyHint")} />
        <SolverNumberField id="ohm-i" label={<bdi dir="ltr">I (ampere)</bdi>} value={current} onChange={setCurrent} />
        <SolverNumberField id="ohm-r" label={<bdi dir="ltr">R (ohm)</bdi>} value={resistance} onChange={setResistance} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {t("solveBtn")}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Uniform acceleration kinematics panel. */
function KinematicsPanel() {
  const t = useSolverT();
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
      setError(t("errKinInput"));
      return;
    }
    try {
      setRows(kinematicsRows(kinematicsUniformAcceleration({ initialVelocityMs: v0Num, accelerationMs2: aNum, timeS: tNum }), t));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : t("errMotion"));
    }
  }

  return (
    <SolverPanel title={t("kinTitle")} description={t("kinDesc")}>
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="kin-v0" label={t("msV0")} value={v0} onChange={setV0} />
        <SolverNumberField id="kin-a" label={<bdi dir="ltr">a (m/s²)</bdi>} value={acceleration} onChange={setAcceleration} />
        <SolverNumberField id="kin-t" label={<bdi dir="ltr">t (s)</bdi>} value={time} onChange={setTime} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {t("solveBtn")}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Projectile motion panel (flat ground, optional custom gravity). */
function ProjectilePanel() {
  const t = useSolverT();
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
      setError(t("errProjInput"));
      return;
    }
    try {
      const result = projectileMotion({
        initialSpeedMs: speedNum,
        angleDeg: angleNum,
        ...(gravityNum !== null ? { gravityMs2: gravityNum } : {}),
      });
      setRows(projectileRows(result, t));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : t("errProjectile"));
    }
  }

  return (
    <SolverPanel title={t("projTitle")} description={t("projDesc")}>
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="proj-v0" label={t("msV0")} value={speed} onChange={setSpeed} />
        <SolverNumberField id="proj-angle" label={`${t("msAngle")} 0–90`} value={angle} onChange={setAngle} />
        <SolverNumberField id="proj-g" label={`${t("msG")} — ${t("optionalGravity")}`} value={gravity} onChange={setGravity} placeholder="9.81" />
      </div>
      <Button type="button" onClick={handleSolve}>
        {t("solveBtn")}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Work & power panel: W = F·d·cosθ then P = W/t. */
function WorkPowerPanel() {
  const t = useSolverT();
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
      setError(t("errWorkInput"));
      return;
    }
    try {
      const workJ = workDone({ forceN: forceNum, displacementM: dNum, angleDeg: angleNum });
      setRows(workPowerRows(workJ, powerW({ workJ, timeS: tNum }), t));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : t("errWorkPower"));
    }
  }

  return (
    <SolverPanel title={t("workTitle")} description={<bdi dir="ltr">W = F·d·cos(θ) · P = W/t</bdi>}>
      <div className="grid gap-3 sm:grid-cols-4">
        <SolverNumberField id="wp-f" label={<bdi dir="ltr">F (N)</bdi>} value={force} onChange={setForce} />
        <SolverNumberField id="wp-d" label={<bdi dir="ltr">d (m)</bdi>} value={displacement} onChange={setDisplacement} />
        <SolverNumberField id="wp-angle" label={<bdi dir="ltr">θ (°)</bdi>} value={angle} onChange={setAngle} />
        <SolverNumberField id="wp-t" label={<bdi dir="ltr">t (s)</bdi>} value={time} onChange={setTime} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {t("solveBtn")}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Kinetic & potential energy panel. */
function EnergyPanel() {
  const t = useSolverT();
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
      setError(t("errEnergyInput"));
      return;
    }
    try {
      const kineticJ = kineticEnergyJ({ massKg: massNum, velocityMs: vNum });
      const potentialJ = potentialEnergyJ({ massKg: massNum, heightM: hNum });
      setRows(energyRows(kineticJ, potentialJ, t));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : t("errEnergy"));
    }
  }

  return (
    <SolverPanel title={t("energyTitle")} description={<bdi dir="ltr">K = ½mv² · U = mgh (g = 9.81 m/s²)</bdi>}>
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="en-m" label={t("msMass")} value={mass} onChange={setMass} />
        <SolverNumberField id="en-v" label={<bdi dir="ltr">v (m/s)</bdi>} value={velocity} onChange={setVelocity} />
        <SolverNumberField id="en-h" label={<bdi dir="ltr">h (m)</bdi>} value={height} onChange={setHeight} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {t("solveBtn")}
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
