/**
 * Hydraulic Component Definitions
 * Defines all hydraulic component types with terminals, sizes, and properties
 */

export const COMPONENT_CATEGORIES = {
    'Power Generation': {
        main: 'Hydraulic Power & Control',
        symbol: '💧',
        components: {
            PUMP: {},
            MOTOR: {},
            ACCUMULATOR: {}
        }
    },
    'Control & Regulation': {
        main: 'Hydraulic Power & Control',
        symbol: '🔧',
        components: {
            PRESSURE_RELIEF: {},
            PRESSURE_REDUCING: {},
            FLOW_CONTROL: {}
        }
    },
    'Actuation': {
        main: 'Hydraulic Power & Control',
        symbol: '⚙️',
        components: {
            CYLINDER: {},
            MOTOR_LINEAR: {}
        }
    },
    'Energy Storage': {
        main: 'Hydraulic Power & Control',
        symbol: '🛢️',
        components: {
            RESERVOIR: {},
            ACCUMULATOR_PISTON: {}
        }
    },
    'Filtration': {
        main: 'Hydraulic Power & Control',
        symbol: '🧪',
        components: {
            FILTER: {},
            COOLER: {},
            HEATER: {}
        }
    },
    'Instrumentation': {
        main: 'Hydraulic Power & Control',
        symbol: '📈',
        components: {
            PRESSURE_GAUGE: {},
            FLOW_METER: {}
        }
    }
};

