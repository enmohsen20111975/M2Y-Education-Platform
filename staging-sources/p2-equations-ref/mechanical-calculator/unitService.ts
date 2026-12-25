import { UnitInfo, UnitSystem } from "../types";

// Conversion factors: multiply by the factor to go from Imperial to SI
const CONVERSIONS: Record<UnitInfo['type'], { toSI: number } | { toSI: (val: number) => number }> = {
    // Length
    length_mm: { toSI: 25.4 }, // in to mm
    length_m: { toSI: 0.3048 }, // ft to m
    length_um: { toSI: 0.0254 }, // µin to µm
    // Area
    area_mm2: { toSI: 25.4 * 25.4 }, // in² to mm²
    area_m2: { toSI: 0.3048 * 0.3048 }, // ft² to m²
    // Moment of Inertia
    moment_of_inertia_mm4: { toSI: Math.pow(25.4, 4) }, // in⁴ to mm⁴
    // Force
    force_N: { toSI: 4.44822 }, // lbf to N
    force_kN: { toSI: 4.44822 }, // kip (1000 lbf) to kN, note: should be 4.44822
    force_ton_us: { toSI: 8.89644 }, // ton-force (US) to kN
    // Torque
    torque_Nm: { toSI: 1.35582 }, // ft·lbf to N·m
    // Pressure
    pressure_MPa: { toSI: 0.00689476 }, // psi to MPa
    pressure_GPa: { toSI: 6.89476 }, // ksi (1000 psi) to GPa, note: should be 6.89476
    pressure_kPa: { toSI: 6.89476 }, // psi to kPa
    pressure_gradient_Pam: { toSI: 8.172 }, // inWC/100ft to Pa/m
    // Temperature
    temperature_delta_C: { toSI: 5 / 9 }, // Δ°F to Δ°C
    temp_C: { toSI: (f: number) => (f - 32) * 5 / 9 }, // °F to °C
    // Angle
    angle_rad: { toSI: Math.PI / 180 }, // deg to rad
    angle_deg: { toSI: 1 },
    // Mass
    mass_kg: { toSI: 0.453592 }, // lb to kg
    // Stiffness
    stiffness_Nm: { toSI: 14.5939 }, // lbf/ft to N/m
    stiffness_Nmm: { toSI: 0.175127 }, // lbf/in to N/mm
    // Velocity
    velocity_ms: { toSI: 0.3048 }, // ft/s to m/s
    feed_rate_mm_min: { toSI: 25.4 }, // in/min to mm/min
    // Density
    density_kgm3: { toSI: 16.0185 }, // lb/ft³ to kg/m³
    // Viscosity
    viscosity_Pas: { toSI: 47.8803 }, // lbf·s/ft² to Pa·s
    // Flow Rate
    flow_rate_m3h: { toSI: 0.227125 }, // gpm (US) to m³/h
    flow_rate_m3s: { toSI: 0.0283168 }, // cfs (ft³/s) to m³/s
    flow_rate_Ls: { toSI: 0.0630902 }, // gpm (US) to L/s
    mrr_mm3_min: { toSI: 16387.064 }, // in³/min to mm³/min
    // Power
    power_kW: { toSI: 0.7457 }, // hp to kW
    refrigeration_ton: { toSI: 1 }, // Display only unit
    // Thermal
    thermal_conductivity_Wmk: { toSI: 1.73073 }, // BTU/(h·ft·°F) to W/(m·K)
    heat_rate_W: { toSI: 0.293071 }, // BTU/h to W
    convection_coefficient_Wm2k: { toSI: 5.67826 }, // BTU/(h·ft²·°F) to W/(m²·K)
    // Dynamics
    damping_coefficient_Nsm: { toSI: 14.5939 }, // lbf·s/ft to N·s/m
    // Volume
    vol_m3: { toSI: 0.0283168 }, // ft³ to m³
    // Fluid Dynamics
    pipe_roughness_mm: { toSI: 25.4 }, // in to mm
    friction_factor: { toSI: 1 },
    // Dimensionless or same unit
    dimensionless: { toSI: 1 },
    strain: { toSI: 1 },
    strain_rad: { toSI: 1 },
    frequency_Hz: { toSI: 1 },
    speed_rpm: { toSI: 1 },
    teeth: { toSI: 1 },
    nut_factor: { toSI: 1 },
    efficiency: { toSI: 1 },
    moles: { toSI: 1 },
    unitless: { toSI: 1 },
};

export function convertToSI(value: number, unitInfo: UnitInfo, fromSystem: UnitSystem): number {
    if (fromSystem === 'SI' || !unitInfo.type) return value;
    
    // Correction for force_kN and pressure_GPa
    if (unitInfo.type === 'force_kN') return value * 4.44822; // kip to kN
    if (unitInfo.type === 'pressure_GPa') return value * 0.00689476; // ksi to GPa

    const conversion = CONVERSIONS[unitInfo.type];
    if (!conversion) return value;

    if (typeof conversion.toSI === 'function') {
        return conversion.toSI(value);
    }
    return value * conversion.toSI;
}

export function convertFromSI(value: number, unitInfo: UnitInfo, toSystem: UnitSystem): number {
    if (toSystem === 'SI' || !unitInfo.type) return value;

    // Correction for force_kN and pressure_GPa
    if (unitInfo.type === 'force_kN') return value / 4.44822; // kN to kip
    if (unitInfo.type === 'pressure_GPa') return value / 0.00689476; // GPa to ksi


    const conversion = CONVERSIONS[unitInfo.type];
    if (!conversion) return value;

    if (typeof conversion.toSI === 'function') {
        // Inverse function for temp
        if(unitInfo.type === 'temp_C') {
            return (value * 9/5) + 32;
        }
        return value; // Should not happen for non-temp functions
    }
    if(conversion.toSI === 0) return Infinity;
    
    // Inverse function for angles
    if(unitInfo.type === 'angle_rad') {
        return value * (180 / Math.PI);
    }

    return value / conversion.toSI;
}