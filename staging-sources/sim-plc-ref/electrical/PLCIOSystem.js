/**
 * PROFESSIONAL PLC I/O MODULE SYSTEM
 * Industry-standard I/O module management with proper naming and addressing
 * Supports multiple voltage levels, analog I/O, safety modules, and more
 */

export class PLCIOSystem {
    constructor() {
        this.ioModules = new Map(); // moduleId -> module configuration
        this.addressMapping = new Map(); // address -> I/O point
        this.ioNames = new Map(); // Custom symbolic names for I/O points
    }

    /**
     * Available PLC I/O Module Types (Industry Standard)
     */
    static MODULE_TYPES = {
        // Digital Input Modules
        DI_24VDC_16CH: {
            type: 'Digital Input',
            voltage: '24V DC',
            channels: 16,
            inputType: 'Sinking (NPN)',
            responseTime: '3ms',
            isolation: 'Channel-to-Channel',
            ledIndicators: true,
            width: '1 slot',
            current: '7mA per point',
            manufacturer: ['Siemens', 'Allen-Bradley', 'Mitsubishi', 'Schneider']
        },
        DI_24VDC_32CH: {
            type: 'Digital Input',
            voltage: '24V DC',
            channels: 32,
            inputType: 'Sinking/Sourcing',
            responseTime: '3ms',
            isolation: 'Group isolation',
            ledIndicators: true,
            width: '2 slots'
        },
        DI_110VAC_16CH: {
            type: 'Digital Input',
            voltage: '110V AC',
            channels: 16,
            inputType: 'AC Input',
            responseTime: '15ms',
            isolation: 'Channel-to-Channel',
            ledIndicators: true,
            width: '1 slot'
        },
        DI_220VAC_8CH: {
            type: 'Digital Input',
            voltage: '220V AC',
            channels: 8,
            inputType: 'AC Input',
            responseTime: '15ms',
            isolation: 'Channel-to-Channel',
            ledIndicators: true,
            width: '1 slot'
        },
        
        // Digital Output Modules
        DO_24VDC_16CH_TRANSISTOR: {
            type: 'Digital Output',
            voltage: '24V DC',
            channels: 16,
            outputType: 'Transistor (NPN)',
            current: '0.5A per point',
            totalCurrent: '4A per module',
            protection: 'Overload, Short Circuit',
            isolation: 'Channel-to-Channel',
            ledIndicators: true,
            width: '1 slot'
        },
        DO_24VDC_8CH_RELAY: {
            type: 'Digital Output',
            voltage: '24-240V AC/DC',
            channels: 8,
            outputType: 'Relay (Form A)',
            current: '2A per point',
            rating: '250V AC / 30V DC',
            protection: 'Mechanical',
            isolation: 'Relay',
            ledIndicators: true,
            width: '1 slot',
            lifecycle: '100,000 operations'
        },
        DO_24VDC_32CH_TRANSISTOR: {
            type: 'Digital Output',
            voltage: '24V DC',
            channels: 32,
            outputType: 'Transistor (Sourcing)',
            current: '0.5A per point',
            totalCurrent: '8A per module',
            protection: 'Overload, Short Circuit, Thermal',
            width: '2 slots'
        },
        DO_110VAC_16CH_TRIAC: {
            type: 'Digital Output',
            voltage: '110V AC',
            channels: 16,
            outputType: 'Triac',
            current: '0.5A per point',
            protection: 'RC Snubber',
            isolation: 'Optocoupler',
            width: '1 slot'
        },
        DO_220VAC_8CH_RELAY: {
            type: 'Digital Output',
            voltage: '220V AC',
            channels: 8,
            outputType: 'Relay',
            current: '2A per point',
            protection: 'Mechanical',
            width: '1 slot'
        },
        
        // Analog Input Modules
        AI_VOLTAGE_8CH: {
            type: 'Analog Input',
            channels: 8,
            signalType: 'Voltage',
            range: ['±10V', '0-10V', '±5V', '0-5V', '1-5V'],
            resolution: '16-bit',
            accuracy: '±0.1%',
            conversionTime: '1ms per channel',
            isolation: '1500V AC',
            width: '1 slot'
        },
        AI_CURRENT_8CH: {
            type: 'Analog Input',
            channels: 8,
            signalType: 'Current',
            range: ['4-20mA', '0-20mA'],
            resolution: '16-bit',
            accuracy: '±0.1%',
            conversionTime: '1ms per channel',
            isolation: '1500V AC',
            width: '1 slot',
            burnoutDetection: true
        },
        AI_THERMOCOUPLE_4CH: {
            type: 'Analog Input',
            channels: 4,
            signalType: 'Thermocouple',
            supported: ['Type K', 'Type J', 'Type T', 'Type E', 'Type R', 'Type S'],
            resolution: '16-bit',
            accuracy: '±0.5°C',
            coldJunction: 'Built-in compensation',
            isolation: '1500V AC',
            width: '1 slot'
        },
        AI_RTD_4CH: {
            type: 'Analog Input',
            channels: 4,
            signalType: 'RTD',
            supported: ['Pt100', 'Pt1000', 'Ni100', 'Ni1000'],
            resolution: '16-bit',
            accuracy: '±0.3°C',
            connection: '2-wire, 3-wire, 4-wire',
            isolation: '1500V AC',
            width: '1 slot'
        },
        
        // Analog Output Modules
        AO_VOLTAGE_4CH: {
            type: 'Analog Output',
            channels: 4,
            signalType: 'Voltage',
            range: ['±10V', '0-10V'],
            resolution: '16-bit',
            accuracy: '±0.1%',
            settlingTime: '500μs',
            isolation: '1500V AC',
            width: '1 slot'
        },
        AO_CURRENT_4CH: {
            type: 'Analog Output',
            channels: 4,
            signalType: 'Current',
            range: ['4-20mA', '0-20mA'],
            resolution: '16-bit',
            accuracy: '±0.1%',
            settlingTime: '1ms',
            isolation: '1500V AC',
            width: '1 slot',
            overloadProtection: true
        },
        
        // High-Speed Counter Modules
        HSC_4CH: {
            type: 'High-Speed Counter',
            channels: 4,
            maxFrequency: '200kHz',
            modes: ['Up Counter', 'Down Counter', 'Up/Down Counter', 'A/B Encoder'],
            inputVoltage: '24V DC',
            resolution: '32-bit',
            width: '1 slot'
        },
        
        // Safety Modules
        SAFETY_DI_8CH: {
            type: 'Safety Digital Input',
            voltage: '24V DC',
            channels: 8,
            safetyLevel: 'SIL 3 / PLe',
            testPulse: 'Automatic',
            responseTime: '12ms',
            isolation: 'Reinforced',
            diagnostics: 'Full',
            width: '1 slot',
            certification: ['TÜV', 'CE', 'UL']
        },
        SAFETY_DO_4CH: {
            type: 'Safety Digital Output',
            voltage: '24V DC',
            channels: 4,
            safetyLevel: 'SIL 3 / PLe',
            outputType: 'Semiconductor',
            current: '2A per point',
            diagnostics: 'Full',
            width: '1 slot'
        },
        
        // Communication Modules
        PROFINET_MODULE: {
            type: 'Communication',
            protocol: 'PROFINET',
            ports: 2,
            dataRate: '100Mbps',
            features: ['IRT', 'MRP', 'LLDP'],
            width: '1 slot'
        },
        ETHERNET_IP_MODULE: {
            type: 'Communication',
            protocol: 'EtherNet/IP',
            ports: 2,
            dataRate: '100Mbps',
            width: '1 slot'
        },
        MODBUS_TCP_MODULE: {
            type: 'Communication',
            protocol: 'Modbus TCP',
            ports: 1,
            dataRate: '100Mbps',
            width: '1 slot'
        }
    };

