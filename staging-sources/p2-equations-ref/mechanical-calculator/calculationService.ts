// A collection of functions to perform mechanical calculations.
// Each function corresponds to a calculator's `id` from mechanicalData.ts.

interface DensityCalculatorInputs {
  mass?: number;    // kg
  volume?: number;  // m³
  density?: number; // kg/m³
}

export const densityCalculator = (inputs: DensityCalculatorInputs): { result: number } => {
    const numInputs = Object.keys(inputs).length;

    if (numInputs !== 2) {
        throw new Error("Please provide exactly two of the three values.");
    }

    if (inputs.mass === undefined) {
        return { result: inputs.density! * inputs.volume! };
    }

    if (inputs.volume === undefined) {
        if (inputs.density === 0) throw new Error("Density cannot be zero for volume calculation.");
        return { result: inputs.mass! / inputs.density! };
    }

    if (inputs.density === undefined) {
        if (inputs.volume === 0) throw new Error("Volume cannot be zero for density calculation.");
        return { result: inputs.mass! / inputs.volume! };
    }

    throw new Error("Could not determine which variable to calculate.");
};

interface BendingStressInputs {
  moment: number;    // N·m
  distance: number;  // mm
  inertia: number;   // mm^4
}

export const bendingStress = (inputs: BendingStressInputs): { bendingStress: number } => {
  const { moment, distance, inertia } = inputs;

  if (inertia === 0) {
    throw new Error("Moment of inertia cannot be zero.");
  }
  
  // Convert moment from N·m to N·mm by multiplying by 1000
  const momentInNmm = moment * 1000;

  // σ (MPa) = (M (N·mm) * y (mm)) / I (mm^4)
  const stress = (momentInNmm * distance) / inertia;
  
  return { bendingStress: stress };
};


interface ReynoldsNumberInputs {
  density: number;    // kg/m³
  velocity: number;   // m/s
  diameter: number;   // mm
  viscosity: number;  // Pa·s or N·s/m²
}

export const reynoldsNumber = (inputs: ReynoldsNumberInputs): { reynolds: number } => {
    const { density, velocity, diameter, viscosity } = inputs;
    
    if (viscosity === 0) {
        throw new Error("Dynamic viscosity cannot be zero.");
    }

    // Convert diameter from mm to m
    const diameterInM = diameter / 1000;
    
    // Re = (ρ * V * D) / μ
    const re = (density * velocity * diameterInM) / viscosity;

    return { reynolds: re };
};


interface IdealGasLawInputs {
  pressure?: number;   // kPa
  volume?: number;     // m³
  moles?: number;      // mol
  temperature?: number;// °C
}

export const idealGasLaw = (inputs: IdealGasLawInputs): { result: number } => {
    const R = 8.314462; // J/(mol·K) or (Pa·m³)/(mol·K)
    
    const numInputs = Object.keys(inputs).length;
    if (numInputs !== 3) {
        throw new Error("Please provide exactly three of the four values.");
    }

    const tempK = (inputs.temperature !== undefined) ? inputs.temperature + 273.15 : undefined;
    const pressurePa = (inputs.pressure !== undefined) ? inputs.pressure * 1000 : undefined;

    if (inputs.pressure === undefined) {
        if (inputs.volume === 0) throw new Error("Volume cannot be zero when calculating pressure.");
        const p = (inputs.moles! * R * tempK!) / inputs.volume!;
        return { result: p / 1000 }; // Convert back to kPa
    }
    if (inputs.volume === undefined) {
        if (pressurePa === 0) throw new Error("Pressure cannot be zero when calculating volume.");
        const v = (inputs.moles! * R * tempK!) / pressurePa!;
        return { result: v };
    }
    if (inputs.moles === undefined) {
        if (tempK === 0) throw new Error("Temperature (in Kelvin) cannot be zero when calculating moles.");
        const n = (pressurePa! * inputs.volume!) / (R * tempK!);
        return { result: n };
    }
    if (inputs.temperature === undefined) {
        if (inputs.moles === 0) throw new Error("Moles cannot be zero when calculating temperature.");
        const t = (pressurePa! * inputs.volume!) / (inputs.moles! * R);
        return { result: t - 273.15 }; // Convert back to °C
    }

    throw new Error("Could not determine which variable to calculate.");
};

interface ThermalExpansionInputs {
  alpha: number;   // x10⁻⁶ /°C
  length: number;  // m
  deltaT: number;  // °C
}
export const thermalExpansion = (inputs: ThermalExpansionInputs): { deltaL: number } => {
  const { alpha, length, deltaT } = inputs;
  const deltaL_meters = (alpha * 1e-6) * length * deltaT;
  return { deltaL: deltaL_meters * 1000 }; // Convert to mm
};

interface AxialStressStrainInputs {
  force: number;   // N
  area: number;    // mm²
  modulus: number; // GPa
}
export const axialStressStrain = (inputs: AxialStressStrainInputs): { stress: number; strain: number } => {
  const { force, area, modulus } = inputs;
  if (area === 0) throw new Error("Area cannot be zero.");
  if (modulus === 0) throw new Error("Young's Modulus cannot be zero.");
  
  const stress = force / area;
  const strain_dimless = stress / (modulus * 1000);
  const strain_micro = strain_dimless * 1e6;

  return { stress: stress, strain: strain_micro };
};

interface TorsionalStressSolidShaftInputs {
  torque: number;     // N·m
  diameter: number;   // mm
}
export const torsionalStressSolidShaft = (inputs: TorsionalStressSolidShaftInputs): { maxStress: number } => {
  const { torque, diameter } = inputs;
  if (diameter === 0) throw new Error("Diameter cannot be zero.");

  const torqueNmm = torque * 1000;
  const maxStress = (16 * torqueNmm) / (Math.PI * Math.pow(diameter, 3));
  
  return { maxStress: maxStress };
};

interface TorsionalStressHollowShaftInputs {
  torque: number;         // N·m
  outerDiameter: number;  // mm
  innerDiameter: number;  // mm
}
export const torsionalStressHollowShaft = (inputs: TorsionalStressHollowShaftInputs): { maxStress: number } => {
  const { torque, outerDiameter, innerDiameter } = inputs;
  
  if (outerDiameter <= 0 || innerDiameter < 0) {
    throw new Error("Diameters must be positive.");
  }
  if (innerDiameter >= outerDiameter) {
    throw new Error("Inner diameter must be smaller than outer diameter.");
  }

  const torqueNmm = torque * 1000;
  const D4_minus_d4 = Math.pow(outerDiameter, 4) - Math.pow(innerDiameter, 4);
  
  if (D4_minus_d4 === 0) {
      throw new Error("The difference in diameter powers is zero, indicating an invalid input.");
  }

  const maxStress = (16 * torqueNmm * outerDiameter) / (Math.PI * D4_minus_d4);

  return { maxStress: maxStress };
};

