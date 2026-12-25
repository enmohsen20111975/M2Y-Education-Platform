/**
 * Domain entry for the school simulations & infographics lab (Wave
 * SCHOOL-SIMS-ARMY): registry, pure helpers, live compute and infographics.
 */
export {
  SIMULATIONS,
  defaultChoices,
  defaultValues,
  filterSimulations,
  findSimulation,
  listSimulations,
} from "./simulations";
export {
  computeById,
  computeSimulation,
} from "./compute";
export {
  argand,
  definiteIntegral,
  derivativeAt,
  evalSimFunction,
  faradayEmf,
  kirchhoffTwoLoop,
  logicGate,
  ohmLaw,
  photoelectric,
  resistorNetwork,
  rlcSeries,
  spaceVector,
  tangentLine,
  WORK_FUNCTIONS_EV,
} from "./calc-helpers";
export {
  INFOGRAPHICS,
  findInfographic,
  infographicsForSim,
} from "./infographics";
export type {
  ArgandResult,
  FaradayResult,
  FunctionKind,
  GateName,
  KirchhoffCurrents,
  OhmResult,
  PhotoelectricResult,
  ResistorNetworkResult,
  RlcResult,
  SpaceVectorResult,
} from "./calc-helpers";
export type {
  Infographic,
  InfographicKind,
  InteractiveSimulation,
  SimCategory,
  SimChoice,
  SimReadout,
  SimSubject,
  SimVizKind,
  SimulationParam,
} from "./types";