export const COMPONENT_DEFINITIONS = {
    // ==================== HYDRAULIC PUMPS ====================
    PUMP: {
        label: 'Hydraulic Pump',
        category: 'Power Generation',
        w: 100,
        h: 80,
        terminals: [
            { x: 0, y: 40, type: 'Inlet', color: '#1a472a' },      // Dark Green - Tank/Inlet
            { x: 100, y: 40, type: 'Outlet', color: '#d41616' }    // Red - Pressure
        ],
        properties: {
            type: { type: 'select', label: 'Pump Type', default: 'Gear', options: ['Gear', 'Vane', 'Piston', 'Screw'], unit: '' },
            displacement: { type: 'text', label: 'Displacement', default: '10', unit: 'cc/rev' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '210', unit: 'bar' },
            maxFlow: { type: 'text', label: 'Max Flow', default: '60', unit: 'l/min' },
            speed: { type: 'text', label: 'Speed', default: '1450', unit: 'rpm' },
            volumetricEff: { type: 'text', label: 'Volumetric Efficiency', default: '95', unit: '%' },
            mechanicalEff: { type: 'text', label: 'Mechanical Efficiency', default: '92', unit: '%' }
        },
        defaultValue: '10 cc/rev',
        description: 'Hydraulic pump - converts mechanical to fluid power'
    },

    MOTOR: {
        label: 'Hydraulic Motor',
        category: 'Power Generation',
        w: 100,
        h: 80,
        terminals: [
            { x: 0, y: 30, type: 'Pressure', color: '#d41616' },   // Red - Pressure In
            { x: 0, y: 50, type: 'Tank', color: '#1a472a' }        // Green - Return
        ],
        properties: {
            type: { type: 'select', label: 'Motor Type', default: 'Gear', options: ['Gear', 'Vane', 'Piston', 'Bent-axis'], unit: '' },
            displacement: { type: 'text', label: 'Displacement', default: '10', unit: 'cc/rev' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '210', unit: 'bar' },
            maxSpeed: { type: 'text', label: 'Max Speed', default: '1450', unit: 'rpm' },
            maxTorque: { type: 'text', label: 'Max Torque', default: '150', unit: 'N·m' },
            volumetricEff: { type: 'text', label: 'Volumetric Efficiency', default: '94', unit: '%' },
            mechanicalEff: { type: 'text', label: 'Mechanical Efficiency', default: '91', unit: '%' }
        },
        defaultValue: '10 cc/rev',
        description: 'Hydraulic motor - converts fluid power to mechanical output'
    },

    // Linear hydraulic motor (rack-and-pinion or linear actuator symbol)
    MOTOR_LINEAR: {
        label: 'Linear Hydraulic Motor',
        category: 'Actuation',
        w: 120,
        h: 60,
        terminals: [
            { x: 0, y: 20, type: 'Pressure', color: '#d41616' },
            { x: 0, y: 40, type: 'Return', color: '#1a472a' }
        ],
        properties: {
            type: { type: 'select', label: 'Type', default: 'Rack-Pinion', options: ['Rack-Pinion', 'Linear Actuator'] },
            maxForce: { type: 'text', label: 'Max Force', default: '20000', unit: 'N' },
            maxSpeed: { type: 'text', label: 'Max Speed', default: '0.5', unit: 'm/s' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '210', unit: 'bar' }
        },
        defaultValue: 'Linear Motor',
        description: 'Converts fluid power to linear motion'
    },

    // ==================== HYDRAULIC CYLINDERS ====================
    CYLINDER: {
        label: 'Double-Acting Cylinder',
        category: 'Actuation',
        w: 120,
        h: 60,
        terminals: [
            { x: 0, y: 20, type: 'Rod-End', color: '#1a472a' },      // Green - Return
            { x: 0, y: 40, type: 'Cap-End', color: '#d41616' },       // Red - Pressure
            { x: 120, y: 40, type: 'Vent', color: '#666666' }         // Gray - Vent
        ],
        properties: {
            bore: { type: 'text', label: 'Bore Diameter', default: '32', unit: 'mm' },
            rodDiameter: { type: 'text', label: 'Rod Diameter', default: '20', unit: 'mm' },
            stroke: { type: 'text', label: 'Stroke Length', default: '250', unit: 'mm' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '210', unit: 'bar' },
            force: { type: 'text', label: 'Force @ 210 bar', default: '16850', unit: 'N' },
            speed: { type: 'text', label: 'Max Speed', default: '0.5', unit: 'm/s' },
            mountType: { type: 'select', label: 'Mount Type', default: 'Clevis', options: ['Clevis', 'Rod-eye', 'Flange', 'Trunnion'] }
        },
        defaultValue: '32mm x 250mm',
        description: 'Double-acting hydraulic cylinder for bidirectional actuation'
    },

    SINGLE_ACTING_CYLINDER: {
        label: 'Single-Acting Cylinder',
        category: 'Actuation',
        w: 100,
        h: 60,
        terminals: [
            { x: 0, y: 30, type: 'Pressure', color: '#d41616' },
            { x: 100, y: 30, type: 'Return', color: '#1a472a' }
        ],
        properties: {
            bore: { type: 'text', label: 'Bore Diameter', default: '32', unit: 'mm' },
            stroke: { type: 'text', label: 'Stroke Length', default: '250', unit: 'mm' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '210', unit: 'bar' },
            force: { type: 'text', label: 'Force @ 210 bar', default: '16850', unit: 'N' },
            springForce: { type: 'text', label: 'Spring Return Force', default: '500', unit: 'N' },
            returnSpeed: { type: 'text', label: 'Return Speed', default: '0.2', unit: 'm/s' }
        },
        defaultValue: '32mm x 250mm',
        description: 'Single-acting cylinder - pressure extends, spring retracts'
    },

    // ==================== VALVES ====================
    PRESSURE_RELIEF: {
        label: 'Pressure Relief Valve',
        category: 'Control & Regulation',
        w: 100,
        h: 80,
        terminals: [
            { x: 0, y: 20, type: 'Inlet', color: '#d41616' },
            { x: 0, y: 60, type: 'Tank', color: '#1a472a' },
            { x: 100, y: 40, type: 'Pilot', color: '#ff8800' }
        ],
        properties: {
            setPoint: { type: 'text', label: 'Set Pressure', default: '210', unit: 'bar' },
            crackingPressure: { type: 'text', label: 'Cracking Pressure', default: '210', unit: 'bar' },
            maxFlowRating: { type: 'text', label: 'Max Flow', default: '60', unit: 'l/min' },
            hysteresis: { type: 'text', label: 'Hysteresis', default: '5', unit: 'bar' },
            responseTime: { type: 'text', label: 'Response Time', default: '100', unit: 'ms' },
            pilotRatio: { type: 'text', label: 'Pilot Ratio', default: '8:1', unit: '' }
        },
        defaultValue: '210 bar',
        description: 'Protects system from overpressure'
    },

    PRESSURE_REDUCING: {
        label: 'Pressure Reducing Valve',
        category: 'Control & Regulation',
        w: 100,
        h: 80,
        terminals: [
            { x: 0, y: 20, type: 'Inlet', color: '#d41616' },
            { x: 100, y: 20, type: 'Outlet', color: '#ff6600' },
            { x: 100, y: 60, type: 'Tank', color: '#1a472a' }
        ],
        properties: {
            outputPressure: { type: 'text', label: 'Output Pressure', default: '50', unit: 'bar' },
            maxFlowRating: { type: 'text', label: 'Max Flow', default: '30', unit: 'l/min' },
            pressureDrop: { type: 'text', label: 'Pressure Drop', default: '10', unit: 'bar' },
            hysteresis: { type: 'text', label: 'Hysteresis', default: '3', unit: 'bar' },
            controlType: { type: 'select', label: 'Control Type', default: 'Direct-acting', options: ['Direct-acting', 'Pilot-operated'] }
        },
        defaultValue: '50 bar output',
        description: 'Reduces system pressure to a lower level'
    },

    FLOW_CONTROL: {
        label: 'Flow Control Valve',
        category: 'Control & Regulation',
        w: 100,
        h: 80,
        terminals: [
            { x: 0, y: 30, type: 'Inlet', color: '#d41616' },
            { x: 100, y: 30, type: 'Outlet', color: '#ff6600' },
            { x: 100, y: 60, type: 'Tank', color: '#1a472a' }
        ],
        properties: {
            flowSetting: { type: 'text', label: 'Flow Setting', default: '30', unit: 'l/min' },
            maxFlowRating: { type: 'text', label: 'Max Flow', default: '60', unit: 'l/min' },
            controlType: { type: 'select', label: 'Control Type', default: 'Needle', options: ['Needle', 'Proportional', 'Directional'] },
            adjustability: { type: 'select', label: 'Adjustability', default: 'Manual', options: ['Manual', 'Proportional', 'Servo'] }
        },
        defaultValue: '30 l/min',
        description: 'Controls flow rate in the circuit'
    },

    DIRECTIONAL_CONTROL: {
        label: 'Directional Control Valve',
        category: 'Control & Regulation',
        w: 100,
        h: 100,
        terminals: [
            { x: 0, y: 30, type: 'Pressure', color: '#d41616' },
            { x: 0, y: 70, type: 'Tank', color: '#1a472a' },
            { x: 100, y: 30, type: 'A-Port', color: '#ff6600' },
            { x: 100, y: 70, type: 'B-Port', color: '#ff6600' }
        ],
        properties: {
            sPoolType: { type: 'select', label: 'Spool Type', default: '4/3', options: ['2/2', '3/2', '4/2', '4/3', '5/3'] },
            maxFlowRating: { type: 'text', label: 'Max Flow', default: '60', unit: 'l/min' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '210', unit: 'bar' },
            actuation: { type: 'select', label: 'Actuation', default: 'Solenoid', options: ['Solenoid', 'Pilot', 'Manual', 'Proportional'] },
            responseTime: { type: 'text', label: 'Response Time', default: '50', unit: 'ms' }
        },
        defaultValue: '4/3 Spool',
        description: 'Directs flow between system ports'
    },

    // ==================== ENERGY STORAGE ====================
    ACCUMULATOR: {
        label: 'Accumulator',
        category: 'Energy Storage',
        w: 80,
        h: 100,
        terminals: [
            { x: 80, y: 50, type: 'Fluid', color: '#d41616' },
            { x: 0, y: 50, type: 'Gas', color: '#ff6600' }
        ],
        properties: {
            type: { type: 'select', label: 'Type', default: 'Piston', options: ['Piston', 'Bladder', 'Diaphragm'] },
            volume: { type: 'text', label: 'Volume', default: '10', unit: 'L' },
            minPressure: { type: 'text', label: 'Min Pressure', default: '50', unit: 'bar' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '210', unit: 'bar' },
            preCharge: { type: 'text', label: 'Pre-charge Pressure', default: '100', unit: 'bar' },
            gasType: { type: 'select', label: 'Gas Type', default: 'Nitrogen', options: ['Nitrogen', 'Air', 'Other'] }
        },
        defaultValue: '10 L',
        description: 'Stores energy in compressed gas for peak demand support'
    },

    ACCUMULATOR_PISTON: {
        label: 'Accumulator (Piston)',
        category: 'Energy Storage',
        w: 80,
        h: 120,
        terminals: [
            { x: 80, y: 60, type: 'Fluid', color: '#d41616' },
            { x: 0, y: 60, type: 'Gas', color: '#ff6600' }
        ],
        properties: {
            volume: { type: 'text', label: 'Volume', default: '10', unit: 'L' },
            preCharge: { type: 'text', label: 'Pre-charge Pressure', default: '100', unit: 'bar' },
            minPressure: { type: 'text', label: 'Min Pressure', default: '50', unit: 'bar' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '210', unit: 'bar' },
            pistonMass: { type: 'text', label: 'Piston Mass', default: '2', unit: 'kg' }
        },
        defaultValue: '10 L',
        description: 'Piston-type accumulator'
    },

    RESERVOIR: {
        label: 'Reservoir',
        category: 'Energy Storage',
        w: 100,
        h: 100,
        terminals: [
            { x: 0, y: 30, type: 'Return', color: '#1a472a' },
            { x: 0, y: 70, type: 'Suction', color: '#8B7355' },
            { x: 100, y: 50, type: 'Vent', color: '#999999' }
        ],
        properties: {
            volume: { type: 'text', label: 'Volume', default: '200', unit: 'L' },
            fluidLevel: { type: 'text', label: 'Fluid Level', default: '150', unit: 'L' },
            fluidType: { type: 'select', label: 'Fluid Type', default: 'Mineral', options: ['Mineral', 'Synthetic', 'Biodegradable'] },
            temperatureRange: { type: 'text', label: 'Operating Temp', default: '10-60', unit: '°C' },
            cleanlinessLevel: { type: 'select', label: 'Cleanliness', default: 'ISO 17/15/12', options: ['ISO 17/15/12', 'ISO 18/16/13', 'ISO 19/17/14'] }
        },
        defaultValue: '200 L Tank',
        description: 'Fluid storage and conditioning'
    },

    // ==================== FILTRATION ====================
    FILTER: {
        label: 'Hydraulic Filter',
        category: 'Filtration',
        w: 100,
        h: 80,
        terminals: [
            { x: 0, y: 40, type: 'Inlet', color: '#ff6600' },
            { x: 100, y: 40, type: 'Outlet', color: '#ff6600' }
        ],
        properties: {
            filterMicrons: { type: 'text', label: 'Filter Rating', default: '10', unit: 'microns' },
            maxFlowRating: { type: 'text', label: 'Max Flow', default: '60', unit: 'l/min' },
            maxPressureDrop: { type: 'text', label: 'Max Pressure Drop', default: '3.5', unit: 'bar' },
            elementType: { type: 'select', label: 'Element Type', default: 'Glass-fiber', options: ['Glass-fiber', 'Cellulose', 'Synthetic'] },
            bypassValve: { type: 'select', label: 'Bypass Valve', default: 'Yes', options: ['Yes', 'No'] }
        },
        defaultValue: '10 microns',
        description: 'Maintains fluid cleanliness'
    },

    COOLER: {
        label: 'Hydraulic Cooler',
        category: 'Filtration',
        w: 120,
        h: 80,
        terminals: [
            { x: 0, y: 30, type: 'Inlet', color: '#ff6600' },
            { x: 120, y: 30, type: 'Outlet', color: '#ff6600' },
            { x: 60, y: 0, type: 'AirIn', color: '#cccccc' },
            { x: 60, y: 80, type: 'AirOut', color: '#cccccc' }
        ],
        properties: {
            coolingCapacity: { type: 'text', label: 'Cooling Capacity', default: '50', unit: 'kW' },
            maxFlowRating: { type: 'text', label: 'Max Flow', default: '100', unit: 'l/min' },
            maxPressureDrop: { type: 'text', label: 'Pressure Drop', default: '2', unit: 'bar' },
            coolerType: { type: 'select', label: 'Type', default: 'Air', options: ['Air', 'Water', 'Hybrid'] },
            thermostatControl: { type: 'select', label: 'Thermostat', default: 'Yes', options: ['Yes', 'No'] }
        },
        defaultValue: '50 kW',
        description: 'Maintains fluid temperature'
    },

    HEATER: {
        label: 'Hydraulic Heater',
        category: 'Filtration',
        w: 100,
        h: 80,
        terminals: [
            { x: 0, y: 40, type: 'Inlet', color: '#ff6600' },
            { x: 100, y: 40, type: 'Outlet', color: '#ff6600' }
        ],
        properties: {
            heatingCapacity: { type: 'text', label: 'Heating Capacity', default: '10', unit: 'kW' },
            maxFlowRating: { type: 'text', label: 'Max Flow', default: '60', unit: 'l/min' },
            controlType: { type: 'select', label: 'Control', default: 'Thermostat', options: ['Thermostat', 'Manual', 'PLC'] },
            targetTemperature: { type: 'text', label: 'Target Temp', default: '40', unit: '°C' }
        },
        defaultValue: '10 kW',
        description: 'Pre-heats fluid during startup'
    },

    // ==================== GAUGES & SENSORS ====================
    PRESSURE_GAUGE: {
        label: 'Pressure Gauge',
        category: 'Instrumentation',
        w: 80,
        h: 80,
        terminals: [
            { x: 40, y: 80, type: 'Connection', color: '#666666' }
        ],
        properties: {
            range: { type: 'select', label: 'Range', default: '0-250 bar', options: ['0-100 bar', '0-250 bar', '0-400 bar'] },
            accuracy: { type: 'text', label: 'Accuracy', default: '1.6', unit: '%' },
            responseTime: { type: 'text', label: 'Response Time', default: '100', unit: 'ms' }
        },
        defaultValue: '0-250 bar',
        description: 'Measures system pressure'
    },

    FLOW_METER: {
        label: 'Flow Meter',
        category: 'Instrumentation',
        w: 100,
        h: 60,
        terminals: [
            { x: 0, y: 30, type: 'Inlet', color: '#ff6600' },
            { x: 100, y: 30, type: 'Outlet', color: '#ff6600' }
        ],
        properties: {
            maxFlowRating: { type: 'text', label: 'Max Flow', default: '100', unit: 'l/min' },
            accuracy: { type: 'text', label: 'Accuracy', default: '2', unit: '%' },
            type: { type: 'select', label: 'Type', default: 'Gear', options: ['Gear', 'Turbine', 'Magnetic', 'Ultrasonic'] }
        },
        defaultValue: '0-100 l/min',
        description: 'Measures fluid flow rate'
    }
};

