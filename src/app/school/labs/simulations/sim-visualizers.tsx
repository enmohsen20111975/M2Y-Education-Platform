"use client";

import * as React from "react";
import { ArgandViz, RiemannViz, TangentViz, VectorsViz } from "./sim-viz-math";
import { FaradayViz, GatesViz, KirchhoffViz, PhotoelectricViz, RlcViz, ResistorsViz } from "./sim-viz-physics";
import type { InteractiveSimulation, SimVizKind } from "@/domains/school/simulations/types";

/**
 * Visualization dispatcher (Wave SCHOOL-SIMS-ARMY): routes a simulation's viz
 * kind + current snapshot to the matching SVG renderer. The Kirchhoff panel
 * additionally receives its live currents.
 */
import { kirchhoffTwoLoop, photoelectric } from "@/domains/school/simulations/calc-helpers";

export function SimVisualizer({
  sim,
  values,
  choices,
}: {
  sim: InteractiveSimulation;
  values: Record<string, number>;
  choices: Record<string, string>;
}) {
  switch (sim.viz as SimVizKind) {
    case "resistors":
      return <ResistorsViz mode={choices.mode ?? "series"} r1={values.r1 ?? 10} r2={values.r2 ?? 20} />;
    case "kirchhoff": {
      const { currents } = kirchhoffTwoLoop(
        values.emf1V ?? 10,
        values.emf2V ?? 6,
        values.r1 ?? 4,
        values.r2 ?? 6,
        values.r3 ?? 2,
      );
      return (
        <KirchhoffViz
          i1={currents?.i1 ?? 0}
          i2={currents?.i2 ?? 0}
          i3={currents?.i3 ?? 0}
        />
      );
    }
    case "faraday":
      return (
        <FaradayViz
          emf={(values.turnsN ?? 100) * (values.fluxBT ?? 0.5) * (values.areaM2 ?? 0.2) * (values.omega ?? 50)}
          angleDeg={values.angleDeg ?? 0}
        />
      );
    case "rlc":
      return <RlcViz rOhm={values.rOhm ?? 10} lH={values.lH ?? 0.1} cF={values.cF ?? 10e-6} freqHz={values.freqHz ?? 100} />;
    case "photoelectric": {
      const photo = photoelectric(values.wavelengthNm ?? 400, choices.metal ?? "sodium");
      return <PhotoelectricViz emitted={photo.emitted} />;
    }
    case "gates":
      return <GatesViz a={choices.inputA === "1"} b={choices.inputB === "1"} />;
    case "tangent":
      return <TangentViz kind={(choices.kind ?? "square") as "square" | "cubic" | "sine" | "inverse"} x0={values.x0 ?? 1} />;
    case "riemann":
      return <RiemannViz kind={(choices.kind ?? "square") as "square" | "cubic" | "sine" | "inverse"} a={values.a ?? 0} b={values.b ?? 2} />;
    case "argand":
      return <ArgandViz real={values.real ?? 3} imag={values.imag ?? 4} />;
    case "vectors":
      return (
        <VectorsViz
          u={[values.ux ?? 1, values.uy ?? 2, values.uz ?? 2]}
          v={[values.vx ?? 2, values.vy ?? 1, values.vz ?? -1]}
        />
      );
    default:
      return null;
  }
}