    /**
     * Create a new I/O module
     */
    createModule(moduleId, moduleTypeKey, options = {}) {
        const moduleType = PLCIOSystem.MODULE_TYPES[moduleTypeKey];
        if (!moduleType) {
            throw new Error(`Invalid module type: ${moduleTypeKey}`);
        }

        const module = {
            id: moduleId,
            typeKey: moduleTypeKey,
            ...moduleType,
            
            // Configuration
            name: options.name || `${moduleType.type}_${moduleId}`,
            slotNumber: options.slotNumber || 0,
            rackNumber: options.rackNumber || 0,
            baseAddress: options.baseAddress || 0,
            enabled: options.enabled !== false,
            
            // I/O Point Naming
            pointNames: new Map(), // channel -> symbolic name
            
            // Current Values
            values: new Map(), // channel -> value
            
            // Diagnostics
            diagnostics: {
                moduleOK: true,
                powerOK: true,
                communicationOK: true,
                faults: [],
                warnings: [],
                lastScanTime: Date.now()
            }
        };

        // Initialize all channels
        for (let ch = 0; ch < module.channels; ch++) {
            module.values.set(ch, 0);
            // Generate default point names
            const address = this.generateAddress(module, ch);
            const defaultName = `${this.getAddressPrefix(moduleType.type)}${address}`;
            module.pointNames.set(ch, options.pointNames?.[ch] || defaultName);
        }

        this.ioModules.set(moduleId, module);
        return module;
    }