interface SpurGearRatioInputs {
  teeth1: number;  // teeth
  teeth2: number;  // teeth
  speed1: number;  // rpm
  torque1: number; // N·m
}
export const spurGearRatio = (inputs: SpurGearRatioInputs): { gearRatio: number; speed2: number; torque2: number } => {
  const { teeth1, teeth2, speed1, torque1 } = inputs;
  if (teeth1 === 0) throw new Error("Input teeth cannot be zero.");

  const gearRatio = teeth2 / teeth1;
  const speed2 = speed1 / gearRatio;
  const torque2 = torque1 * gearRatio;
  
  return { gearRatio, speed2, torque2 };
};

interface BoltPreloadInputs {
  torque: number;   // N·m
  diameter: number; // mm
  nutFactor: number;// dimensionless
}
export const boltPreload = (inputs: BoltPreloadInputs): { preload: number } => {
  const { torque, diameter, nutFactor } = inputs;
  if (diameter === 0) throw new Error("Diameter cannot be zero.");
  if (nutFactor === 0) throw new Error("Nut Factor cannot be zero.");
  
  const diameterM = diameter / 1000;
  const preloadN = torque / (nutFactor * diameterM);
  const preloadKN = preloadN / 1000;

  return { preload: preloadKN };
};

interface FlowRateInputs {
  diameter: number; // mm
  velocity: number; // m/s
}
export const flowRate = (inputs: FlowRateInputs): { flowRateLs: number; flowRateM3h: number } => {
  const { diameter, velocity } = inputs;
  
  const diameterM = diameter / 1000;
  const area = Math.PI * Math.pow(diameterM, 2) / 4;
  const flowRateM3s = area * velocity;
  const flowRateLs = flowRateM3s * 1000;
  const flowRateM3h = flowRateM3s * 3600;
  
  return { flowRateLs, flowRateM3h };
};

interface HeatConductionInputs {
  conductivity: number; // W/(m·K)
  area: number;         // m²
  deltaT: number;       // °C or K
  thickness: number;    // mm
}
export const heatConduction = (inputs: HeatConductionInputs): { heatRate: number } => {
  const { conductivity, area, deltaT, thickness } = inputs;
  if (thickness === 0) throw new Error("Thickness cannot be zero.");

  const thicknessM = thickness / 1000;
  const heatRate = (conductivity * area * deltaT) / thicknessM;
  
  return { heatRate };
};

interface CoolingLoadInputs {
  airflow: number; // m³/s
  deltaT: number;  // °C
}
export const coolingLoad = (inputs: CoolingLoadInputs): { sensibleLoad: number } => {
  const { airflow, deltaT } = inputs;
  const RHO_AIR = 1.204; // kg/m³
  const CP_AIR = 1006;   // J/(kg·K)
  
  const sensibleLoadW = RHO_AIR * airflow * CP_AIR * deltaT;
  const sensibleLoadKW = sensibleLoadW / 1000;
  
  return { sensibleLoad: sensibleLoadKW };
};

interface BeltDriveRatioInputs {
  diameter1: number; // mm
  diameter2: number; // mm
  speed1: number;    // rpm
}
export const beltDriveRatio = (inputs: BeltDriveRatioInputs): { speed2: number } => {
  const { diameter1, diameter2, speed1 } = inputs;
  if (diameter2 === 0) throw new Error("Driven pulley diameter cannot be zero.");
  
  const speed2 = speed1 * (diameter1 / diameter2);
  
  return { speed2 };
};

interface NaturalFrequencyInputs {
  stiffness: number; // N/m
  mass: number;      // kg
}
export const naturalFrequency = (inputs: NaturalFrequencyInputs): { frequency: number } => {
  const { stiffness, mass } = inputs;
  if (mass <= 0) throw new Error("Mass must be be positive.");
  
  const frequency = (1 / (2 * Math.PI)) * Math.sqrt(stiffness / mass);
  
  return { frequency };
};

interface EulersBucklingLoadInputs {
  modulus: number; // GPa
  inertia: number; // mm⁴
  length: number;  // m
  factorK: number; // dimensionless
}
export const eulersBucklingLoad = (inputs: EulersBucklingLoadInputs): { criticalLoad: number } => {
  const { modulus, inertia, length, factorK } = inputs;
  if (length <= 0) throw new Error("Length must be positive.");
  if (factorK <= 0) throw new Error("K Factor must be positive.");

  const E_Pa = modulus * 1e9;
  const I_m4 = inertia * 1e-12;

  const criticalLoad_N = (Math.PI * Math.PI * E_Pa * I_m4) / Math.pow(factorK * length, 2);
  const criticalLoad_kN = criticalLoad_N / 1000;
  
  return { criticalLoad: criticalLoad_kN };
};

interface BearingL10LifeInputs {
  loadRatingC: number;    // N
  equivalentLoadP: number;// N
  rpm: number;            // rpm
}
export const bearingL10Life = (inputs: BearingL10LifeInputs): { l10MillionRevs: number, l10hHours: number } => {
  const { loadRatingC, equivalentLoadP, rpm } = inputs;
  if (equivalentLoadP <= 0) throw new Error("Equivalent load must be positive.");
  if (rpm <= 0) throw new Error("RPM must be positive.");

  const l10MillionRevs = Math.pow(loadRatingC / equivalentLoadP, 3);
  const l10hHours = (1e6 / (60 * rpm)) * l10MillionRevs;
  
  return { l10MillionRevs, l10hHours };
};

interface PumpPowerInputs {
  flowRate: number;   // m³/h
  head: number;       // m
  density: number;    // kg/m³
  efficiency: number; // %
}
export const pumpPower = (inputs: PumpPowerInputs): { hydraulicPower: number, shaftPower: number } => {
  const { flowRate, head, density, efficiency } = inputs;
  const g = 9.81; // m/s²

  if (efficiency <= 0 || efficiency > 100) throw new Error("Efficiency must be between 1 and 100.");

  const Q_m3_s = flowRate / 3600;
  const efficiency_decimal = efficiency / 100;

  const hydraulicPower_W = Q_m3_s * head * density * g;
  const shaftPower_W = hydraulicPower_W / efficiency_decimal;

  const hydraulicPower_kW = hydraulicPower_W / 1000;
  const shaftPower_kW = shaftPower_W / 1000;
  
  return { hydraulicPower: hydraulicPower_kW, shaftPower: shaftPower_kW };
};

