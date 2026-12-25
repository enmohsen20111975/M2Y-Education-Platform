"use client";

import * as React from "react";
import { rlcSeries } from "@/domains/school/simulations/calc-helpers";

/**
 * Physics SVG visualizers (Wave SCHOOL-SIMS-ARMY): resistor networks, the
 * Kirchhoff two-loop circuit, a rotating Faraday coil, the RLC impedance
 * curve, the photoelectric cathode ray and the six logic-gate truth table.
 * Every renderer is a pure function of the current parameter snapshot.
 */

const GREEN = "#17855c";
const SLATE = "#475569";

export function ResistorsViz({ mode, r1, r2 }: { mode: string; r1: number; r2: number }) {
  const parallel = mode === "parallel";
  return (
    <svg viewBox="0 0 320 110" className="h-auto w-full max-w-sm" role="img" aria-label="شبكة المقاومات">
      <line x1={16} y1={55} x2={70} y2={55} stroke={SLATE} strokeWidth={2} />
      <rect x={70} y={45} width={60} height={20} rx={4} fill="white" stroke={GREEN} strokeWidth={2} />
      <text x={100} y={59} fontSize={11} textAnchor="middle" fill={SLATE}>{r1}Ω</text>
      {parallel ? (
        <>
          <line x1={16} y1={55} x2={16} y2={95} stroke={SLATE} strokeWidth={2} />
          <line x1={16} y1={95} x2={70} y2={95} stroke={SLATE} strokeWidth={2} />
          <rect x={70} y={85} width={60} height={20} rx={4} fill="white" stroke={GREEN} strokeWidth={2} />
          <text x={100} y={99} fontSize={11} textAnchor="middle" fill={SLATE}>{r2}Ω</text>
          <line x1={130} y1={95} x2={230} y2={95} stroke={SLATE} strokeWidth={2} />
          <line x1={230} y1={95} x2={230} y2={55} stroke={SLATE} strokeWidth={2} />
        </>
      ) : (
        <>
          <line x1={130} y1={55} x2={170} y2={55} stroke={SLATE} strokeWidth={2} />
          <rect x={170} y={45} width={60} height={20} rx={4} fill="white" stroke={GREEN} strokeWidth={2} />
          <text x={200} y={59} fontSize={11} textAnchor="middle" fill={SLATE}>{r2}Ω</text>
        </>
      )}
      <line x1={parallel ? 230 : 230} y1={55} x2={280} y2={55} stroke={SLATE} strokeWidth={2} />
      <circle cx={292} cy={55} r={9} fill="none" stroke={SLATE} strokeWidth={2} />
      <text x={292} y={59} fontSize={9} textAnchor="middle" fill={SLATE}>V</text>
    </svg>
  );
}

export function KirchhoffViz({ i1, i2, i3 }: { i1: number; i2: number; i3: number }) {
  const label = (value: number) => `${value.toFixed(2)}A`;
  return (
    <svg viewBox="0 0 320 120" className="h-auto w-full max-w-sm" role="img" aria-label="شبكة كيرشوف">
      <rect x={10} y={20} width={70} height={28} rx={4} fill="#eff6ff" stroke="#2563eb" />
      <text x={45} y={38} fontSize={10} textAnchor="middle" fill="#2563eb">E₁</text>
      <rect x={10} y={72} width={70} height={28} rx={4} fill="#eff6ff" stroke="#7c3aed" />
      <text x={45} y={90} fontSize={10} textAnchor="middle" fill="#7c3aed">E₂</text>
      <rect x={230} y={46} width={70} height={28} rx={4} fill="white" stroke={GREEN} />
      <text x={265} y={64} fontSize={10} textAnchor="middle" fill={GREEN}>R₃</text>
      <line x1={80} y1={34} x2={160} y2={55} stroke={SLATE} strokeWidth={2} />
      <line x1={80} y1={86} x2={160} y2={65} stroke={SLATE} strokeWidth={2} />
      <line x1={160} y1={60} x2={230} y2={60} stroke={SLATE} strokeWidth={2} />
      <circle cx={160} cy={60} r={4} fill={SLATE} />
      <text x={118} y={30} fontSize={10} fill="#2563eb">i₁ = {label(i1)}</text>
      <text x={118} y={104} fontSize={10} fill="#7c3aed">i₂ = {label(i2)}</text>
      <text x={185} y={52} fontSize={10} fill={GREEN}>i₃ = {label(i3)}</text>
    </svg>
  );
}

export function FaradayViz({ emf, angleDeg }: { emf: number; angleDeg: number }) {
  const coilRotation = Math.min(angleDeg, 45);
  return (
    <svg viewBox="0 0 320 120" className="h-auto w-full max-w-sm" role="img" aria-label="ملف فاراداي الدوار">
      <line x1={20} y1={60} x2={90} y2={30} stroke={SLATE} strokeWidth={1.5} strokeDasharray="4 3" />
      <line x1={20} y1={60} x2={90} y2={90} stroke={SLATE} strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={30} y={54} fontSize={9} fill={SLATE}>B</text>
      <ellipse cx={150} cy={60} rx={52} ry={20} fill="none" stroke={GREEN} strokeWidth={3}
        transform={`rotate(${coilRotation} 150 60)`} />
      <circle cx={150} cy={60} r={5} fill={SLATE} />
      <line x1={202} y1={60} x2={250} y2={60} stroke={SLATE} strokeWidth={2} />
      <circle cx={268} cy={60} r={14} fill="white" stroke={emf > 0 ? GREEN : SLATE} strokeWidth={2} />
      <text x={268} y={64} fontSize={10} textAnchor="middle" fill={emf > 0 ? GREEN : SLATE}>
        {emf > 0 ? "ε" : "0"}
      </text>
      <text x={110} y={104} fontSize={10} fill={GREEN}>ε_peak = {emf.toFixed(1)}V</text>
    </svg>
  );
}