    /**
     * Get address prefix based on I/O type
     */
    getAddressPrefix(ioType) {
        const prefixes = {
            'Digital Input': 'I',
            'Digital Output': 'Q',
            'Analog Input': 'IW',
            'Analog Output': 'QW',
            'Safety Digital Input': 'F_I',
            'Safety Digital Output': 'F_Q',
            'High-Speed Counter': 'C'
        };
        return prefixes[ioType] || 'X';
    }

    /**
     * Generate address for an I/O point
     */
    generateAddress(module, channel) {
        // Format: Rack.Slot:Channel
        return `${module.rackNumber}.${module.slotNumber}:${channel}`;
    }

    /**
     * Set symbolic name for an I/O point
     */
    setPointName(moduleId, channel, symbolicName) {
        const module = this.ioModules.get(moduleId);
        if (!module) return false;
        
        if (channel < 0 || channel >= module.channels) return false;
        
        module.pointNames.set(channel, symbolicName);
        this.ioNames.set(symbolicName, { moduleId, channel });
        return true;
    }

    /**
     * Get point name (symbolic or address)
     */
    getPointName(moduleId, channel) {
        const module = this.ioModules.get(moduleId);
        if (!module) return '';
        return module.pointNames.get(channel) || '';
    }

    /**
     * Set I/O value by symbolic name
     */
    setValueByName(symbolicName, value) {
        const ioPoint = this.ioNames.get(symbolicName);
        if (!ioPoint) return false;
        
        return this.setValue(ioPoint.moduleId, ioPoint.channel, value);
    }

    /**
     * Get I/O value by symbolic name
     */
    getValueByName(symbolicName) {
        const ioPoint = this.ioNames.get(symbolicName);
        if (!ioPoint) return null;
        
        return this.getValue(ioPoint.moduleId, ioPoint.channel);
    }

    /**
     * Set I/O value
     */
    setValue(moduleId, channel, value) {
        const module = this.ioModules.get(moduleId);
        if (!module) return false;
        
        if (channel < 0 || channel >= module.channels) return false;
        
        module.values.set(channel, value);
        return true;
    }

    /**
     * Get I/O value
     */
    getValue(moduleId, channel) {
        const module = this.ioModules.get(moduleId);
        if (!module) return null;
        
        return module.values.get(channel);
    }

    /**
     * Get all modules
     */
    getAllModules() {
        return Array.from(this.ioModules.values());
    }

    /**
     * Get module by ID
     */
    getModule(moduleId) {
        return this.ioModules.get(moduleId);
    }