interface SafetyFactorInputs {
  materialStrength: number; // MPa
  workingStress: number;    // MPa
}
export const safetyFactor = (inputs: SafetyFactorInputs): { factorOfSafety: number } => {
  const { materialStrength, workingStress } = inputs;
  if (workingStress === 0) {
    throw new Error("Working stress cannot be zero.");
  }
  
  const factorOfSafety = materialStrength / workingStress;
  
  return { factorOfSafety };
};

interface CarnotEfficiencyInputs {
    tempHot: number; // °C
    tempCold: number; // °C
}
export const carnotEfficiency = (inputs: CarnotEfficiencyInputs): { efficiency: number } => {
    const { tempHot, tempCold } = inputs;

    const Th_K = tempHot + 273.15;
    const Tc_K = tempCold + 273.15;

    if (Th_K <= 0) {
        throw new Error("Hot reservoir temperature must be above absolute zero.");
    }
    if (Tc_K < 0) {
        throw new Error("Cold reservoir temperature cannot be below absolute zero.");
    }
    if (Th_K <= Tc_K) {
        throw new Error("Hot reservoir temperature must be greater than cold reservoir temperature.");
    }

    const efficiency = 1 - (Tc_K / Th_K);
    return { efficiency: efficiency * 100 }; // Return as percentage
};

interface CriticalShaftSpeedInputs {
    modulus: number; // GPa
    inertia: number; // mm⁴
    length: number;  // m
    density: number; // kg/m³
    area: number;    // mm²
}
export const criticalShaftSpeed = (inputs: CriticalShaftSpeedInputs): { criticalSpeed: number } => {
    const { modulus, inertia, length, density, area } = inputs;

    if (length <= 0 || modulus <= 0 || inertia <= 0 || density <= 0 || area <= 0) {
        throw new Error("All input values must be positive.");
    }

    // Convert all units to base SI
    const E_Pa = modulus * 1e9;
    const I_m4 = inertia * 1e-12;
    const A_m2 = area * 1e-6;

    const termInsideSqrt = (E_Pa * I_m4) / (density * A_m2);
    if (termInsideSqrt < 0) {
        throw new Error("Invalid inputs resulting in a negative square root.");
    }

    const omega_n_rad_s = (Math.PI / Math.pow(length, 2)) * Math.sqrt(termInsideSqrt);
    
    // Convert from rad/s to rpm
    const Nc_rpm = omega_n_rad_s * (60 / (2 * Math.PI));

    return { criticalSpeed: Nc_rpm };
};

interface BeamDeflectionCantileverInputs {
  load: number;     // N
  length: number;   // m
  modulus: number;  // GPa
  inertia: number;  // mm⁴
}
export const beamDeflectionCantilever = (inputs: BeamDeflectionCantileverInputs): { deflection: number; slope: number } => {
  const { load, length, modulus, inertia } = inputs;
  if (modulus <= 0 || inertia <= 0) {
      throw new Error("Modulus and Inertia must be positive.");
  }
  
  // Convert units to be consistent (N, mm)
  const E_MPa = modulus * 1000; // GPa to MPa (N/mm²)
  const L_mm = length * 1000;   // m to mm

  const deflection_mm = (load * Math.pow(L_mm, 3)) / (3 * E_MPa * inertia);
  const slope_rad = (load * Math.pow(L_mm, 2)) / (2 * E_MPa * inertia);

  return { deflection: deflection_mm, slope: slope_rad };
};

interface ShearStressStrainInputs {
  force: number;   // N
  area: number;    // mm²
  modulus: number; // GPa
}
export const shearStressStrain = (inputs: ShearStressStrainInputs): { stress: number; strain: number } => {
  const { force, area, modulus } = inputs;
  if (area === 0) throw new Error("Area cannot be zero.");
  if (modulus === 0) throw new Error("Shear Modulus cannot be zero.");
  
  // τ (MPa) = V (N) / A (mm²)
  const stress = force / area;
  // G (GPa) to G (MPa) -> * 1000
  // γ (rad) = τ (MPa) / G (MPa)
  const strain_rad = stress / (modulus * 1000);
  const strain_microrad = strain_rad * 1e6;

  return { stress: stress, strain: strain_microrad };
};

interface BeltDrivePowerInputs {
  torque: number; // N·m
  speed: number;  // rpm
}
export const beltDrivePower = (inputs: BeltDrivePowerInputs): { power: number } => {
  const { torque, speed } = inputs;
  
  // Convert speed from rpm to rad/s
  // ω (rad/s) = N (rpm) * 2π / 60
  const speed_rad_s = speed * (2 * Math.PI) / 60;
  
  // Power (W) = Torque (N·m) * Angular Velocity (rad/s)
  const power_W = torque * speed_rad_s;
  
  // Convert power from W to kW
  const power_kW = power_W / 1000;
  
  return { power: power_kW };
};

interface BernoulliEquationInputs {
  density?: number; // kg/m³
  p1?: number; // kPa
  v1?: number; // m/s
  h1?: number; // m
  p2?: number; // kPa
  v2?: number; // m/s
  h2?: number; // m
}

