"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  angleBetweenVec2,
  addVec2,
  crossVec3,
  dotVec2,
  magnitudeVec2,
  magnitudeVec3,
  numericDerivative,
  numericIntegral,
  solveQuadratic,
  subVec2,
} from "@/domains/school/math/solvers";
import {
  CALCULUS_FUNCTIONS,
  cross3Rows,
  findCalculusFunction,
  formatNumber,
  quadraticRows,
  vector2Rows,
} from "./solver-format";
import {
  SolverError,
  SolverNumberField,
  SolverPanel,
  SolverRows,
  SolverSelectField,
  parseSolverNumber,
} from "./solver-primitives";

const SOLVE_LABEL = "احسب";

/** Quadratic equation panel: a·x² + b·x + c = 0 (canonical W6 math solver). */
function QuadraticPanel() {
  const [a, setA] = React.useState("1");
  const [b, setB] = React.useState("-3");
  const [c, setC] = React.useState("2");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  function handleSolve() {
    const aNum = parseSolverNumber(a);
    const bNum = parseSolverNumber(b);
    const cNum = parseSolverNumber(c);
    if (aNum === null || bNum === null || cNum === null) {
      setRows(null);
      setError("أدخل قيماً رقمية لكل المعاملات a و b و c.");
      return;
    }
    try {
      setRows(quadraticRows(solveQuadratic(aNum, bNum, cNum)));
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : "تعذر حل المعادلة.");
    }
  }

  return (
    <SolverPanel
      title="حل المعادلة التربيعية"
      description="المميز Δ والجذرين — جذر حقيقي أو زوج مركب حسب قيمة المميز."
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="quad-a" label="المعامل a" value={a} onChange={setA} />
        <SolverNumberField id="quad-b" label="المعامل b" value={b} onChange={setB} />
        <SolverNumberField id="quad-c" label="المعامل c" value={c} onChange={setC} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Calculus panel: numeric derivative at a point + definite integral over [a, b]. */
function CalculusPanel() {
  const [functionId, setFunctionId] = React.useState<string>(CALCULUS_FUNCTIONS[0].id);
  const [x, setX] = React.useState("2");
  const [a, setA] = React.useState("0");
  const [b, setB] = React.useState("1");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  const selected = findCalculusFunction(functionId) ?? CALCULUS_FUNCTIONS[0];

  function handleSolve() {
    const xNum = parseSolverNumber(x);
    const aNum = parseSolverNumber(a);
    const bNum = parseSolverNumber(b);
    if (xNum === null || aNum === null || bNum === null) {
      setRows(null);
      setError("أدخل قيماً رقمية للنقطة x وحدود التكامل a و b.");
      return;
    }
    try {
      const derivative = numericDerivative(selected.fn, xNum);
      const integral = numericIntegral(selected.fn, aNum, bNum);
      setRows([
        { label: `f'(${formatNumber(xNum)}) بالفروق المركزية`, value: formatNumber(derivative) },
        { label: `∫ f(x) dx على [${formatNumber(aNum)}, ${formatNumber(bNum)}] (سيمبسون)`, value: formatNumber(integral) },
      ]);
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : "تعذر إجراء الاشتقاق أو التكامل.");
    }
  }

  return (
    <SolverPanel
      title="التفاضل والتكامل العددي"
      description="مشتقة مركزية عند نقطة وتكامل محدد بطريقة سيمبسون — اختر الدالة من القائمة."
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <SolverSelectField
          id="calc-fn"
          label="الدالة"
          value={selected.id}
          options={CALCULUS_FUNCTIONS.map((entry) => ({ value: entry.id, labelAr: entry.labelAr }))}
          onChange={setFunctionId}
        />
        <SolverNumberField id="calc-x" label="نقطة الاشتقاق x" value={x} onChange={setX} />
        <SolverNumberField id="calc-a" label="الحد الأدنى a" value={a} onChange={setA} />
        <SolverNumberField id="calc-b" label="الحد الأعلى b" value={b} onChange={setB} />
      </div>
      {selected.domainNoteAr ? (
        <p className="text-xs text-muted-foreground">ملاحظة المجال: {selected.domainNoteAr}</p>
      ) : null}
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** 2D vectors panel: magnitudes, sum, difference, dot product and angle. */
function Vector2Panel() {
  const [ax, setAx] = React.useState("3");
  const [ay, setAy] = React.useState("4");
  const [bx, setBx] = React.useState("1");
  const [by, setBy] = React.useState("0");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  function handleSolve() {
    const values = [ax, ay, bx, by].map(parseSolverNumber);
    if (values.some((value) => value === null)) {
      setRows(null);
      setError("أدخل مركبات رقمية للمتجهين a و b.");
      return;
    }
    try {
      setRows(
        vector2Rows({
          ax: values[0] as number,
          ay: values[1] as number,
          bx: values[2] as number,
          by: values[3] as number,
          magnitude: magnitudeVec2,
          add: addVec2,
          sub: subVec2,
          dot: dotVec2,
          angleBetween: angleBetweenVec2,
        }),
      );
      setError(null);
    } catch (caught) {
      setRows(null);
      setError(caught instanceof Error ? caught.message : "تعذر إجراء عملية المتجهات.");
    }
  }

  return (
    <SolverPanel
      title="المتجهات في المستوى (2D)"
      description="الطول والمجموع والطرح والضرب القياسي والزاوية بين متجهين."
    >
      <div className="grid gap-3 sm:grid-cols-4">
        <SolverNumberField id="vec-ax" label="aₓ" value={ax} onChange={setAx} />
        <SolverNumberField id="vec-ay" label="aᵧ" value={ay} onChange={setAy} />
        <SolverNumberField id="vec-bx" label="bₓ" value={bx} onChange={setBx} />
        <SolverNumberField id="vec-by" label="bᵧ" value={by} onChange={setBy} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** 3D cross product panel. */
function Cross3Panel() {
  const [ax, setAx] = React.useState("1");
  const [ay, setAy] = React.useState("0");
  const [az, setAz] = React.useState("0");
  const [bx, setBx] = React.useState("0");
  const [by, setBy] = React.useState("1");
  const [bz, setBz] = React.useState("0");
  const [error, setError] = React.useState<string | null>(null);
  const [rows, setRows] = React.useState<readonly { label: string; value: string }[] | null>(null);

  function handleSolve() {
    const values = [ax, ay, az, bx, by, bz].map(parseSolverNumber);
    if (values.some((value) => value === null)) {
      setRows(null);
      setError("أدخل المركبات الست للمتجهين a و b.");
      return;
    }
    const [n0, n1, n2, n3, n4, n5] = values as number[];
    setRows(
      cross3Rows({
        a: { x: n0, y: n1, z: n2 },
        b: { x: n3, y: n4, z: n5 },
        cross: crossVec3,
        magnitude: magnitudeVec3,
      }),
    );
    setError(null);
  }

  return (
    <SolverPanel title="الضرب الاتجاهي في الفراغ (3D)" description="a × b وطوله — متعامد على مستوى المتجهين.">
      <div className="grid gap-3 sm:grid-cols-3">
        <SolverNumberField id="cross-ax" label="aₓ" value={ax} onChange={setAx} />
        <SolverNumberField id="cross-ay" label="aᵧ" value={ay} onChange={setAy} />
        <SolverNumberField id="cross-az" label="a_z" value={az} onChange={setAz} />
        <SolverNumberField id="cross-bx" label="bₓ" value={bx} onChange={setBx} />
        <SolverNumberField id="cross-by" label="bᵧ" value={by} onChange={setBy} />
        <SolverNumberField id="cross-bz" label="b_z" value={bz} onChange={setBz} />
      </div>
      <Button type="button" onClick={handleSolve}>
        {SOLVE_LABEL}
      </Button>
      <SolverError message={error} />
      {rows ? <SolverRows rows={rows} /> : null}
    </SolverPanel>
  );
}

/** Math interactive solvers — direct composition of the canonical W6 solvers. */
export function MathSolvers() {
  return (
    <div className="space-y-6">
      <QuadraticPanel />
      <CalculusPanel />
      <Vector2Panel />
      <Cross3Panel />
    </div>
  );
}
