"use client";

import * as React from "react";
import { CircuitBoard, Table2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  generateTruthTable,
  LOGIC_PRESETS,
  LogicValidationError,
  solveCircuit,
  validateLogicCircuit,
  type LogicCircuitModel,
  type LogicNodeModel,
  type TruthTable,
} from "@/domains/engineering/simulators/logic";

/**
 * Digital logic simulator view (P2-Pro-Tools wave): one ready preset at a
 * time rendered as a live SVG schematic — interactive toggle switches on
 * INPUT nodes, glowing LED outputs, and an exact auto-generated truth table.
 * All solving happens through the pure domain engine; zero local logic.
 */

const NODE_W = 96;
const NODE_H = 44;

const TYPE_FILL: Record<string, string> = {
  INPUT: "#f0fdf4",
  OUTPUT: "#fefce8",
  AND: "#eff6ff",
  OR: "#eff6ff",
  NOT: "#eff6ff",
  NAND: "#eff6ff",
  NOR: "#eff6ff",
  XOR: "#eff6ff",
  XNOR: "#eff6ff",
};

function nodeLabel(node: LogicNodeModel): string {
  return node.type === "INPUT" || node.type === "OUTPUT" ? node.label : `${node.label}`;
}

export function LogicSimulatorView() {
  const [presetId, setPresetId] = React.useState<string>(LOGIC_PRESETS[0].id);
  const preset = LOGIC_PRESETS.find((candidate) => candidate.id === presetId) ?? LOGIC_PRESETS[0];
  const circuit = React.useMemo<LogicCircuitModel>(() => validateLogicCircuit(preset.circuit), [preset.circuit]);
  const [inputValues, setInputValues] = React.useState<Record<string, boolean>>({});
  const [initializedFor, setInitializedFor] = React.useState<LogicCircuitModel>(circuit);
  const [showTruth, setShowTruth] = React.useState(false);

  // Adjusting state during render (React "derived state" pattern): reset the
  // switches whenever the loaded preset circuit changes — no effect needed.
  if (initializedFor !== circuit) {
    setInitializedFor(circuit);
    const initial: Record<string, boolean> = {};
    for (const node of circuit.nodes) if (node.type === "INPUT") initial[node.id] = false;
    setInputValues(initial);
  }

  const solved = React.useMemo(() => {
    try {
      return solveCircuit(circuit, inputValues);
    } catch {
      return {};
    }
  }, [circuit, inputValues]);

  const truthTable = React.useMemo<TruthTable | null>(() => {
    if (!showTruth) return null;
    try {
      return generateTruthTable(circuit);
    } catch (caught) {
      if (caught instanceof LogicValidationError) return null;
      throw caught;
    }
  }, [circuit, showTruth]);

  const inputNodes = circuit.nodes.filter((node) => node.type === "INPUT");

  function toggle(nodeId: string) {
    setInputValues((current) => ({ ...current, [nodeId]: !current[nodeId] }));
  }

  const width = Math.max(...circuit.nodes.map((node) => node.x)) + NODE_W + 40;
  const height = Math.max(...circuit.nodes.map((node) => node.y)) + NODE_H + 40;
  const nodeById = new Map(circuit.nodes.map((node) => [node.id, node] as const));

  return (
    <Card>
      <CardHeader className="space-y-2">
        <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
          <CircuitBoard className="h-5 w-5" aria-hidden="true" />
          محاكي البوابات المنطقية الرقمية
          <Badge variant="outline">{circuit.nodes.length} عنصر</Badge>
          <Badge variant="outline">{circuit.wires.length} سلك</Badge>
        </CardTitle>
        <CardDescription>{preset.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Select value={presetId} onValueChange={setPresetId}>
            <SelectTrigger className="w-72" aria-label="اختيار دائرة جاهزة">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LOGIC_PRESETS.map((candidate) => (
                <SelectItem key={candidate.id} value={candidate.id}>
                  {candidate.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="sm" variant={showTruth ? "default" : "outline"} onClick={() => setShowTruth((value) => !value)}>
            <Table2 className="h-4 w-4" aria-hidden="true" />
            {showTruth ? "إخفاء جدول الحقيقة" : "جدول الحقيقة التلقائي"}
          </Button>
          <span className="text-xs text-muted-foreground">انقر المفاتيح الخضراء لتبديل المداخل (1/0).</span>
        </div>

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full max-w-4xl rounded-lg border bg-white"
          role="img"
          aria-label={`مخطط الدائرة: ${preset.title}`}
        >
          {circuit.wires.map((wire) => {
            const from = nodeById.get(wire.from);
            const to = nodeById.get(wire.to);
            if (!from || !to) return null;
            const live = solved[wire.from]?.[0] ?? false;
            return (
              <g key={wire.id}>
                <line
                  x1={from.x + NODE_W}
                  y1={from.y + NODE_H / 2}
                  x2={to.x}
                  y2={to.y + NODE_H / 2}
                  stroke={live ? "#16a34a" : "#94a3b8"}
                  strokeWidth={2}
                />
                <circle cx={to.x} cy={to.y + NODE_H / 2} r={3} fill={live ? "#16a34a" : "#94a3b8"} />
              </g>
            );
          })}
          {circuit.nodes.map((node) => {
            const isInput = node.type === "INPUT";
            const isOutput = node.type === "OUTPUT";
            const state = isInput ? (inputValues[node.id] ?? false) : (solved[node.id]?.[0] ?? false);
            return (
              <g key={node.id}>
                <rect
                  x={node.x}
                  y={node.y}
                  width={NODE_W}
                  height={NODE_H}
                  rx={8}
                  fill={TYPE_FILL[node.type] ?? "#eff6ff"}
                  stroke={isInput && state ? "#16a34a" : isOutput && state ? "#ca8a04" : "#64748b"}
                  strokeWidth={isInput || isOutput ? 2.5 : 1.5}
                  style={isInput ? { cursor: "pointer" } : undefined}
                  onClick={isInput ? () => toggle(node.id) : undefined}
                />
                <text
                  x={node.x + NODE_W / 2}
                  y={node.y + NODE_H / 2 - (isInput || isOutput ? 4 : 0)}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontSize={13}
                  fontWeight={600}
                  fill="#0f172a"
                  style={isInput ? { cursor: "pointer" } : undefined}
                  onClick={isInput ? () => toggle(node.id) : undefined}
                >
                  {nodeLabel(node)}
                </text>
                <text
                  x={node.x + NODE_W / 2}
                  y={node.y + NODE_H - 8}
                  textAnchor="middle"
                  fontSize={10}
                  fill={isInput && state ? "#16a34a" : isOutput && state ? "#ca8a04" : "#64748b"}
                >
                  {isInput ? (state ? "1" : "0") : isOutput ? (state ? "● ON" : "○ OFF") : node.type}
                </text>
              </g>
            );
          })}
        </svg>

        {showTruth && truthTable ? (
          <div className="overflow-x-auto rounded-lg border" dir="ltr">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  {truthTable.inputLabels.map((label) => (
                    <th key={`in-${label}`} className="px-3 py-2 text-center font-semibold">{label}</th>
                  ))}
                  <th className="px-2" aria-hidden="true" />
                  {truthTable.outputLabels.map((label) => (
                    <th key={`out-${label}`} className="px-3 py-2 text-center font-semibold">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {truthTable.rows.map((row, index) => {
                  const isCurrent = row.inputs.every((value, position) => (inputValues[inputNodes[position].id] ?? false) === value);
                  return (
                    <tr key={index} className={isCurrent ? "bg-primary/10" : index % 2 ? "bg-muted/40" : ""}>
                      {row.inputs.map((value, position) => (
                        <td key={`in-${position}`} className="px-3 py-1.5 text-center font-mono">{value ? 1 : 0}</td>
                      ))}
                      <td className="px-2 text-muted-foreground" aria-hidden="true">→</td>
                      {row.outputs.map((value, position) => (
                        <td key={`out-${position}`} className="px-3 py-1.5 text-center font-mono font-semibold">{value ? 1 : 0}</td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : null}
        {showTruth && !truthTable ? (
          <p className="text-sm text-muted-foreground">تعذّر توليد جدول الحقيقة لهذه الدائرة — راجع حدود المداخل.</p>
        ) : null}
      </CardContent>
    </Card>
  );
}