    /**
     * Get modules by type
     */
    getModulesByType(ioType) {
        return Array.from(this.ioModules.values()).filter(m => m.type === ioType);
    }

    /**
     * Export I/O configuration
     */
    exportConfiguration() {
        const config = {
            modules: [],
            symbolTable: []
        };

        this.ioModules.forEach(module => {
            const moduleConfig = {
                id: module.id,
                name: module.name,
                type: module.typeKey,
                slot: module.slotNumber,
                rack: module.rackNumber,
                channels: []
            };

            for (let ch = 0; ch < module.channels; ch++) {
                moduleConfig.channels.push({
                    channel: ch,
                    address: this.generateAddress(module, ch),
                    name: module.pointNames.get(ch),
                    type: module.type
                });
            }

            config.modules.push(moduleConfig);
        });

        // Export symbol table
        this.ioNames.forEach((point, name) => {
            config.symbolTable.push({
                symbol: name,
                module: point.moduleId,
                channel: point.channel
            });
        });

        return config;
    }

    /**
     * Generate I/O wiring diagram
     */
    generateWiringDiagram(moduleId) {
        const module = this.ioModules.get(moduleId);
        if (!module) return null;

        const diagram = {
            module: module.name,
            type: module.type,
            voltage: module.voltage,
            terminals: []
        };

        for (let ch = 0; ch < module.channels; ch++) {
            const address = this.generateAddress(module, ch);
            const name = module.pointNames.get(ch);
            
            diagram.terminals.push({
                terminal: ch + 1,
                address: address,
                name: name,
                type: module.type.includes('Input') ? 'Input' : 'Output',
                spec: this.getTerminalSpec(module, ch)
            });
        }

        return diagram;
    }

    /**
     * Get terminal specifications
     */
    getTerminalSpec(module, channel) {
        const specs = [];
        
        if (module.voltage) specs.push(`Voltage: ${module.voltage}`);
        if (module.current) specs.push(`Current: ${module.current}`);
        if (module.inputType) specs.push(`Type: ${module.inputType}`);
        if (module.outputType) specs.push(`Type: ${module.outputType}`);
        if (module.signalType) specs.push(`Signal: ${module.signalType}`);
        if (module.range) specs.push(`Range: ${Array.isArray(module.range) ? module.range[0] : module.range}`);
        
        return specs.join(', ');
    }

    /**
     * Get comprehensive module diagnostics
     */
    getModuleDiagnostics(moduleId) {
        const module = this.ioModules.get(moduleId);
        if (!module) return null;

        return {
            module: module.name,
            type: module.type,
            status: module.diagnostics.moduleOK ? 'OK' : 'FAULT',
            details: {
                power: module.diagnostics.powerOK ? 'OK' : 'FAULT',
                communication: module.diagnostics.communicationOK ? 'OK' : 'FAULT',
                faults: module.diagnostics.faults,
                warnings: module.diagnostics.warnings,
                lastUpdate: new Date(module.diagnostics.lastScanTime).toLocaleString()
            },
            channels: this.getChannelStatus(module)
        };
    }

    /**
     * Get status of all channels in a module
     */
    getChannelStatus(module) {
        const channels = [];
        
        for (let ch = 0; ch < module.channels; ch++) {
            channels.push({
                channel: ch,
                address: this.generateAddress(module, ch),
                name: module.pointNames.get(ch),
                value: module.values.get(ch),
                active: module.values.get(ch) ? true : false
            });
        }
        
        return channels;
    }

    /**
     * Simulate I/O scan cycle
     */
    scanIO() {
        const startTime = Date.now();
        
        this.ioModules.forEach(module => {
            // Update diagnostics
            module.diagnostics.lastScanTime = Date.now();
            
            // Simulate scan (in real application, this would read hardware)
            // For digital inputs, you might interface with actual hardware
            // For outputs, you would write to hardware
        });
        
        const scanTime = Date.now() - startTime;
        return {
            scanTime: scanTime,
            modulesScanned: this.ioModules.size,
            totalPoints: Array.from(this.ioModules.values()).reduce((sum, m) => sum + m.channels, 0)
        };
    }
}