export const bernoulliEquation = (inputs: BernoulliEquationInputs): { result: number } => {
    const g = 9.81; // m/s²
    const { density, p1, v1, h1, p2, v2, h2 } = inputs;
    const numInputs = Object.keys(inputs).length;

    if (density === undefined) {
        throw new Error("Fluid Density is a required input for all Bernoulli calculations.");
    }
    if (numInputs !== 6) { // 6 variables + density
        throw new Error("Please provide density and all but one of the other six variables.");
    }

    // All calculations in base SI units (Pa, m/s, m, kg/m³)
    const p1_Pa = p1 !== undefined ? p1 * 1000 : undefined;
    const p2_Pa = p2 !== undefined ? p2 * 1000 : undefined;
    
    // Calculate known terms on side 1
    const p1_term = p1_Pa !== undefined ? p1_Pa : 0;
    const v1_term = v1 !== undefined ? 0.5 * density * Math.pow(v1, 2) : 0;
    const h1_term = h1 !== undefined ? density * g * h1 : 0;

    // Calculate known terms on side 2
    const p2_term = p2_Pa !== undefined ? p2_Pa : 0;
    const v2_term = v2 !== undefined ? 0.5 * density * Math.pow(v2, 2) : 0;
    const h2_term = h2 !== undefined ? density * g * h2 : 0;

    const E1 = p1_term + v1_term + h1_term;
    const E2 = p2_term + v2_term + h2_term;

    if (p1 === undefined) {
        const result_Pa = E2 - v1_term - h1_term;
        return { result: result_Pa / 1000 }; // to kPa
    }
    if (v1 === undefined) {
        const remainder = E2 - p1_term - h1_term;
        if (remainder < 0 || density === 0) throw new Error("Calculation results in imaginary velocity or division by zero. Check inputs.");
        const v1_squared = remainder / (0.5 * density);
        return { result: Math.sqrt(v1_squared) };
    }
    if (h1 === undefined) {
        const remainder = E2 - p1_term - v1_term;
        if (density === 0) throw new Error("Density cannot be zero for height calculation.");
        return { result: remainder / (density * g) };
    }
    if (p2 === undefined) {
        const result_Pa = E1 - v2_term - h2_term;
        return { result: result_Pa / 1000 }; // to kPa
    }
    if (v2 === undefined) {
        const remainder = E1 - p2_term - h2_term;
        if (remainder < 0 || density === 0) throw new Error("Calculation results in imaginary velocity or division by zero. Check inputs.");
        const v2_squared = remainder / (0.5 * density);
        return { result: Math.sqrt(v2_squared) };
    }
    if (h2 === undefined) {
        const remainder = E1 - p2_term - v2_term;
        if (density === 0) throw new Error("Density cannot be zero for height calculation.");
        return { result: remainder / (density * g) };
    }

    throw new Error("Could not determine which variable to calculate. Ensure exactly one field (other than density) is blank.");
};

interface HeatConvectionInputs {
  convectionCoefficient: number; // W/(m²·K)
  surfaceArea: number;           // m²
  surfaceTemp: number;           // °C
  fluidTemp: number;             // °C
}
export const heatConvection = (inputs: HeatConvectionInputs): { heatRate: number } => {
  const { convectionCoefficient, surfaceArea, surfaceTemp, fluidTemp } = inputs;
  
  const deltaT = surfaceTemp - fluidTemp; // ΔT in °C is same as in K
  const heatRate = convectionCoefficient * surfaceArea * deltaT;
  
  return { heatRate };
};

interface ClutchTorqueInputs {
  actuationForce: number; // N
  frictionCoeff: number;  // dimensionless
  meanRadius: number;     // mm
  numSurfaces: number;    // dimensionless
}
export const clutchTorque = (inputs: ClutchTorqueInputs): { torqueCapacity: number } => {
  const { actuationForce, frictionCoeff, meanRadius, numSurfaces } = inputs;
  if (frictionCoeff < 0 || meanRadius <= 0 || numSurfaces <= 0) {
    throw new Error("Friction, radius, and number of surfaces must be positive.");
  }

  const meanRadius_m = meanRadius / 1000;
  const torqueCapacity = actuationForce * frictionCoeff * meanRadius_m * numSurfaces;

  return { torqueCapacity };
};

interface DampedFrequencyInputs {
  stiffness: number;          // N/m
  mass: number;               // kg
  dampingCoefficient: number; // N·s/m
}
export const dampedFrequency = (inputs: DampedFrequencyInputs): { dampedFrequency: number; dampingRatio: number } => {
  const { stiffness, mass, dampingCoefficient } = inputs;
  if (mass <= 0 || stiffness <= 0) {
    throw new Error("Mass and stiffness must be positive.");
  }
  if (dampingCoefficient < 0) {
      throw new Error("Damping coefficient cannot be negative.");
  }

  const criticalDamping = 2 * Math.sqrt(stiffness * mass);
  if (criticalDamping === 0) {
    throw new Error("Cannot calculate with zero critical damping.");
  }

  const dampingRatio = dampingCoefficient / criticalDamping;

  if (dampingRatio >= 1) {
    // System is critically damped or overdamped, no oscillation
    return { dampedFrequency: 0, dampingRatio };
  }

  const naturalFrequency_rad = Math.sqrt(stiffness / mass);
  const dampedFrequency_rad = naturalFrequency_rad * Math.sqrt(1 - Math.pow(dampingRatio, 2));
  const dampedFrequency_hz = dampedFrequency_rad / (2 * Math.PI);

  return { dampedFrequency: dampedFrequency_hz, dampingRatio };
};

interface DarcyWeisbachInputs {
    length: number;     // m
    diameter: number;   // mm
    velocity: number;   // m/s
    density: number;    // kg/m³
    viscosity: number;  // Pa·s
    roughness: number;  // mm
}
export const darcyWeisbach = (inputs: DarcyWeisbachInputs): { reynolds: number; frictionFactor: number; headLoss: number; pressureDrop: number } => {
    const { length, diameter, velocity, density, viscosity, roughness } = inputs;
    const g = 9.81; // m/s²

    if (viscosity <= 0 || diameter <= 0 || density <= 0) {
        throw new Error("Viscosity, diameter, and density must be positive.");
    }
    
    const D_m = diameter / 1000;
    const re = (density * velocity * D_m) / viscosity;

    let f = 0;
    if (re < 2300) { // Laminar flow
        f = 64 / re;
    } else { // Turbulent flow - use Swamee-Jain equation
        const rel_roughness = (roughness / 1000) / D_m;
        const log_term = Math.log10((rel_roughness / 3.7) + (5.74 / Math.pow(re, 0.9)));
        f = 0.25 / Math.pow(log_term, 2);
    }
    
    const headLoss = f * (length / D_m) * (Math.pow(velocity, 2) / (2 * g));
    const pressureDrop_Pa = headLoss * density * g;
    const pressureDrop_kPa = pressureDrop_Pa / 1000;

    return { reynolds: re, frictionFactor: f, headLoss: headLoss, pressureDrop: pressureDrop_kPa };
};