export const PNEUMATIC_COMPONENT_DEFINITIONS = {
    AIR_COMPRESSOR: {
        label: 'Air Compressor',
        category: 'Power Generation',
        w: 80,
        h: 80,
        terminals: [
            { x: 80, y: 40, type: 'AirOut', color: '#cccccc' },
            { x: 0, y: 40, type: 'Tank', color: '#1a472a' }
        ],
        properties: {
            displacement: { type: 'text', label: 'Displacement', default: '5', unit: 'cc/rev' },
            speed: { type: 'text', label: 'Speed', default: '1450', unit: 'rpm' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '8', unit: 'bar' }
        },
        defaultValue: 'Compressor',
        description: 'Generates compressed air'
    },

    PNEUMATIC_CYLINDER: {
        label: 'Pneumatic Cylinder',
        category: 'Actuation',
        w: 100,
        h: 60,
        terminals: [
            { x: 0, y: 15, type: 'CapEnd', color: '#ff6600' },
            { x: 0, y: 45, type: 'RodEnd', color: '#ff6600' },
            { x: 100, y: 30, type: 'Vent', color: '#666666' }
        ],
        properties: {
            bore: { type: 'text', label: 'Bore', default: '32', unit: 'mm' },
            rodDiameter: { type: 'text', label: 'Rod Diameter', default: '12', unit: 'mm' },
            stroke: { type: 'text', label: 'Stroke', default: '100', unit: 'mm' }
        },
        defaultValue: 'Air Cylinder',
        description: 'Converts air pressure to linear force'
    },

    PNEUMATIC_MOTOR: {
        label: 'Pneumatic Motor',
        category: 'Actuation',
        w: 80,
        h: 80,
        terminals: [
            { x: 0, y: 20, type: 'AirIn', color: '#ff6600' },
            { x: 0, y: 60, type: 'AirOut', color: '#cccccc' },
            { x: 80, y: 40, type: 'Drive', color: '#ffcc00' }
        ],
        properties: {
            displacement: { type: 'text', label: 'Displacement', default: '10', unit: 'cc/rev' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '8', unit: 'bar' },
            maxSpeed: { type: 'text', label: 'Max Speed', default: '3000', unit: 'rpm' }
        },
        defaultValue: 'Air Motor',
        description: 'Converts air pressure to rotational motion'
    },

    PRESSURE_REGULATOR: {
        label: 'Pressure Regulator',
        category: 'Control & Regulation',
        w: 80,
        h: 60,
        terminals: [
            { x: 0, y: 30, type: 'AirIn', color: '#ff6600' },
            { x: 80, y: 30, type: 'AirOut', color: '#ff6600' },
            { x: 40, y: 60, type: 'Vent', color: '#666666' }
        ],
        properties: {
            setPoint: { type: 'text', label: 'Set Point', default: '6', unit: 'bar' },
            maxFlow: { type: 'text', label: 'Max Flow', default: '100', unit: 'l/min' },
            crackingPressure: { type: 'text', label: 'Cracking', default: '0.5', unit: 'bar' }
        },
        defaultValue: '0-8 bar',
        description: 'Regulates air pressure'
    },

    DIRECTIONAL_AIR_VALVE: {
        label: 'Directional Valve (4/3)',
        category: 'Control & Regulation',
        w: 100,
        h: 80,
        terminals: [
            { x: 0, y: 20, type: 'PortP', color: '#ff6600' },    // Pump
            { x: 0, y: 40, type: 'PortT', color: '#1a472a' },    // Tank
            { x: 100, y: 20, type: 'PortA', color: '#ff6600' },  // A
            { x: 100, y: 60, type: 'PortB', color: '#ff6600' }   // B
        ],
        properties: {
            type: { type: 'select', label: 'Configuration', default: '4/3', options: ['4/2', '4/3', '5/2', '5/3'] },
            maxFlow: { type: 'text', label: 'Max Flow', default: '150', unit: 'l/min' },
            crackingPressure: { type: 'text', label: 'Cracking', default: '0.5', unit: 'bar' }
        },
        defaultValue: '4/3',
        description: 'Controls air direction and flow'
    },

    AIR_RESERVOIR: {
        label: 'Air Receiver Tank',
        category: 'Energy Storage',
        w: 80,
        h: 100,
        terminals: [
            { x: 80, y: 30, type: 'AirIn', color: '#ff6600' },
            { x: 80, y: 70, type: 'AirOut', color: '#ff6600' },
            { x: 0, y: 50, type: 'Drain', color: '#666666' }
        ],
        properties: {
            volume: { type: 'text', label: 'Volume', default: '100', unit: 'l' },
            maxPressure: { type: 'text', label: 'Max Pressure', default: '10', unit: 'bar' },
            preCharge: { type: 'text', label: 'Precharge', default: '1', unit: 'bar' }
        },
        defaultValue: '0-100 l',
        description: 'Stores compressed air'
    }
};

