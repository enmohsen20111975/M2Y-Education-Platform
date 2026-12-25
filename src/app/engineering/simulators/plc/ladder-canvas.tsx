"use client";

import * as React from "react";
import { readBit, type LadderRung, type PlcMemory } from "@/domains/engineering/simulators/plc";

/**
 * SVG Ladder Logic diagram renderer (Wave SIM-PLC-ARMY, ported from the staged
 * LadderLogicEditor concept): two energized rails, rungs evaluated for display
 * power-flow coloring (contacts/branch/timers/counters), Arabic element labels.
 * Display-only evaluation — the canonical semantics live in the PLC engine.
 */

const RAIL_LEFT = 22;
const RAIL_RIGHT = 618;
const ROW_HEIGHT = 74;
const ELEMENT_W = 86;

const ENERGIZED = "#17855c";
const IDLE = "#475569";
const RAIL = "#94a3b8";

function contactSymbol(x: number, y: number, mode: "xic" | "xio", color: string, key: string): React.ReactNode {
  return (
    <g key={key}>
      <line x1={x} y1={y - 12} x2={x} y2={y + 12} stroke={color} strokeWidth={2.5} />
      <line x1={x + 14} y1={y - 12} x2={x + 14} y2={y + 12} stroke={color} strokeWidth={2.5} />
      {mode === "xio" ? (
        <line x1={x - 3} y1={y + 11} x2={x + 17} y2={y - 11} stroke={color} strokeWidth={2.5} />
      ) : null}
    </g>
  );
}

function coilSymbol(x: number, y: number, mode: "ote" | "otl" | "otu", color: string, key: string): React.ReactNode {
  const glyph = mode === "ote" ? "" : mode === "otl" ? "S" : "R";
  return (
    <g key={key}>
      <circle cx={x + 12} cy={y} r={13} fill="white" stroke={color} strokeWidth={2.5} />
      <text x={x + 12} y={y + 4} fontSize={11} textAnchor="middle" fill={color} fontWeight={700}>
        {glyph}
      </text>
    </g>
  );
}

function blockSymbol(
  x: number,
  y: number,
  title: string,
  subtitle: string,
  color: string,
  key: string,
): React.ReactNode {
  return (
    <g key={key}>
      <rect x={x} y={y - 18} width={58} height={36} rx={4} fill="white" stroke={color} strokeWidth={2.5} />
      <text x={x + 29} y={y - 4} fontSize={10} textAnchor="middle" fill={color} fontWeight={700}>
        {title}
      </text>
      <text x={x + 29} y={y + 10} fontSize={9} textAnchor="middle" fill={color}>
        {subtitle}
      </text>
    </g>
  );
}

/** Display-only power-flow chain (mirrors engine semantics for coloring). */
function displayPower(memory: PlcMemory, rung: LadderRung, dtMs: number): boolean[] {
  const flags: boolean[] = [];
  let power = true;
  for (const element of rung.elements) {
    if (element.kind === "contact") {
      power = power && (element.mode === "xic" ? readBit(memory, element.address) : !readBit(memory, element.address));
    } else if (element.kind === "branch") {
      power =
        power &&
        element.paths.some((path) =>
          path.every((contact) =>
            contact.mode === "xic" ? readBit(memory, contact.address) : !readBit(memory, contact.address),
          ),
        );
    } else if (element.kind === "timer") {
      const timer = memory.timers[element.address];
      power = power && (timer?.done === true);
      void dtMs;
    } else if (element.kind === "counter") {
      const counter = memory.counters[element.address];
      power = power && (counter?.done === true);
    }
    flags.push(power);
  }
  return flags;
}

function elementLabel(x: number, y: number, top: string, bottom: string, key: string): React.ReactNode {
  return (
    <g key={key}>
      <text x={x} y={y - 20} fontSize={10.5} textAnchor="middle" fill="#0f172a" fontFamily="monospace">
        {top}
      </text>
      <text x={x} y={y + 26} fontSize={9.5} textAnchor="middle" fill="#64748b">
        {bottom}
      </text>
    </g>
  );
}

