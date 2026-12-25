import type { Chapter } from '../types';
import { InputType } from '../types';
import { CubeTransparentIcon } from '../components/Icons';
import { comingSoonCalculator } from './helpers';
import { insulationClassesTable, nemaMotorStarterSizesTable, standardMotorPowerRatingsTable, iecUtilizationCategoriesTable, standardMotorVoltagesTable } from './tables';
import { PowerFactorCorrectionVisual, MotorStartingCurrentVisual } from '../components/Visuals';


export const motorsChapter: Chapter = {
    name: 'chapters.motors.name',
    icon: CubeTransparentIcon,
    subcategories: [
        {
            name: 'chapters.motors.subcategories.fundamental',
            items: [
                {
                    id: 'motorFCL',
                    title: 'chapters.motors.items.motorFCL.title',
                    description: 'chapters.motors.items.motorFCL.description',
                    inputs: [
                      { name: 'phase', label: 'chapters.motors.items.motorFCL.inputs.phase', type: InputType.Select, options: ['common.phases.single', 'common.phases.three'], defaultValue: 1 },
                      { name: 'power', label: 'chapters.motors.items.motorFCL.inputs.power', type: InputType.Number, unit: 'kW', defaultValue: 1.5 },
                      { name: 'voltage', label: 'chapters.motors.items.motorFCL.inputs.voltage', type: InputType.Number, unit: 'V', defaultValue: 400 },
                      { name: 'efficiency', label: 'chapters.motors.items.motorFCL.inputs.efficiency', type: InputType.Number, unit: '%', defaultValue: 85 },
                      { name: 'powerFactor', label: 'chapters.motors.items.motorFCL.inputs.powerFactor', type: InputType.Number, defaultValue: 0.8 },
                    ],
                    outputs: [
                      { name: 'fullLoadCurrent', label: 'chapters.motors.items.motorFCL.outputs.fullLoadCurrent', unit: 'A' },
                    ],
                    calculationFn: (inputs) => {
                      const { phase, power, voltage, efficiency, powerFactor } = inputs;
                      if (Number(voltage) <= 0 || Number(efficiency) <= 0 || Number(powerFactor) <= 0) return { fullLoadCurrent: "N/A" };
                      
                      const powerW = Number(power) * 1000;
                      const eff = Number(efficiency) / 100;
                      
                      let fullLoadCurrent;
                      if (phase === 0) { // Single-phase
                        fullLoadCurrent = powerW / (Number(voltage) * eff * Number(powerFactor));
                      } else { // Three-phase
                        fullLoadCurrent = powerW / (Number(voltage) * eff * Number(powerFactor) * Math.sqrt(3));
                      }
            
                      return {
                        fullLoadCurrent: fullLoadCurrent.toFixed(2),
                      };
                    },
                    notes: "chapters.motors.items.motorFCL.notes",
                },
                {
                    id: 'motorSlip',
                    title: 'chapters.motors.items.motorSlip.title',
                    description: 'chapters.motors.items.motorSlip.description',
                    inputs: [
                      { name: 'frequency', label: 'chapters.motors.items.motorSlip.inputs.frequency', type: InputType.Select, options: ['common.frequencies.50hz', 'common.frequencies.60hz'], defaultValue: 0 },
                      { name: 'poles', label: 'chapters.motors.items.motorSlip.inputs.poles', type: InputType.Select, options: ['2', '4', '6', '8', '10', '12'], defaultValue: 1 },
                      { name: 'rotorSpeed', label: 'chapters.motors.items.motorSlip.inputs.rotorSpeed', type: InputType.Number, unit: 'RPM', defaultValue: 1450 },
                    ],
                    outputs: [
                      { name: 'synchronousSpeed', label: 'chapters.motors.items.motorSlip.outputs.synchronousSpeed', unit: 'RPM' },
                      { name: 'slipSpeed', label: 'chapters.motors.items.motorSlip.outputs.slipSpeed', unit: 'RPM' },
                      { name: 'slipPercent', label: 'chapters.motors.items.motorSlip.outputs.slipPercent', unit: '%' },
                    ],
                    calculationFn: (inputs) => {
                      const freqMap = [50, 60];
                      const polesMap = [2, 4, 6, 8, 10, 12];
            
                      const frequency = freqMap[Number(inputs.frequency)];
                      const poles = polesMap[Number(inputs.poles)];
                      const rotorSpeed = Number(inputs.rotorSpeed);
            
                      if (poles <= 0) return { synchronousSpeed: "N/A", slipSpeed: "N/A", slipPercent: "N/A" };
                      
                      const synchronousSpeed = (120 * frequency) / poles;
                      const slipSpeed = synchronousSpeed - rotorSpeed;
                      const slipPercent = (slipSpeed / synchronousSpeed) * 100;
            
                      return {
                        synchronousSpeed: synchronousSpeed.toFixed(0),
                        slipSpeed: slipSpeed.toFixed(0),
                        slipPercent: slipPercent.toFixed(2),
                      };
                    },
                    notes: "chapters.motors.items.motorSlip.notes",
                },
                {
                    id: 'motorEfficiency',
                    title: 'chapters.motors.items.motorEfficiency.title',
                    description: 'chapters.motors.items.motorEfficiency.description',
                    inputs: [
                      { name: 'inputPower', label: 'chapters.motors.items.motorEfficiency.inputs.inputPower', type: InputType.Number, unit: 'kW', defaultValue: 1.8 },
                      { name: 'outputPower', label: 'chapters.motors.items.motorEfficiency.inputs.outputPower', type: InputType.Number, unit: 'kW', defaultValue: 1.5 },
                    ],
                    outputs: [
                      { name: 'efficiency', label: 'chapters.motors.items.motorEfficiency.outputs.efficiency', unit: '%' },
                      { name: 'powerLoss', label: 'chapters.motors.items.motorEfficiency.outputs.powerLoss', unit: 'W' },
                    ],
                    calculationFn: (inputs) => {
                      const { inputPower, outputPower } = inputs;
                      if (Number(inputPower) <= 0 || Number(outputPower) < 0 || Number(inputPower) < Number(outputPower)) {
                        return { efficiency: 'N/A', powerLoss: 'N/A' };
                      }
                      
                      const efficiency = (Number(outputPower) / Number(inputPower)) * 100;
                      const powerLoss = (Number(inputPower) - Number(outputPower)) * 1000;
            
                      return {
                        efficiency: efficiency.toFixed(2),
                        powerLoss: powerLoss.toFixed(2),
                      };
                    },
                    notes: "chapters.motors.items.motorEfficiency.notes",
                },
                {
                    id: 'motorTorque',
                    title: 'chapters.motors.items.motorTorque.title',
                    description: 'chapters.motors.items.motorTorque.description',
                    inputs: [
                        { name: 'power', label: 'chapters.motors.items.motorTorque.inputs.power', type: InputType.Number, unit: 'kW', defaultValue: 1.5 },
                        { name: 'speed', label: 'chapters.motors.items.motorTorque.inputs.speed', type: InputType.Number, unit: 'RPM', defaultValue: 1450 },
                    ],
                    outputs: [
                        { name: 'torque', label: 'chapters.motors.items.motorTorque.outputs.torque', unit: 'N·m' },
                    ],
                    calculationFn: (inputs) => {
                        const P = Number(inputs.power) * 1000; // Power in Watts
                        const S = Number(inputs.speed); // Speed in RPM

                        if (S <= 0 || P < 0) {
                            return { torque: "N/A" };
                        }
                        
                        const torque = (P * 60) / (2 * Math.PI * S);
            
                        return {
                            torque: torque.toFixed(2),
                        };
                    },
                    notes: "chapters.motors.items.motorTorque.notes",
                },
            ]
        },
        {
            name: 'chapters.motors.subcategories.advanced',
            items: [
                 {
                    id: 'powerFactorCorrection',
                    title: 'chapters.motors.items.powerFactorCorrection.title',
                    description: 'chapters.motors.items.powerFactorCorrection.description',
                    inputs: [
                        { name: 'power', label: 'chapters.motors.items.powerFactorCorrection.inputs.power', type: InputType.Number, unit: 'kW', defaultValue: 100 },
                        { name: 'initialPF', label: 'chapters.motors.items.powerFactorCorrection.inputs.initialPF', type: InputType.Number, defaultValue: 0.75 },
                        { name: 'targetPF', label: 'chapters.motors.items.powerFactorCorrection.inputs.targetPF', type: InputType.Number, defaultValue: 0.95 },
                    ],
                    outputs: [
                        { name: 'requiredKVAR', label: 'chapters.motors.items.powerFactorCorrection.outputs.requiredKVAR', unit: 'kVAR' },
                        { name: 'initialKVA', label: 'chapters.motors.items.powerFactorCorrection.outputs.initialKVA', unit: 'kVA' },
                        { name: 'finalKVA', label: 'chapters.motors.items.powerFactorCorrection.outputs.finalKVA', unit: 'kVA' },
                    ],
                    calculationFn: (inputs) => {
                        const P = Number(inputs.power);
                        const initialPF = Number(inputs.initialPF);
                        const targetPF = Number(inputs.targetPF);

                        if (P <= 0 || initialPF <= 0 || initialPF > 1 || targetPF <= 0 || targetPF > 1 || initialPF >= targetPF) {
                            return { requiredKVAR: 'N/A', initialKVA: 'N/A', finalKVA: 'N/A' };
                        }
                        
                        const initialAngle = Math.acos(initialPF);
                        const targetAngle = Math.acos(targetPF);
                        
                        const initialKVAR = P * Math.tan(initialAngle);
                        const finalKVAR = P * Math.tan(targetAngle);
                        const requiredKVAR = initialKVAR - finalKVAR;
                        
                        const initialKVA = P / initialPF;
                        const finalKVA = P / targetPF;

                        return {
                            requiredKVAR: requiredKVAR.toFixed(2),
                            initialKVA: initialKVA.toFixed(2),
                            finalKVA: finalKVA.toFixed(2),
                        };
                    },
                    notes: 'chapters.motors.items.powerFactorCorrection.notes',
                    visual: PowerFactorCorrectionVisual,
                },
                {
                    id: 'motorStartingCurrent',
                    title: 'chapters.motors.items.motorStartingCurrent.title',
                    description: 'chapters.motors.items.motorStartingCurrent.description',
                    inputs: [
                        { name: 'flc', label: 'chapters.motors.items.motorStartingCurrent.inputs.flc', type: InputType.Number, unit: 'A', defaultValue: 25 },
                        { name: 'lrcMultiplier', label: 'chapters.motors.items.motorStartingCurrent.inputs.lrcMultiplier', type: InputType.Number, defaultValue: 6 },
                        { name: 'startingMethod', label: 'chapters.motors.items.motorStartingCurrent.inputs.startingMethod', type: InputType.Select, options: ['chapters.motors.items.motorStartingCurrent.inputs.options.dol', 'chapters.motors.items.motorStartingCurrent.inputs.options.starDelta'], defaultValue: 0 },
                    ],
                    outputs: [
                        { name: 'lrc', label: 'chapters.motors.items.motorStartingCurrent.outputs.lrc', unit: 'A' },
                        { name: 'startingCurrent', label: 'chapters.motors.items.motorStartingCurrent.outputs.startingCurrent', unit: 'A' },
                    ],
                    calculationFn: (inputs) => {
                        const flc = Number(inputs.flc);
                        const lrcMultiplier = Number(inputs.lrcMultiplier);
                        const isDOL = Number(inputs.startingMethod) === 0;

                        if (flc <= 0 || lrcMultiplier <= 0) {
                           return { lrc: 'N/A', startingCurrent: 'N/A' };
                        }

                        const lrc = flc * lrcMultiplier;
                        const startingCurrent = isDOL ? lrc : lrc / 3;

                        return {
                            lrc: lrc.toFixed(2),
                            startingCurrent: startingCurrent.toFixed(2),
                        };
                    },
                    notes: 'chapters.motors.items.motorStartingCurrent.notes',
                    visual: MotorStartingCurrentVisual
                },
                {
                    id: 'motor3phaseTo1phase',
                    title: 'chapters.motors.items.motor3phaseTo1phase.title',
                    description: 'chapters.motors.items.motor3phaseTo1phase.description',
                    inputs: [
                      { name: 'power', label: 'chapters.motors.items.motor3phaseTo1phase.inputs.power', type: InputType.Number, unit: 'kW', defaultValue: 1.5 },
                      { name: 'voltage', label: 'chapters.motors.items.motor3phaseTo1phase.inputs.voltage', type: InputType.Number, unit: 'V', defaultValue: 230 },
                      { name: 'frequency', label: 'chapters.motors.items.motor3phaseTo1phase.inputs.frequency', type: InputType.Select, options: ['common.frequencies.50hz', 'common.frequencies.60hz'], defaultValue: 0 },
                    ],
                    outputs: [
                      { name: 'runCapacitor', label: 'chapters.motors.items.motor3phaseTo1phase.outputs.runCapacitor', unit: 'µF' },
                      { name: 'startingCapacitor', label: 'chapters.motors.items.motor3phaseTo1phase.outputs.startingCapacitor', unit: 'µF' },
                      { name: 'deratedPower', label: 'chapters.motors.items.motor3phaseTo1phase.outputs.deratedPower', unit: 'kW' },
                    ],
                    calculationFn: (inputs) => {
                      const { power, voltage, frequency } = inputs;
                      if (Number(power) <= 0 || Number(voltage) <= 0) {
                        return { runCapacitor: 'N/A', deratedPower: 'N/A', startingCapacitor: 'N/A' };
                      }
                      
                      const freq = frequency === 0 ? 50 : 60;
                      const powerHp = Number(power) / 0.746;
                      
                      // Empirical formula: C (uF) = 50 * P(HP) * (220/V)^2 * (50/f)
                      const runCapacitor = 50 * powerHp * Math.pow(220 / Number(voltage), 2) * (50 / freq);
                      
                      // Rule of thumb: starting capacitor is 2-3x the run capacitor
                      const startingCapacitor = runCapacitor * 2.5;
            
                      // Motor output is derated to about 75%
                      const deratedPower = Number(power) * 0.75;
                      
                      return {
                        runCapacitor: runCapacitor.toFixed(1),
                        startingCapacitor: startingCapacitor.toFixed(1),
                        deratedPower: deratedPower.toFixed(2),
                      };
                    },
                    notes: "chapters.motors.items.motor3phaseTo1phase.notes",
                },
                {
                    id: 'singlePhaseMotorCapacitors',
                    title: 'chapters.motors.items.singlePhaseMotorCapacitors.title',
                    description: 'chapters.motors.items.singlePhaseMotorCapacitors.description',
                    inputs: [
                      { name: 'power', label: 'chapters.motors.items.singlePhaseMotorCapacitors.inputs.power', type: InputType.Number, unit: 'kW', defaultValue: 0.75 },
                      { name: 'voltage', label: 'chapters.motors.items.singlePhaseMotorCapacitors.inputs.voltage', type: InputType.Number, unit: 'V', defaultValue: 230 },
                      { name: 'frequency', label: 'chapters.motors.items.singlePhaseMotorCapacitors.inputs.frequency', type: InputType.Select, options: ['common.frequencies.50hz', 'common.frequencies.60hz'], defaultValue: 0 },
                    ],
                    outputs: [
                      { name: 'runCapacitor', label: 'chapters.motors.items.singlePhaseMotorCapacitors.outputs.runCapacitor', unit: 'µF' },
                      { name: 'startCapacitor', label: 'chapters.motors.items.singlePhaseMotorCapacitors.outputs.startCapacitor', unit: 'µF' },
                    ],
                    calculationFn: (inputs) => {
                      const { power, voltage, frequency } = inputs;
                      if (Number(power) <= 0 || Number(voltage) <= 0) {
                        return { runCapacitor: 'N/A', startCapacitor: 'N/A' };
                      }
                      
                      // Rule of thumb for run capacitor: ~40-50 µF per kW @ 230V/50Hz. We'll use 45.
                      const baseRunCapacitorPerKw = 45;
                      const runCapacitor = baseRunCapacitorPerKw * Number(power) * (230 / Number(voltage)) * (50 / (frequency === 0 ? 50 : 60));
                      
                      // Rule of thumb for start capacitor: 2-3 times run capacitor. We'll use 2.5.
                      const startCapacitor = runCapacitor * 2.5;
            
                      return {
                        runCapacitor: runCapacitor.toFixed(1),
                        startCapacitor: startCapacitor.toFixed(1),
                      };
                    },
                    notes: "chapters.motors.items.singlePhaseMotorCapacitors.notes",
                },
                {
                    id: 'motorSpeed',
                    title: 'chapters.motors.items.motorSpeed.title',
                    description: 'chapters.motors.items.motorSpeed.description',
                    inputs: [
                        { name: 'frequency', label: 'chapters.motors.items.motorSpeed.inputs.frequency', type: InputType.Select, options: ['common.frequencies.50hz', 'common.frequencies.60hz'], defaultValue: 0 },
                        { name: 'poles', label: 'chapters.motors.items.motorSpeed.inputs.poles', type: InputType.Select, options: ['2', '4', '6', '8', '10', '12'], defaultValue: 1 },
                    ],
                    outputs: [
                        { name: 'synchronousSpeed', label: 'chapters.motors.items.motorSpeed.outputs.synchronousSpeed', unit: 'RPM' },
                    ],
                    calculationFn: (inputs) => {
                        const freqMap = [50, 60];
                        const polesMap = [2, 4, 6, 8, 10, 12];
                        const frequency = freqMap[Number(inputs.frequency)];
                        const poles = polesMap[Number(inputs.poles)];
                        
                        if (poles <= 0) return { synchronousSpeed: "N/A" };
                        
                        const synchronousSpeed = (120 * frequency) / poles;
            
                        return {
                            synchronousSpeed: synchronousSpeed.toFixed(0),
                        };
                    },
                    notes: "chapters.motors.items.motorSpeed.notes",
                },
            ]
        },
        {
            name: 'chapters.motors.subcategories.industrial',
            items: [
                insulationClassesTable,
                nemaMotorStarterSizesTable,
                standardMotorPowerRatingsTable,
                iecUtilizationCategoriesTable,
                standardMotorVoltagesTable,
            ]
        }
    ],
};