interface DuctSizingInputs {
    airflow: number;        // m³/s
    frictionRate: number;   // Pa/m
    aspectRatio: number;    // dimensionless
}
export const ductSizing = (inputs: DuctSizingInputs): { roundDiameter: number, rectWidth: number, rectHeight: number, velocity: number } => {
    const { airflow, frictionRate, aspectRatio } = inputs;

    if (airflow <= 0 || frictionRate <= 0 || aspectRatio <= 0) {
        throw new Error("Airflow, friction rate, and aspect ratio must be positive.");
    }

    // Using ASHRAE empirical formula for equivalent round duct diameter
    const roundDiameter_m = 0.6204 * Math.pow(airflow, 0.392) / Math.pow(frictionRate, 0.204);
    
    // Calculate rectangular dimensions
    // De = 1.30 * ((W*H)^0.625) / ((W+H)^0.25), and W = AR * H
    const H_m = Math.pow( (Math.pow(roundDiameter_m, 0.25) * Math.pow(aspectRatio + 1, 0.25)) / (1.30 * Math.pow(aspectRatio, 0.625)), 1/0.875 );
    const W_m = aspectRatio * H_m;
    
    // Calculate velocity
    const area = (Math.PI * Math.pow(roundDiameter_m, 2)) / 4;
    const velocity = airflow / area;

    return {
        roundDiameter: roundDiameter_m * 1000, // to mm
        rectWidth: W_m * 1000, // to mm
        rectHeight: H_m * 1000, // to mm
        velocity: velocity
    };
};

interface RefrigerationTonnageInputs {
    coolingCapacity?: number; // kW
    workInput?: number;       // kW
    cop?: number;             // dimensionless
}
export const refrigerationTonnage = (inputs: RefrigerationTonnageInputs): { result: number; tonnage: number } => {
    const numInputs = Object.keys(inputs).length;
    if (numInputs !== 2) {
        throw new Error("Please provide exactly two of the three values.");
    }
    
    let qc = inputs.coolingCapacity;
    let win = inputs.workInput;
    let cop = inputs.cop;
    let result = 0;

    if (qc === undefined) {
        result = win! * cop!;
        qc = result;
    } else if (win === undefined) {
        if (cop === 0) throw new Error("COP cannot be zero for this calculation.");
        result = qc / cop!;
    } else if (cop === undefined) {
        if (win === 0) throw new Error("Work Input cannot be zero for this calculation.");
        result = qc / win!;
    }

    const tonnage = qc / 3.51685; // 1 Ton = 3.51685 kW
    
    return { result, tonnage };
};

interface ChainDriveRatioInputs {
  teeth1: number; // teeth
  teeth2: number; // teeth
  speed1: number; // rpm
}
export const chainDriveRatio = (inputs: ChainDriveRatioInputs): { speedRatio: number; speed2: number } => {
  const { teeth1, teeth2, speed1 } = inputs;
  if (teeth1 === 0) throw new Error("Driver sprocket teeth cannot be zero.");

  const speedRatio = teeth2 / teeth1;
  const speed2 = speed1 / speedRatio;

  return { speedRatio, speed2 };
};

interface PoissonsRatioInputs {
    poisson?: number;       // dimensionless
    axialStrain?: number;   // μm/m
    lateralStrain?: number; // μm/m
}
export const poissonsRatio = (inputs: PoissonsRatioInputs): { result: number } => {
    const numInputs = Object.keys(inputs).length;
    if (numInputs !== 2) {
        throw new Error("Please provide exactly two of the three values.");
    }

    if (inputs.poisson === undefined) {
        if (inputs.axialStrain === 0) throw new Error("Axial strain cannot be zero when calculating Poisson's ratio.");
        return { result: -inputs.lateralStrain! / inputs.axialStrain! };
    }
    if (inputs.axialStrain === undefined) {
        if (inputs.poisson === 0) throw new Error("Poisson's ratio cannot be zero when calculating axial strain.");
        return { result: -inputs.lateralStrain! / inputs.poisson! };
    }
    if (inputs.lateralStrain === undefined) {
        return { result: -inputs.poisson! * inputs.axialStrain! };
    }

    throw new Error("Could not determine which variable to calculate.");
};

interface BeamDeflectionSimplySupportedInputs {
  load: number;     // N
  length: number;   // m
  modulus: number;  // GPa
  inertia: number;  // mm⁴
}
export const beamDeflectionSimplySupported = (inputs: BeamDeflectionSimplySupportedInputs): { deflection: number } => {
  const { load, length, modulus, inertia } = inputs;
  if (modulus <= 0 || inertia <= 0) {
      throw new Error("Modulus and Inertia must be positive.");
  }
  
  // Convert units to be consistent (N, mm)
  const E_MPa = modulus * 1000; // GPa to MPa (N/mm²)
  const L_mm = length * 1000;   // m to mm

  const denominator = 48 * E_MPa * inertia;
  if (denominator === 0) {
      throw new Error("Calculation resulted in division by zero. Check inputs.");
  }

  const deflection_mm = (load * Math.pow(L_mm, 3)) / denominator;

  return { deflection: deflection_mm };
};

interface HydrostaticPressureInputs {
  density: number; // kg/m³
  depth: number;   // m
}
export const hydrostaticPressure = (inputs: HydrostaticPressureInputs): { pressure: number } => {
  const { density, depth } = inputs;
  const g = 9.81; // m/s²
  
  const pressure_Pa = density * g * depth;
  const pressure_kPa = pressure_Pa / 1000;
  
  return { pressure: pressure_kPa };
};

interface CentrifugalForceInputs {
  mass: number;   // kg
  speed: number;  // rpm
  radius: number; // m
}
export const centrifugalForce = (inputs: CentrifugalForceInputs): { force: number } => {
  const { mass, speed, radius } = inputs;
  if (mass < 0 || radius < 0) {
      throw new Error("Mass and radius cannot be negative.");
  }

  // Convert speed from rpm to rad/s
  const omega_rad_s = speed * (2 * Math.PI) / 60;
  
  // Fc = m * ω² * r
  const force_N = mass * Math.pow(omega_rad_s, 2) * radius;
  
  // Convert force from N to kN
  const force_kN = force_N / 1000;
  
  return { force: force_kN };
};

interface MohrsCircleInputs {
    sigmaX: number; // MPa
    sigmaY: number; // MPa
    tauXY: number;  // MPa
}
export const mohrsCircle = (inputs: MohrsCircleInputs): { sigma1: number, sigma2: number, tauMax: number, angle: number } => {
    const { sigmaX, sigmaY, tauXY } = inputs;

    const avgStress = (sigmaX + sigmaY) / 2;
    const diffStress = (sigmaX - sigmaY) / 2;
    
    const radius = Math.sqrt(Math.pow(diffStress, 2) + Math.pow(tauXY, 2));

    const sigma1 = avgStress + radius;
    const sigma2 = avgStress - radius;
    const tauMax = radius;

    // Calculate angle in radians, then convert to degrees
    // atan2(y, x) is used to get the correct quadrant
    const angleRad = 0.5 * Math.atan2(2 * tauXY, sigmaX - sigmaY);

    return { sigma1, sigma2, tauMax, angle: angleRad }; // angle is in radians
};