export function LadderCanvas({ memory, rungs, version }: { memory: PlcMemory | null; rungs: readonly LadderRung[]; version: number }) {
  const height = Math.max(120, rungs.length * ROW_HEIGHT + 26);
  void version; // re-render trigger from the scan loop

  const renderRung = (rung: LadderRung, rowIndex: number): React.ReactNode => {
    if (!memory) return null;
    const y = 38 + rowIndex * ROW_HEIGHT;
    const flags = displayPower(memory, rung, 0);
    const nodes: React.ReactNode[] = [];
    let cursor = RAIL_LEFT + 14;
    const wireColor = (index: number) => (index === 0 || (flags[index - 1] ?? false) ? ENERGIZED : IDLE);

    nodes.push(
      <line key={`lead-${rung.id}`} x1={RAIL_LEFT} y1={y} x2={cursor} y2={y} stroke={ENERGIZED} strokeWidth={2} />,
    );

    rung.elements.forEach((element, index) => {
      const centerX = cursor + ELEMENT_W / 2;
      if (element.kind === "contact") {
        nodes.push(contactSymbol(centerX, y, element.mode, wireColor(index), `c-${rung.id}-${index}`));
        nodes.push(elementLabel(centerX + 7, y, element.address, element.labelAr ?? "", `l-${rung.id}-${index}`));
        cursor += ELEMENT_W;
      } else if (element.kind === "branch") {
        const branchSpan = Math.max(1, element.paths.length ? Math.max(...element.paths.map((p) => p.length)) : 1) * ELEMENT_W;
        const branchStart = cursor;
        element.paths.forEach((path, pathIndex) => {
          const pathY = y - 20 * (pathIndex + 1);
          const pathColor = element.paths.some(() => flags[index]) ? ENERGIZED : IDLE;
          nodes.push(
            <g key={`bp-${rung.id}-${index}-${pathIndex}`}>
              <line x1={branchStart} y1={pathY} x2={branchStart + branchSpan} y2={pathY} stroke={pathColor} strokeWidth={2} />
              <line x1={branchStart} y1={y} x2={branchStart} y2={pathY} stroke={pathColor} strokeWidth={2} />
              <line x1={branchStart + branchSpan} y1={y} x2={branchStart + branchSpan} y2={pathY} stroke={pathColor} strokeWidth={2} />
            </g>,
          );
          path.forEach((contact, contactIndex) => {
            const cx = branchStart + (contactIndex + 0.5) * (branchSpan / Math.max(path.length, 1)) - 7;
            nodes.push(contactSymbol(cx, pathY, contact.mode, pathColor, `bc-${rung.id}-${index}-${pathIndex}-${contactIndex}`));
            nodes.push(elementLabel(cx + 7, pathY, contact.address, contact.labelAr ?? "", `bl-${rung.id}-${index}-${pathIndex}-${contactIndex}`));
          });
        });
        cursor += branchSpan;
      } else if (element.kind === "coil") {
        const coilOn = readBit(memory, element.address);
        nodes.push(coilSymbol(cursor + 20, y, element.mode, coilOn ? ENERGIZED : wireColor(index), `o-${rung.id}-${index}`));
        nodes.push(elementLabel(cursor + 32, y, element.address, element.labelAr ?? "", `ol-${rung.id}-${index}`));
        cursor += 72;
      } else if (element.kind === "timer") {
        nodes.push(
          blockSymbol(centerX - 20, y, element.mode.toUpperCase(), `${(element.presetMs / 1000).toFixed(1)}s`, flags[index] ? ENERGIZED : IDLE, `t-${rung.id}-${index}`),
        );
        nodes.push(elementLabel(centerX - 6, y, element.address, element.labelAr ?? "", `tl-${rung.id}-${index}`));
        cursor += ELEMENT_W;
      } else if (element.kind === "counter") {
        nodes.push(
          blockSymbol(centerX - 20, y, element.mode.toUpperCase(), `/${element.preset}`, flags[index] ? ENERGIZED : IDLE, `ct-${rung.id}-${index}`),
        );
        nodes.push(elementLabel(centerX - 6, y, element.address, element.labelAr ?? "", `ctl-${rung.id}-${index}`));
        cursor += ELEMENT_W;
      }
      const nextX = cursor;
      nodes.push(
        <line key={`w-${rung.id}-${index}`} x1={nextX - (element.kind === "coil" ? 52 : ELEMENT_W - 14)} y1={y} x2={nextX} y2={y} stroke={flags[index] ? ENERGIZED : IDLE} strokeWidth={2} />,
      );
    });

    const tail = flags[flags.length - 1] ?? false;
    nodes.push(
      <line key={`tail-${rung.id}`} x1={cursor} y1={y} x2={RAIL_RIGHT} y2={y} stroke={tail ? ENERGIZED : IDLE} strokeWidth={2} />,
    );
    if (rung.commentAr) {
      nodes.push(
        <text key={`cm-${rung.id}`} x={RAIL_RIGHT - 6} y={y + 40} fontSize={9.5} textAnchor="end" fill="#94a3b8">
          {rung.commentAr}
        </text>,
      );
    }
    return nodes;
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white" dir="ltr">
      <svg viewBox={`0 0 640 ${height}`} className="block h-auto w-full min-w-[560px]" role="img" aria-label="مخطط السلم المنطقي الحي">
        <line x1={RAIL_LEFT} y1={10} x2={RAIL_LEFT} y2={height - 10} stroke={RAIL} strokeWidth={3} />
        <line x1={RAIL_RIGHT} y1={10} x2={RAIL_RIGHT} y2={height - 10} stroke={RAIL} strokeWidth={3} />
        <text x={RAIL_LEFT - 14} y={22} fontSize={11} fill={ENERGIZED} fontWeight={700}>L1</text>
        <text x={RAIL_RIGHT + 6} y={22} fontSize={11} fill={ENERGIZED} fontWeight={700}>N</text>
        {rungs.map(renderRung)}
      </svg>
    </div>
  );
}