/**
 * Example Usage and Presets
 */
export const PLCIOPresets = {
    /**
     * Standard Motor Control Configuration
     */
    motorControl: {
        name: 'Motor Control Station',
        modules: [
            {
                type: 'DI_24VDC_16CH',
                name: 'Input_Module_1',
                pointNames: [
                    'Start_Button', 'Stop_Button', 'Emergency_Stop', 'Reset_Button',
                    'Overload_Relay_1', 'Overload_Relay_2', 'Overload_Relay_3', 'Thermal_Switch',
                    'Door_Interlock', 'Pressure_Switch', 'Flow_Switch', 'Level_Switch',
                    'Selector_Auto', 'Selector_Manual', 'Spare_DI_14', 'Spare_DI_15'
                ]
            },
            {
                type: 'DO_24VDC_16CH_TRANSISTOR',
                name: 'Output_Module_1',
                pointNames: [
                    'Motor_Contactor_K1', 'Motor_Contactor_K2', 'Motor_Contactor_K3', 'Motor_Star_Contactor',
                    'Motor_Delta_Contactor', 'Run_Lamp_Green', 'Stop_Lamp_Red', 'Fault_Lamp_Yellow',
                    'VFD_Run_Command', 'VFD_Reset', 'Alarm_Horn', 'Fan_Motor',
                    'Pump_Motor', 'Valve_Solenoid_1', 'Spare_DO_14', 'Spare_DO_15'
                ]
            },
            {
                type: 'AI_CURRENT_8CH',
                name: 'Analog_Input_1',
                pointNames: [
                    'VFD_Speed_Feedback', 'VFD_Current_Feedback', 'VFD_Torque_Feedback', 'Motor_Temperature',
                    'Process_Pressure', 'Process_Flow', 'Process_Level', 'Spare_AI_7'
                ]
            },
            {
                type: 'AO_CURRENT_4CH',
                name: 'Analog_Output_1',
                pointNames: [
                    'VFD_Speed_Command', 'VFD_Torque_Command', 'Control_Valve_Position', 'Spare_AO_3'
                ]
            }
        ]
    },

    /**
     * Process Control Configuration
     */
    processControl: {
        name: 'Process Control System',
        modules: [
            {
                type: 'DI_24VDC_32CH',
                name: 'Field_Inputs'
            },
            {
                type: 'DO_24VDC_32CH_TRANSISTOR',
                name: 'Field_Outputs'
            },
            {
                type: 'AI_THERMOCOUPLE_4CH',
                name: 'Temperature_Inputs',
                pointNames: [
                    'Reactor_Temp_1', 'Reactor_Temp_2', 'Outlet_Temp', 'Ambient_Temp'
                ]
            },
            {
                type: 'AI_VOLTAGE_8CH',
                name: 'Process_Analog_Inputs',
                pointNames: [
                    'Tank_Level_1', 'Tank_Level_2', 'Flow_Rate_1', 'Flow_Rate_2',
                    'Pressure_1', 'Pressure_2', 'pH_Sensor', 'Conductivity'
                ]
            }
        ]
    },

    /**
     * Safety System Configuration
     */
    safetySystem: {
        name: 'Safety PLC Configuration',
        modules: [
            {
                type: 'SAFETY_DI_8CH',
                name: 'Safety_Inputs',
                pointNames: [
                    'E_Stop_1', 'E_Stop_2', 'E_Stop_3', 'Light_Curtain',
                    'Safety_Gate_1', 'Safety_Gate_2', 'Enable_Switch', 'Reset_Button'
                ]
            },
            {
                type: 'SAFETY_DO_4CH',
                name: 'Safety_Outputs',
                pointNames: [
                    'Safety_Contactor_K1', 'Safety_Contactor_K2', 'Safety_Brake', 'Safety_Valve'
                ]
            }
        ]
    }
};