interface ThickWalledCylinderStressesInputs {
    innerRadius: number;       // mm
    outerRadius: number;       // mm
    internalPressure: number;  // MPa
    externalPressure: number;  // MPa
    radiusOfInterest: number;  // mm
}
export const thickWalledCylinderStresses = (inputs: ThickWalledCylinderStressesInputs): { hoopStress: number, radialStress: number } => {
    const { innerRadius: a, outerRadius: b, internalPressure: Pi, externalPressure: Po, radiusOfInterest: r } = inputs;

    if (a <= 0 || b <= 0 || r <= 0) {
        throw new Error("Radii must be positive values.");
    }
    if (a >= b) {
        throw new Error("Inner radius must be smaller than outer radius.");
    }
    if (r < a || r > b) {
        throw new Error("Radius of interest must be between inner and outer radius.");
    }
    
    const a2 = a * a;
    const b2 = b * b;
    const r2 = r * r;
    const denominator = b2 - a2;

    if (denominator === 0) {
        throw new Error("Inner and outer radius cannot be the same.");
    }

    const A = (Pi * a2 - Po * b2) / denominator;
    const B = (Pi - Po) * a2 * b2 / denominator;
    
    const radialStress = A - (B / r2);
    const hoopStress = A + (B / r2);

    return { hoopStress, radialStress };
};

interface BoltShearStressInputs {
  force: number;       // N
  diameter: number;    // mm
  shearPlanes: number; // dimensionless
}
export const boltShearStress = (inputs: BoltShearStressInputs): { shearStress: number } => {
    const { force, diameter, shearPlanes } = inputs;
    if (diameter <= 0) {
        throw new Error("Diameter must be positive.");
    }
    if (shearPlanes <= 0) {
        throw new Error("Number of shear planes must be positive.");
    }
    
    const area = Math.PI * Math.pow(diameter / 2, 2);
    const totalArea = area * shearPlanes;
    
    const shearStress = force / totalArea; // N/mm² = MPa
    
    return { shearStress };
};

interface ColumnBucklingAISCInputs {
    yieldStrength: number;     // MPa
    modulus: number;           // GPa
    effectiveLength: number;   // m
    radiusOfGyration: number;  // mm
}
export const columnBucklingAISC = (inputs: ColumnBucklingAISCInputs): { slendernessRatio: number, columnConstant: number, allowableStress: number } => {
    const { yieldStrength: Fy, modulus: E_GPa, effectiveLength: KL_m, radiusOfGyration: r_mm } = inputs;
    
    if (Fy <= 0 || E_GPa <= 0 || KL_m <= 0 || r_mm <= 0) {
        throw new Error("All input values must be positive.");
    }

    const E_MPa = E_GPa * 1000;
    const KL_mm = KL_m * 1000;

    const slendernessRatio = KL_mm / r_mm;
    
    const columnConstant = Math.sqrt((2 * Math.pow(Math.PI, 2) * E_MPa) / Fy);
    
    let allowableStress = 0;
    
    if (slendernessRatio <= columnConstant) {
        // Short/intermediate column
        const slendernessRatio_over_Cc = slendernessRatio / columnConstant;
        const FS_numerator = 5/3 + (3 * slendernessRatio_over_Cc / 8) - (Math.pow(slendernessRatio_over_Cc, 3) / 8);
        const FS = FS_numerator; // Denominator is 1 in this simplified form
        
        const numerator = (1 - (Math.pow(slendernessRatio, 2) / (2 * Math.pow(columnConstant, 2)))) * Fy;
        allowableStress = numerator / FS;
    } else {
        // Long column (Euler buckling)
        const numerator = 12 * Math.pow(Math.PI, 2) * E_MPa;
        const denominator = 23 * Math.pow(slendernessRatio, 2);
        allowableStress = numerator / denominator;
    }
    
    return { slendernessRatio, columnConstant, allowableStress };
};

interface WeldStrengthFilletInputs {
  weldSize: number;       // mm
  weldLength: number;     // mm
  allowableStress: number;// MPa (N/mm²)
}
export const weldStrengthFillet = (inputs: WeldStrengthFilletInputs): { throat: number, area: number, maxForce: number } => {
    const { weldSize, weldLength, allowableStress } = inputs;
    if (weldSize <= 0 || weldLength <= 0 || allowableStress <= 0) {
        throw new Error("Weld size, length, and allowable stress must be positive.");
    }
    const throat = 0.707 * weldSize;
    const area = throat * weldLength;
    const maxForce_N = area * allowableStress;
    const maxForce_kN = maxForce_N / 1000;
    return { throat, area, maxForce: maxForce_kN };
};

interface OrificePlateFlowRateInputs {
  orificeDiameter: number; // mm
  pipeDiameter: number;    // mm
  pressureDrop: number;    // kPa
  density: number;         // kg/m³
  dischargeCoeff: number;  // dimensionless
}
export const orificePlateFlowRate = (inputs: OrificePlateFlowRateInputs): { betaRatio: number, flowRate: number } => {
    const { orificeDiameter: d, pipeDiameter: D, pressureDrop: deltaP_kPa, density, dischargeCoeff: Cd } = inputs;
    if (d <= 0 || D <= 0 || density <= 0 || Cd <= 0) {
        throw new Error("Diameters, density, and discharge coefficient must be positive.");
    }
    if (d >= D) {
        throw new Error("Orifice diameter must be smaller than pipe diameter.");
    }
    const betaRatio = d / D;
    const d_m = d / 1000;
    const orificeArea = (Math.PI / 4) * Math.pow(d_m, 2);
    const deltaP_Pa = deltaP_kPa * 1000;

    const denominator = (1 - Math.pow(betaRatio, 4));
    if (denominator === 0) {
      throw new Error("Calculation error: Beta ratio results in division by zero.");
    }

    const termInsideSqrt = (2 * deltaP_Pa) / density;
    if (termInsideSqrt < 0) {
      throw new Error("Pressure drop must be positive for this calculation.");
    }
    
    const flowRate_m3_s = (Cd * orificeArea / Math.sqrt(denominator)) * Math.sqrt(termInsideSqrt);
    const flowRate_m3_h = flowRate_m3_s * 3600;

    return { betaRatio, flowRate: flowRate_m3_h };
};

