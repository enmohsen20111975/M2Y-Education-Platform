/**
 * Public surface of the digital logic simulator domain (P2-Pro-Tools wave).
 * `logic-service.ts` is the canonical validate/solve/truth-table engine;
 * `presets.ts` holds the five ready circuits; `types.ts` the model contract.
 */

export {
  evaluateGate,
  generateTruthTable,
  solveCircuit,
  validateLogicCircuit,
} from "./logic-service";
export {
  GATE_INPUT_COUNT,
  GATE_OUTPUT_COUNT,
  GATE_OUTPUT_LABELS,
  LOGIC_NODE_TYPES,
  LogicValidationError,
} from "./types";
export type {
  LogicCircuitModel,
  LogicNodeModel,
  LogicNodeType,
  LogicValidationErrorCode,
  LogicWireModel,
  TruthTable,
  TruthTableRow,
} from "./types";
export {
  FULL_ADDER_PRESET,
  HALF_ADDER_PRESET,
  INTERLOCK_PRESET,
  LOGIC_PRESETS,
  MUX_PRESET,
  PARITY_PRESET,
} from "./presets";
export type { LogicPreset } from "./presets";
