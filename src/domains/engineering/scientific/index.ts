/**
 * Scientific & engineering workbench barrel (P2-EQUATIONS-SCIENTIFIC).
 */

export {
  UNIT_CATEGORIES,
  listUnitCategories,
  getCategoryUnits,
  convertUnit,
  convertToAllPeers,
  type UnitCategory,
  type UnitCategoryDefinition,
  type UnitDefinition,
  type ConversionResult,
} from "./unit-converter";
export {
  PHYSICAL_CONSTANTS,
  MECHANICAL_TABLES,
  constantsScope,
  getMechanicalTable,
  type PhysicalConstant,
  type MechanicalTable,
} from "./constants-data";
export {
  vectorMagnitude,
  vectorDot,
  vectorCross,
  vectorAngleDeg,
  vectorAdd,
  vectorScale,
  vectorUnit,
  vectorProjection,
  solveLinear,
  solveQuadratic,
  solveCubic,
  numericalDerivative,
  numericalSecondDerivative,
  simpsonIntegrate,
  sampleFunction,
  type Vector2,
  type Vector3,
  type RootResult,
} from "./solvers";
export {
  ATOMIC_WEIGHTS,
  molarMass,
  parseFormula,
  balanceReaction,
  balanceStandardReaction,
  STANDARD_REACTIONS,
  type FormulaComponent,
  type MolarMassResult,
  type StandardReaction,
} from "./chemistry";