interface PressFitStressesInputs {
    shaftOuterDia: number; // mm
    hubInnerDia: number;   // mm
    hubOuterDia: number;   // mm
    shaftModulus: number;  // GPa
    hubModulus: number;    // GPa
    shaftPoisson: number;  // dimensionless
    hubPoisson: number;    // dimensionless
}
export const pressFitStresses = (inputs: PressFitStressesInputs): { contactPressure: number, hubTangentialStress: number, shaftTangentialStress: number } => {
    const { shaftOuterDia, hubInnerDia, hubOuterDia, shaftModulus, hubModulus, shaftPoisson, hubPoisson } = inputs;

    const interference = shaftOuterDia - hubInnerDia;
    if (interference <= 0) {
        throw new Error("Shaft OD must be larger than Hub ID for a press fit.");
    }
    if (hubInnerDia <= 0 || hubOuterDia <= hubInnerDia) {
        throw new Error("Invalid hub dimensions.");
    }

    const E_s = shaftModulus * 1000; // to MPa
    const E_h = hubModulus * 1000;   // to MPa
    const d = hubInnerDia; // nominal diameter

    const C_h = (Math.pow(hubOuterDia, 2) + Math.pow(hubInnerDia, 2)) / (Math.pow(hubOuterDia, 2) - Math.pow(hubInnerDia, 2));
    const C_s = 1; // For a solid shaft

    const term_h = (C_h + hubPoisson) / E_h;
    const term_s = (C_s - shaftPoisson) / E_s;

    const contactPressure = interference / (d * (term_h + term_s));
    
    // Max tangential stress in hub (at inner surface)
    const hubTangentialStress = contactPressure * ((Math.pow(hubOuterDia, 2) + Math.pow(hubInnerDia, 2)) / (Math.pow(hubOuterDia, 2) - Math.pow(hubInnerDia, 2)));
    
    // Max tangential stress in shaft (at outer surface, it's compressive)
    const shaftTangentialStress = -contactPressure;
    
    return { contactPressure, hubTangentialStress, shaftTangentialStress };
};

interface HelicalSpringDesignInputs {
    outerDiameter: number; // mm
    wireDiameter: number;  // mm
    shearModulus: number;  // GPa
    axialForce: number;    // N
    activeCoils: number;   // dimensionless
}
export const helicalSpringDesign = (inputs: HelicalSpringDesignInputs): { springIndex: number, wahlFactor: number, shearStress: number, deflection: number } => {
    const { outerDiameter, wireDiameter, shearModulus, axialForce, activeCoils } = inputs;
    if (wireDiameter <= 0 || outerDiameter <= wireDiameter || shearModulus <= 0 || activeCoils <= 0) {
        throw new Error("Invalid spring dimensions or properties.");
    }
    const d = wireDiameter;
    const D = outerDiameter - d; // Mean diameter
    const G = shearModulus * 1000; // to MPa
    const F = axialForce;
    const Na = activeCoils;

    const C = D / d; // Spring Index
    if (C <= 2) {
        throw new Error("Spring Index (C) must be greater than 2 for this formula to be accurate.");
    }
    
    // Wahl Factor
    const K = ((4 * C - 1) / (4 * C - 4)) + (0.615 / C);
    
    // Shear Stress
    const shearStress = K * (8 * F * D) / (Math.PI * Math.pow(d, 3));
    
    // Deflection
    const deflection = (8 * F * Math.pow(D, 3) * Na) / (G * Math.pow(d, 4));
    
    return { springIndex: C, wahlFactor: K, shearStress, deflection };
};

interface HeatExchangerLMTDInputs {
  thIn: number;    // °C
  thOut: number;   // °C
  tcIn: number;    // °C
  tcOut: number;   // °C
  flowType: 'counter' | 'parallel';
}
export const heatExchangerLMTD = (inputs: HeatExchangerLMTDInputs): { deltaT1: number, deltaT2: number, lmtd: number } => {
    const { thIn, thOut, tcIn, tcOut, flowType } = inputs;

    if (thIn <= thOut || tcOut <= tcIn) {
      throw new Error("Invalid temperatures: Hot fluid must cool, cold fluid must warm.");
    }

    let deltaT1 = 0;
    let deltaT2 = 0;

    if (flowType === 'counter') {
        deltaT1 = thIn - tcOut;
        deltaT2 = thOut - tcIn;
    } else { // parallel
        deltaT1 = thIn - tcIn;
        deltaT2 = thOut - tcOut;
    }

    if (deltaT1 <= 0 || deltaT2 <= 0) {
        throw new Error("Temperature cross-over detected. Check inputs for physical validity.");
    }

    let lmtd = 0;
    if (Math.abs(deltaT1 - deltaT2) < 1e-9) { // Handle case where deltaT1 and deltaT2 are equal
        lmtd = deltaT1;
    } else {
        lmtd = (deltaT1 - deltaT2) / Math.log(deltaT1 / deltaT2);
    }

    return { deltaT1, deltaT2, lmtd };
};

interface PressureVesselStressInputs {
    pressure: number;   // MPa
    radius: number;     // mm
    thickness: number;  // mm
}
export const pressureVesselStress = (inputs: PressureVesselStressInputs): { hoopStress: number, axialStress: number } => {
    const { pressure, radius, thickness } = inputs;
    if (thickness <= 0) {
        throw new Error("Thickness must be positive.");
    }
    const hoopStress = (pressure * radius) / thickness;
    const axialStress = (pressure * radius) / (2 * thickness);
    return { hoopStress, axialStress };
};

interface GearBendingStressLewisInputs {
    tangentialLoad: number; // N
    faceWidth: number;      // mm
    module: number;         // mm
    lewisFactor: number;    // dimensionless
}
export const gearBendingStressLewis = (inputs: GearBendingStressLewisInputs): { bendingStress: number } => {
    const { tangentialLoad, faceWidth, module, lewisFactor } = inputs;
    if (faceWidth <= 0 || module <= 0 || lewisFactor <= 0) {
        throw new Error("Face width, module, and Lewis factor must be positive.");
    }
    const bendingStress = tangentialLoad / (faceWidth * module * lewisFactor);
    return { bendingStress };
};