/** Impedance curve around resonance with the current operating point. */
export function RlcViz({ rOhm, lH, cF, freqHz }: { rOhm: number; lH: number; cF: number; freqHz: number }) {
  const rlc = rlcSeries(rOhm, lH, cF, freqHz);
  const points: string[] = [];
  const f0 = rlc.resonanceHz;
  const start = Math.max(1, f0 * 0.2);
  for (let i = 0; i <= 60; i += 1) {
    const f = start + ((f0 * 1.8 - start) * i) / 60;
    const z = rlcSeries(rOhm, lH, cF, f);
    points.push(`${(30 + (i * 260) / 60).toFixed(1)},${(95 - Math.min(z.zOhm / rOhm, 5) * 15).toFixed(1)}`);
  }
  const cursorX = 30 + ((freqHz - start) / (f0 * 1.8 - start)) * 260;
  return (
    <svg viewBox="0 0 320 110" className="h-auto w-full max-w-sm" role="img" aria-label="منحنى الممانعة حول الرنين">
      <line x1={30} y1={95} x2={300} y2={95} stroke={SLATE} />
      <line x1={30} y1={10} x2={30} y2={95} stroke={SLATE} />
      <polyline points={points.join(" ")} fill="none" stroke="#2563eb" strokeWidth={2} />
      <line x1={30 + ((f0 - start) / (f0 * 1.8 - start)) * 260} y1={10} x2={30 + ((f0 - start) / (f0 * 1.8 - start)) * 260} y2={95}
        stroke="#d97706" strokeDasharray="4 3" />
      <text x={30 + ((f0 - start) / (f0 * 1.8 - start)) * 260} y={20} fontSize={9} fill="#d97706" textAnchor="middle">f₀</text>
      <circle cx={Math.max(30, Math.min(300, cursorX))} cy={95 - Math.min(rlc.zOhm / rOhm, 5) * 15} r={4} fill={GREEN} />
      <text x={38} y={22} fontSize={9} fill={SLATE}>Z(f)</text>
    </svg>
  );
}

export function PhotoelectricViz({ emitted }: { emitted: boolean }) {
  return (
    <svg viewBox="0 0 320 110" className="h-auto w-full max-w-sm" role="img" aria-label="أشعة على لوح كهروضوئي">
      <rect x={210} y={25} width={16} height={60} rx={3} fill="#e2e8f0" stroke={SLATE} />
      <text x={218} y={100} fontSize={9} textAnchor="middle" fill={SLATE}>فلز</text>
      {[0, 1, 2].map((index) => (
        <line key={index} x1={30} y1={35 + index * 20} x2={205} y2={52 + index * 2}
          stroke={emitted ? "#f59e0b" : "#94a3b8"} strokeWidth={2} />
      ))}
      {emitted ? (
        <>
          <circle cx={258} cy={40} r={5} fill={GREEN} />
          <circle cx={272} cy={62} r={5} fill={GREEN} />
          <circle cx={264} cy={82} r={5} fill={GREEN} />
          <text x={235} y={20} fontSize={10} fill={GREEN}>e⁻ تنبعث!</text>
        </>
      ) : (
        <text x={235} y={50} fontSize={10} fill="#dc2626">E &lt; φ: لا انبعاث</text>
      )}
    </svg>
  );
}

export function GatesViz({ a, b }: { a: boolean; b: boolean }) {
  const rows: Array<[string, boolean]> = [
    ["AND", a && b],
    ["OR", a || b],
    ["NOT", !a],
    ["NAND", !(a && b)],
    ["NOR", !(a || b)],
    ["XOR", a !== b],
  ];
  return (
    <svg viewBox="0 0 320 130" className="h-auto w-full max-w-sm" role="img" aria-label="جدول البوابات الحي">
      <rect x={6} y={4} width={58} height={20} rx={3} fill="#f1f5f9" />
      <text x={35} y={18} fontSize={11} textAnchor="middle" fill={SLATE}>Gate</text>
      <rect x={66} y={4} width={40} height={20} rx={3} fill={a ? GREEN : "#f1f5f9"} />
      <text x={86} y={18} fontSize={11} textAnchor="middle" fill={a ? "white" : SLATE}>{a ? "1" : "0"}</text>
      <rect x={108} y={4} width={40} height={20} rx={3} fill={b ? GREEN : "#f1f5f9"} />
      <text x={128} y={18} fontSize={11} textAnchor="middle" fill={b ? "white" : SLATE}>{b ? "1" : "0"}</text>
      <rect x={150} y={4} width={40} height={20} rx={3} fill="#f1f5f9" />
      <text x={170} y={18} fontSize={11} textAnchor="middle" fill={SLATE}>Out</text>
      {rows.map(([gate, out], index) => (
        <g key={gate} transform={`translate(0, ${26 + index * 17})`}>
          <text x={35} y={13} fontSize={10.5} textAnchor="middle" fill={SLATE} fontFamily="monospace">{gate}</text>
          <text x={86} y={13} fontSize={11} textAnchor="middle" fill={SLATE}>{a ? "1" : "0"}</text>
          <text x={128} y={13} fontSize={11} textAnchor="middle" fill={SLATE}>{b ? "1" : "0"}</text>
          <text x={170} y={13} fontSize={12} textAnchor="middle" fill={out ? GREEN : "#dc2626"} fontWeight={700}>{out ? "1" : "0"}</text>
        </g>
      ))}
    </svg>
  );
}