// Make pneumatic components available to loaders that rely on COMPONENT_DEFINITIONS
Object.assign(COMPONENT_DEFINITIONS, PNEUMATIC_COMPONENT_DEFINITIONS);

export const TERMINAL_COLORS = {
    'Inlet': '#1a472a',        // Dark Green
    'Outlet': '#d41616',       // Red
    'Pressure': '#d41616',     // Red
    'Return': '#1a472a',       // Dark Green
    'Tank': '#1a472a',         // Dark Green
    'Rod-End': '#1a472a',      // Dark Green
    'Cap-End': '#d41616',      // Red
    'CapEnd': '#d41616',       // Red
    'RodEnd': '#1a472a',       // Dark Green
    'Vent': '#666666',         // Gray
    'Pilot': '#ff8800',        // Orange
    'A-Port': '#ff6600',       // Orange
    'B-Port': '#ff6600',       // Orange
    'PortA': '#ff6600',        // Orange
    'PortB': '#ff6600',        // Orange
    'PortP': '#ff6600',        // Orange
    'PortT': '#1a472a',        // Dark Green
    'Gas': '#ff6600',          // Orange
    'Suction': '#8B7355',      // Brown
    'Connection': '#666666',   // Gray
    'AirIn': '#cccccc',        // Light Gray
    'AirOut': '#cccccc',       // Light Gray
    'Drive': '#ffcc00',        // Yellow
    'Drain': '#666666'         // Gray
};