interface VBeltLengthInputs {
    largeDiameter: number; // mm
    smallDiameter: number; // mm
    centerDistance: number; // m
}
export const vBeltLength = (inputs: VBeltLengthInputs): { beltLength: number, wrapAngleSmall: number, wrapAngleLarge: number } => {
    const { largeDiameter: D, smallDiameter: d, centerDistance: C_m } = inputs;
    
    if (d <= 0 || D <= 0 || C_m <= 0) {
        throw new Error("Diameters and Center Distance must be positive.");
    }
    if (D < d) {
        throw new Error("Large Pulley Diameter must be greater than or equal to Small Pulley Diameter.");
    }
    
    const C = C_m * 1000; // convert to mm
    if (C <= (D - d) / 2) {
        throw new Error("Center distance is too small for these pulley sizes.");
    }
    
    const term_for_asin = (D - d) / (2 * C);
    
    const wrapAngleSmall_rad = Math.PI - 2 * Math.asin(term_for_asin);
    const wrapAngleLarge_rad = Math.PI + 2 * Math.asin(term_for_asin);
    
    const term1 = Math.sqrt(4 * C * C - Math.pow(D - d, 2));
    const term2 = 0.5 * (D * wrapAngleLarge_rad + d * wrapAngleSmall_rad);
    
    const beltLength = term1 + term2;
    
    const radToDeg = (rad: number) => rad * 180 / Math.PI;

    return {
        beltLength: beltLength,
        wrapAngleSmall: radToDeg(wrapAngleSmall_rad),
        wrapAngleLarge: radToDeg(wrapAngleLarge_rad),
    };
};

interface SheetMetalBendAllowanceInputs {
    bendAngle: number;    // deg
    thickness: number;    // mm
    radius: number;       // mm
    kFactor: number;      // dimensionless
}
export const sheetMetalBendAllowance = (inputs: SheetMetalBendAllowanceInputs): { bendAllowance: number, bendDeduction: number } => {
    const { bendAngle: A_deg, thickness: T, radius: R, kFactor: K } = inputs;
    
    if (T <= 0 || R < 0 || K <= 0 || K > 1) {
        throw new Error("Thickness and K-Factor must be positive (K<=1). Radius cannot be negative.");
    }
    if (A_deg <= 0 || A_deg > 180) {
        throw new Error("Bend angle must be between 0 and 180 degrees.");
    }

    const A_rad = A_deg * Math.PI / 180;

    // Bend Allowance
    const bendAllowance = A_rad * (R + K * T);
    
    // Outside Setback
    const setback = Math.tan(A_rad / 2) * (R + T);
    
    // Bend Deduction
    const bendDeduction = (2 * setback) - bendAllowance;
    
    return { bendAllowance, bendDeduction };
};

interface AsmeShaftDesignInputs {
    bendingMoment: number;    // N·m
    torque: number;           // N·m
    ultimateStrength: number; // MPa
    yieldStrength: number;    // MPa
    shockFactor: number;      // dimensionless
    fatigueFactor: number;    // dimensionless
}
export const asmeShaftDesign = (inputs: AsmeShaftDesignInputs): { shaftDiameter: number } => {
    const { bendingMoment, torque, ultimateStrength, yieldStrength, shockFactor, fatigueFactor } = inputs;

    if (ultimateStrength <= 0 || yieldStrength <= 0 || shockFactor <= 0 || fatigueFactor <= 0) {
        throw new Error("Material strengths and factors must be positive.");
    }

    const tau_allow_yield = 0.3 * yieldStrength;
    const tau_allow_ultimate = 0.18 * ultimateStrength;
    const tau_allowable = Math.min(tau_allow_yield, tau_allow_ultimate);

    if (tau_allowable === 0) {
        throw new Error("Allowable shear stress is zero, cannot calculate diameter.");
    }

    const M_Nmm = bendingMoment * 1000;
    const T_Nmm = torque * 1000;
    
    const term_inside_sqrt = Math.pow(shockFactor * M_Nmm, 2) + Math.pow(fatigueFactor * T_Nmm, 2);
    
    const diameter_cubed = (16 / (Math.PI * tau_allowable)) * Math.sqrt(term_inside_sqrt);
    
    const diameter = Math.cbrt(diameter_cubed);

    return { shaftDiameter: diameter };
};

interface MaterialRemovalRateInputs {
    cuttingWidth: number; // mm
    cuttingDepth: number; // mm
    feedRate: number;     // mm/min
}
export const materialRemovalRate = (inputs: MaterialRemovalRateInputs): { mrr: number } => {
    const { cuttingWidth, cuttingDepth, feedRate } = inputs;
    if (cuttingWidth < 0 || cuttingDepth < 0 || feedRate < 0) {
        throw new Error("Inputs for MRR cannot be negative.");
    }
    const mrr = cuttingWidth * cuttingDepth * feedRate;
    return { mrr };
};

interface PressTonnagePunchingInputs {
    perimeter: number;     // mm
    thickness: number;     // mm
    shearStrength: number; // MPa (N/mm²)
}
export const pressTonnagePunching = (inputs: PressTonnagePunchingInputs): { punchingForce: number } => {
    const { perimeter, thickness, shearStrength } = inputs;
    if (perimeter <= 0 || thickness <= 0 || shearStrength <= 0) {
        throw new Error("Perimeter, thickness, and shear strength must be positive.");
    }

    // Force (N) = Perimeter (mm) * Thickness (mm) * Shear Strength (N/mm²)
    const force_N = perimeter * thickness * shearStrength;
    
    // Convert force from N to kN for SI output
    const force_kN = force_N / 1000;

    return { punchingForce: force_kN };
};

interface JournalBearingSommerfeldInputs {
    viscosity: number; // Pa·s
    speed: number;     // rpm
    radius: number;    // mm
    length: number;    // mm
    clearance: number; // µm
    load: number;      // N
}
export const journalBearingSommerfeld = (inputs: JournalBearingSommerfeldInputs): { pressure: number, sommerfeld: number } => {
    const { viscosity, speed, radius, length, clearance, load } = inputs;

    if (viscosity <= 0 || speed <= 0 || radius <= 0 || length <= 0 || clearance <= 0 || load <= 0) {
        throw new Error("All input values must be positive.");
    }
    
    // Convert all units to base SI (m, s, Pa, N)
    const r_m = radius / 1000;
    const L_m = length / 1000;
    const c_m = clearance / 1_000_000;
    const N_rps = speed / 60; // convert rpm to rev/s

    // Calculate Projected Area and Bearing Pressure P
    const projectedArea_m2 = L_m * (2 * r_m);
    if (projectedArea_m2 === 0) {
        throw new Error("Bearing dimensions result in zero projected area.");
    }
    const P_Pa = load / projectedArea_m2;
    const P_MPa = P_Pa / 1_000_000;

    // Calculate Sommerfeld Number S = (r/c)² * μ * N / P
    if (P_Pa === 0 || c_m === 0) {
        throw new Error("Bearing pressure or clearance is zero, cannot calculate Sommerfeld number.");
    }
    const sommerfeld = Math.pow(r_m / c_m, 2) * (viscosity * N_rps) / P_Pa;
    
    return { pressure: P_MPa, sommerfeld };
};