import { UnitInfo } from "../types";

const unit = (si: string, imperial: string, type: UnitInfo['type']): UnitInfo => ({ si, imperial, type });

export const UNITS = {
    // Length
    length_mm: unit('mm', 'in', 'length_mm'),
    length_m: unit('m', 'ft', 'length_m'),
    length_um: unit('μm', 'μin', 'length_um'),
    // Area
    area_mm2: unit('mm²', 'in²', 'area_mm2'),
    area_m2: unit('m²', 'ft²', 'area_m2'),
    // Moment of Inertia
    moment_of_inertia_mm4: unit('mm⁴', 'in⁴', 'moment_of_inertia_mm4'),
    // Force
    force_N: unit('N', 'lbf', 'force_N'),
    force_kN: unit('kN', 'kip', 'force_kN'),
    force_ton_us: unit('kN', 'ton-force (US)', 'force_ton_us'),
    // Torque / Moment
    torque_Nm: unit('N·m', 'ft·lbf', 'torque_Nm'),
    // Pressure / Stress
    pressure_MPa: unit('MPa', 'psi', 'pressure_MPa'),
    pressure_GPa: unit('GPa', 'ksi', 'pressure_GPa'),
    pressure_kPa: unit('kPa', 'psi', 'pressure_kPa'),
    pressure_gradient_Pam: unit('Pa/m', 'inWC/100ft', 'pressure_gradient_Pam'),
    // Temperature
    temperature_delta_C: unit('°C', '°F', 'temperature_delta_C'),
    temp_C: unit('°C', '°F', 'temp_C'),
    // Angle
    angle_rad: unit('rad', 'deg', 'angle_rad'),
    angle_deg: unit('deg', 'deg', 'angle_deg'),
    // Strain
    strain: unit('μm/m', 'μin/in', 'strain'),
    strain_rad: unit('μrad', 'μrad', 'strain_rad'),
    // Mass
    mass_kg: unit('kg', 'lb', 'mass_kg'),
    // Stiffness
    stiffness_Nm: unit('N/m', 'lbf/ft', 'stiffness_Nm'),
    stiffness_Nmm: unit('N/mm', 'lbf/in', 'stiffness_Nmm'),
    // Frequency
    frequency_Hz: unit('Hz', 'Hz', 'frequency_Hz'),
    // Velocity
    velocity_ms: unit('m/s', 'ft/s', 'velocity_ms'),
    feed_rate_mm_min: unit('mm/min', 'in/min', 'feed_rate_mm_min'),
    // Density
    density_kgm3: unit('kg/m³', 'lb/ft³', 'density_kgm3'),
    // Viscosity
    viscosity_Pas: unit('Pa·s', 'lbf·s/ft²', 'viscosity_Pas'),
    // Flow Rate
    flow_rate_m3h: unit('m³/h', 'gpm (US)', 'flow_rate_m3h'),
    flow_rate_m3s: unit('m³/s', 'cfs', 'flow_rate_m3s'),
    flow_rate_Ls: unit('L/s', 'gpm (US)', 'flow_rate_Ls'),
    mrr_mm3_min: unit('mm³/min', 'in³/min', 'mrr_mm3_min'),
    // Power
    power_kW: unit('kW', 'hp', 'power_kW'),
    refrigeration_ton: unit('ton', 'ton', 'refrigeration_ton'),
    // Thermal
    thermal_conductivity_Wmk: unit('W/(m·K)', 'BTU/(h·ft·°F)', 'thermal_conductivity_Wmk'),
    heat_rate_W: unit('W', 'BTU/h', 'heat_rate_W'),
    convection_coefficient_Wm2k: unit('W/(m²·K)', 'BTU/(h·ft²·°F)', 'convection_coefficient_Wm2k'),
    // Angular Speed
    speed_rpm: unit('rpm', 'rpm', 'speed_rpm'),
    // Dynamics
    damping_coefficient_Nsm: unit('N·s/m', 'lbf·s/ft', 'damping_coefficient_Nsm'),
    // Fluid Dynamics
    pipe_roughness_mm: unit('mm', 'in', 'pipe_roughness_mm'),
    friction_factor: unit('f', 'f', 'friction_factor'),
    // Special / Dimensionless
    revolutions_M: unit('10⁶ revs', '10⁶ revs', 'dimensionless'),
    hours: unit('hours', 'hours', 'dimensionless'),
    dimensionless: unit('dimensionless', 'dimensionless', 'dimensionless'),
    unitless: unit('', '', 'unitless'),
    thermalExpansionCoeff: unit('x10⁻⁶ /°C', 'x10⁻⁶ /°F', 'dimensionless'), // Special case, value is adjusted
    teeth: unit('teeth', 'teeth', 'teeth'),
    nut_factor: unit('K', 'K', 'nut_factor'),
    efficiency: unit('%', '%', 'efficiency'),
    moles: unit('mol', 'mol', 'moles'),
    vol_m3: unit('m³', 'ft³', 'vol_m3'),
} as const;