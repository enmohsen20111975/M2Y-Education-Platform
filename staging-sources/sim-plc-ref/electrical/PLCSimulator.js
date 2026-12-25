/**
 * PLC Simulator Module
 * Simulates PLC logic, I/O modules, and VFD control
 * Implements ladder logic execution and industrial automation protocols
 */

export class PLCSimulator {
    constructor(state) {
        this.state = state;
        this.plcComponents = new Map(); // plcId -> PLC instance
        this.ioModules = new Map();     // moduleId -> I/O Module instance
        this.vfdConnections = new Map(); // vfdId -> VFD connection data
        this.scanCycle = 10; // ms
        this.isRunning = false;
        this.scanInterval = null;
        this.programMemory = new Map(); // Store ladder logic programs
    }

    /**
     * Initialize PLC system
     */
    initialize() {
        console.log('🔧 Initializing PLC Simulator...');
        
        // Find all PLC components in the circuit
        this.discoverPLCComponents();
        
        // Establish I/O module connections
        this.connectIOModules();
        
        // Find VFD connections
        this.discoverVFDConnections();
        
        console.log(`✅ PLC System initialized: ${this.plcComponents.size} PLCs, ${this.ioModules.size} I/O modules, ${this.vfdConnections.size} VFDs`);
    }

    /**
     * Discover all PLC components in the circuit
     */
    discoverPLCComponents() {
        this.plcComponents.clear();
        
        this.state.components.forEach(component => {
            if (component.type === 'PLC_CPU') {
                const plc = this.createPLCInstance(component);
                this.plcComponents.set(component.id, plc);
                console.log(`  📟 Found PLC CPU: ${component.id}`);
            }
        });
    }

    /**
     * Create PLC instance with properties
     */
    createPLCInstance(component) {
        const props = component.properties || {};
        
        return {
            id: component.id,
            component: component,
            // CPU Properties
            cpuFamily: props.cpuFamily || 'Medium Performance',
            processorType: props.processorType || '32-bit ARM',
            programMemory: props.programMemory || '256 KB',
            dataMemory: props.dataMemory || '128 KB',
            maxIOPoints: parseInt(props.maxIOPoints) || 512,
            scanTime: parseFloat(props.scanTime) || 1.0,
            
            // Communication
            communicationPorts: props.communicationPorts || 'Ethernet + RS485',
            supportedProtocols: props.supportedProtocols || 'Modbus TCP/RTU',
            
            // I/O State
            digitalInputs: new Map(),   // address -> value
            digitalOutputs: new Map(),  // address -> value
            analogInputs: new Map(),    // address -> value
            analogOutputs: new Map(),   // address -> value
            
            // Connected modules
            inputModules: [],
            outputModules: [],
            
            // Program execution
            programCounter: 0,
            scanCounter: 0,
            isRunning: false,
            mode: 'RUN', // RUN, STOP, PROGRAM
            
            // Diagnostics
            lastScanTime: 0,
            cycleTime: 0,
            errors: []
        };
    }

    /**
     * Connect I/O modules to PLCs
     */
    connectIOModules() {
        this.ioModules.clear();
        
        this.state.components.forEach(component => {
            if (component.type === 'PLC_DI') {
                this.connectDigitalInputModule(component);
            } else if (component.type === 'PLC_DO') {
                this.connectDigitalOutputModule(component);
            } else if (component.type === 'PLC_AI') {
                this.connectAnalogInputModule(component);
            } else if (component.type === 'PLC_AO') {
                this.connectAnalogOutputModule(component);
            }
        });
    }

    /**
     * Connect Digital Input Module
     */
    connectDigitalInputModule(component) {
        const props = component.properties || {};
        const module = {
            id: component.id,
            component: component,
            type: 'DI',
            numberOfInputs: parseInt(props.numberOfInputs) || 16,
            inputType: props.inputType || 'Sinking (NPN)',
            voltageRange: props.inputVoltageRange || '24V DC',
            responseTime: parseFloat(props.responseTime) || 3,
            isolation: props.isolation || 'Channel-to-Channel',
            inputs: new Map(), // channel -> state
            connectedPLC: this.findConnectedPLC(component),
            baseAddress: 0 // Will be assigned by PLC
        };

        // Initialize all inputs to false
        for (let i = 0; i < module.numberOfInputs; i++) {
            module.inputs.set(i, false);
        }

        this.ioModules.set(component.id, module);
        
        // Add to PLC's input modules list
        if (module.connectedPLC) {
            const plc = this.plcComponents.get(module.connectedPLC);
            if (plc) {
                module.baseAddress = plc.inputModules.length * 32; // 32 points per module
                plc.inputModules.push(module);
                console.log(`  🔌 Connected DI Module ${component.id} to PLC ${module.connectedPLC} (Base: I:${module.baseAddress})`);
            }
        }
    }

    /**
     * Connect Digital Output Module
     */
    connectDigitalOutputModule(component) {
        const props = component.properties || {};
        const module = {
            id: component.id,
            component: component,
            type: 'DO',
            numberOfOutputs: parseInt(props.numberOfOutputs) || 16,
            outputType: props.outputType || 'Transistor (NPN)',
            voltageRange: props.outputVoltageRange || '24V DC',
            currentPerChannel: parseFloat(props.currentPerChannel) || 0.5,
            outputs: new Map(), // channel -> state
            connectedPLC: this.findConnectedPLC(component),
            baseAddress: 0
        };

        // Initialize all outputs to false
        for (let i = 0; i < module.numberOfOutputs; i++) {
            module.outputs.set(i, false);
        }

        this.ioModules.set(component.id, module);
        
        // Add to PLC's output modules list
        if (module.connectedPLC) {
            const plc = this.plcComponents.get(module.connectedPLC);
            if (plc) {
                module.baseAddress = plc.outputModules.length * 32;
                plc.outputModules.push(module);
                console.log(`  🔌 Connected DO Module ${component.id} to PLC ${module.connectedPLC} (Base: Q:${module.baseAddress})`);
            }
        }
    }

    /**
     * Connect Analog Input Module
     */
    connectAnalogInputModule(component) {
        // Similar implementation for analog inputs
        console.log(`  🔌 Connected AI Module ${component.id}`);
    }

    /**
     * Connect Analog Output Module
     */
    connectAnalogOutputModule(component) {
        // Similar implementation for analog outputs
        console.log(`  🔌 Connected AO Module ${component.id}`);
    }

    /**
     * Find PLC connected to this module (by wire)
     */
    findConnectedPLC(module) {
        // Look for wires connecting this module to a PLC
        const connectedWires = this.state.wires.filter(wire => 
            wire.from.componentId === module.id || wire.to.componentId === module.id
        );

        for (const wire of connectedWires) {
            const otherComponentId = wire.from.componentId === module.id 
                ? wire.to.componentId 
                : wire.from.componentId;
            
            const otherComponent = this.state.getComponent(otherComponentId);
            if (otherComponent && otherComponent.type === 'PLC_CPU') {
                return otherComponentId;
            }
        }

        return null;
    }

    /**
     * Discover VFD connections to PLC
     */
    discoverVFDConnections() {
        this.vfdConnections.clear();
        
        this.state.components.forEach(component => {
            if (component.type === 'VFD') {
                const vfdConnection = this.createVFDConnection(component);
                this.vfdConnections.set(component.id, vfdConnection);
                console.log(`  ⚙️ Found VFD: ${component.id}, connected to PLC: ${vfdConnection.connectedPLC || 'None'}`);
            }
        });
    }

    /**
     * Create VFD connection data
     */
    createVFDConnection(component) {
        const props = component.properties || {};
        
        return {
            id: component.id,
            component: component,
            // VFD Properties
            power: props.power || '2.2kW',
            inputVoltage: props.inputVoltage || '400V 3-Phase',
            outputVoltage: props.outputVoltage || '0-400V',
            maxFrequency: parseFloat(props.maxFrequency) || 50,
            controlMode: props.controlMode || 'V/f Control',
            communicationProtocol: props.communicationProtocol || 'Modbus RTU',
            
            // Control Signals
            connectedPLC: this.findConnectedPLC(component),
            startStopOutput: null,     // PLC output controlling start/stop
            speedReferenceOutput: null, // PLC analog output for speed
            runningInput: null,         // VFD running status to PLC input
            faultInput: null,           // VFD fault status to PLC input
            
            // Current State
            isRunning: false,
            currentSpeed: 0,  // Hz
            currentFrequency: 0,
            outputCurrent: 0,
            hasFault: false,
            
            // Motor Connection
            connectedMotor: this.findConnectedMotor(component)
        };
    }

    /**
     * Find motor connected to VFD
     */
    findConnectedMotor(vfd) {
        const connectedWires = this.state.wires.filter(wire => 
            wire.from.componentId === vfd.id || wire.to.componentId === vfd.id
        );

        for (const wire of connectedWires) {
            const otherComponentId = wire.from.componentId === vfd.id 
                ? wire.to.componentId 
                : wire.from.componentId;
            
            const otherComponent = this.state.getComponent(otherComponentId);
            if (otherComponent && (otherComponent.type === 'MOTOR_3PHASE' || otherComponent.type === 'MOTOR_DC')) {
                return otherComponentId;
            }
        }

        return null;
    }

    /**
     * Start PLC scan cycle
     */
    start() {
        if (this.isRunning) return;
        
        console.log('▶️ Starting PLC scan cycle...');
        this.isRunning = true;
        
        // Set all PLCs to RUN mode
        this.plcComponents.forEach(plc => {
            plc.isRunning = true;
            plc.mode = 'RUN';
        });
        
        // Start scan interval
        this.scanInterval = setInterval(() => {
            this.executeScanCycle();
        }, this.scanCycle);
    }

    /**
     * Stop PLC scan cycle
     */
    stop() {
        if (!this.isRunning) return;
        
        console.log('⏸️ Stopping PLC scan cycle...');
        this.isRunning = false;
        
        if (this.scanInterval) {
            clearInterval(this.scanInterval);
            this.scanInterval = null;
        }
        
        // Set all PLCs to STOP mode
        this.plcComponents.forEach(plc => {
            plc.isRunning = false;
            plc.mode = 'STOP';
        });
    }

    /**
     * Execute one PLC scan cycle
     */
    executeScanCycle() {
        const startTime = performance.now();
        
        // Execute scan for each PLC
        this.plcComponents.forEach(plc => {
            this.executePLCScan(plc);
        });
        
        // Update VFDs based on PLC outputs
        this.updateVFDs();
        
        const scanTime = performance.now() - startTime;
        // console.log(`🔄 Scan cycle: ${scanTime.toFixed(2)}ms`);
    }

    /**
     * Execute single PLC scan cycle
     * Standard scan sequence: Input Read → Program Execution → Output Write
     */
    executePLCScan(plc) {
        const cycleStart = performance.now();
        
        // 1. READ INPUTS - Scan all input modules
        plc.inputModules.forEach(module => {
            this.readInputModule(plc, module);
        });
        
        // 2. EXECUTE PROGRAM - Run ladder logic
        this.executeLadderLogic(plc);
        
        // 3. WRITE OUTPUTS - Update all output modules
        plc.outputModules.forEach(module => {
            this.writeOutputModule(plc, module);
        });
        
        // Update diagnostics
        plc.scanCounter++;
        plc.lastScanTime = performance.now() - cycleStart;
        plc.cycleTime = plc.lastScanTime;
    }

    /**
     * Read digital input module
     */
    readInputModule(plc, module) {
        // Simulate reading inputs from connected field devices
        module.inputs.forEach((value, channel) => {
            const address = module.baseAddress + channel;
            plc.digitalInputs.set(address, value);
        });
    }

    /**
     * Write digital output module
     */
    writeOutputModule(plc, module) {
        // Write PLC outputs to physical output module
        module.outputs.forEach((value, channel) => {
            const address = module.baseAddress + channel;
            const outputValue = plc.digitalOutputs.get(address) || false;
            module.outputs.set(channel, outputValue);
        });
    }

    /**
     * Execute ladder logic program
     * This is a simplified simulation - real PLC uses complex scan algorithm
     */
    executeLadderLogic(plc) {
        // Check if ladder program is loaded
        const program = this.programMemory.get('MAIN');
        if (program && program.rungs) {
            // Copy PLC inputs to memory areas for ladder logic
            if (!this.memoryAreas) {
                this.memoryAreas = {
                    inputs: new Map(),
                    outputs: new Map(),
                    memory: new Map(),
                    timers: new Map(),
                    counters: new Map()
                };
            }
            
            // Sync PLC inputs to ladder logic memory
            plc.digitalInputs.forEach((value, address) => {
                this.memoryAreas.inputs.set(address.toString(), value);
            });
            
            // Execute the ladder logic program
            this.executeLadderLogicProgram();
            
            // Sync ladder logic outputs back to PLC
            this.memoryAreas.outputs.forEach((value, address) => {
                const addr = parseInt(address.split('.')[0]) * 32 + parseInt(address.split('.')[1] || 0);
                plc.digitalOutputs.set(addr, value);
            });
        } else {
            // Fallback: Simple start/stop motor logic if no ladder program loaded
            // I:0.0 (Start button) → Q:0.0 (Motor contactor)
            // I:0.1 (Stop button)  → Reset Q:0.0
            
            const startButton = plc.digitalInputs.get(0) || false;
            const stopButton = plc.digitalInputs.get(1) || false;
            
            // Latch logic: Start sets output, Stop resets output
            if (startButton && !stopButton) {
                plc.digitalOutputs.set(0, true);
            } else if (stopButton) {
                plc.digitalOutputs.set(0, false);
            }
        }
    }

    /**
     * Update VFD states based on PLC outputs
     */
    updateVFDs() {
        this.vfdConnections.forEach(vfd => {
            if (!vfd.connectedPLC) return;
            
            const plc = this.plcComponents.get(vfd.connectedPLC);
            if (!plc || !plc.isRunning) return;
            
            // Read PLC output controlling VFD start/stop
            const runCommand = plc.digitalOutputs.get(0) || false; // Example: Q:0.0
            
            // Update VFD running state
            vfd.isRunning = runCommand;
            
            // Update frequency based on run command
            if (vfd.isRunning) {
                vfd.currentFrequency = vfd.maxFrequency; // Full speed for now
                vfd.currentSpeed = vfd.currentFrequency;
            } else {
                vfd.currentFrequency = 0;
                vfd.currentSpeed = 0;
            }
            
            // Update connected motor if exists
            if (vfd.connectedMotor) {
                const motor = this.state.getComponent(vfd.connectedMotor);
                if (motor) {
                    motor.isRunning = vfd.isRunning;
                    motor.speed = vfd.currentSpeed;
                }
            }
        });
    }

    /**
     * Set input value (for simulation/testing)
     */
    setInput(plcId, address, value) {
        const plc = this.plcComponents.get(plcId);
        if (!plc) {
            console.error(`PLC ${plcId} not found`);
            return;
        }
        
        plc.digitalInputs.set(address, value);
        console.log(`📥 PLC ${plcId} Input I:${address} = ${value}`);
    }

    /**
     * Get output value
     */
    getOutput(plcId, address) {
        const plc = this.plcComponents.get(plcId);
        if (!plc) return false;
        
        return plc.digitalOutputs.get(address) || false;
    }

    /**
     * Get PLC status information
     */
    getStatus(plcId) {
        const plc = this.plcComponents.get(plcId);
        if (!plc) return null;
        
        return {
            id: plc.id,
            mode: plc.mode,
            isRunning: plc.isRunning,
            scanCounter: plc.scanCounter,
            cycleTime: plc.cycleTime.toFixed(2) + ' ms',
            inputModules: plc.inputModules.length,
            outputModules: plc.outputModules.length,
            errors: plc.errors
        };
    }

    /**
     * Get diagnostic information for all PLCs
     */
    getAllDiagnostics() {
        const diagnostics = {
            plcs: [],
            ioModules: [],
            vfds: [],
            systemStatus: this.isRunning ? 'RUNNING' : 'STOPPED'
        };

        this.plcComponents.forEach(plc => {
            diagnostics.plcs.push(this.getStatus(plc.id));
        });

        this.ioModules.forEach(module => {
            diagnostics.ioModules.push({
                id: module.id,
                type: module.type,
                connectedPLC: module.connectedPLC,
                baseAddress: module.baseAddress,
                points: module.type === 'DI' ? module.numberOfInputs : module.numberOfOutputs
            });
        });

        this.vfdConnections.forEach(vfd => {
            diagnostics.vfds.push({
                id: vfd.id,
                connectedPLC: vfd.connectedPLC,
                connectedMotor: vfd.connectedMotor,
                isRunning: vfd.isRunning,
                currentSpeed: vfd.currentSpeed.toFixed(1) + ' Hz'
            });
        });

        return diagnostics;
    }

    /**
     * Load ladder logic program into PLC
     */
    loadLadderProgram(program) {
        console.log('📥 Loading ladder logic program into PLC...');
        this.programMemory.set('MAIN', program);
        
        // Initialize memory areas for ladder logic
        this.memoryAreas = {
            inputs: new Map(),      // I addresses
            outputs: new Map(),     // Q addresses
            memory: new Map(),      // M addresses (internal)
            timers: new Map(),      // T addresses
            counters: new Map()     // C addresses
        };
        
        console.log(`✅ Ladder program loaded: ${program.rungs.length} rungs`);
        
        // Start PLC if not running
        if (!this.isRunning) {
            this.start();
        }
    }

    /**
     * Execute ladder logic program (called during each scan cycle)
     */
    executeLadderLogicProgram() {
        const program = this.programMemory.get('MAIN');
        if (!program || !program.rungs) return;
        
        // Execute each rung sequentially
        program.rungs.forEach((rung, idx) => {
            try {
                this.executeRung(rung, idx);
            } catch (error) {
                console.error(`Error executing rung ${idx}:`, error);
            }
        });
    }

    /**
     * Execute a single rung
     */
    executeRung(rung, rungIndex) {
        // Start with power flow TRUE (left rail is energized)
        let powerFlow = true;
        
        // Process each element left to right
        for (let elem of rung.elements) {
            switch (elem.elementType) {
                case 'contact':
                    powerFlow = this.evaluateContact(elem, powerFlow);
                    break;
                    
                case 'coil':
                    this.evaluateCoil(elem, powerFlow);
                    break;
                    
                case 'timer':
                    powerFlow = this.evaluateTimer(elem, powerFlow);
                    break;
                    
                case 'counter':
                    powerFlow = this.evaluateCounter(elem, powerFlow);
                    break;
                    
                case 'math':
                case 'compare':
                case 'logic':
                    powerFlow = this.evaluateMathLogic(elem, powerFlow);
                    break;
            }
            
            // If power flow is lost, no need to continue
            if (!powerFlow && elem.elementType !== 'coil') {
                break;
            }
        }
    }

    /**
     * Evaluate a contact element (NO, NC, etc.)
     */
    evaluateContact(element, currentPowerFlow) {
        if (!currentPowerFlow) return false;
        
        const value = this.getAddressValue(element.address);
        
        switch (element.type) {
            case 'NO_CONTACT':  // Normally Open
                return value === true;
                
            case 'NC_CONTACT':  // Normally Closed
                return value === false || value === undefined;
                
            case 'POS_TRANSITION':  // Positive edge
                const oldValue = this.previousState?.get(element.address) || false;
                this.previousState = this.previousState || new Map();
                this.previousState.set(element.address, value);
                return !oldValue && value;
                
            case 'NEG_TRANSITION':  // Negative edge
                const oldVal = this.previousState?.get(element.address) || false;
                this.previousState = this.previousState || new Map();
                this.previousState.set(element.address, value);
                return oldVal && !value;
                
            default:
                return currentPowerFlow;
        }
    }

    /**
     * Evaluate a coil element (output)
     */
    evaluateCoil(element, powerFlow) {
        switch (element.type) {
            case 'COIL':  // Normal coil
                this.setAddressValue(element.address, powerFlow);
                break;
                
            case 'NEG_COIL':  // Negated coil
                this.setAddressValue(element.address, !powerFlow);
                break;
                
            case 'SET_COIL':  // Set (latch)
                if (powerFlow) {
                    this.setAddressValue(element.address, true);
                }
                break;
                
            case 'RESET_COIL':  // Reset (unlatch)
                if (powerFlow) {
                    this.setAddressValue(element.address, false);
                }
                break;
                
            case 'POS_COIL':  // Positive pulse
                if (powerFlow) {
                    this.setAddressValue(element.address, true);
                    setTimeout(() => this.setAddressValue(element.address, false), this.scanCycle);
                }
                break;
        }
    }

    /**
     * Evaluate timer element
     */
    evaluateTimer(element, powerFlow) {
        const timerData = this.memoryAreas.timers.get(element.address) || {
            accumulated: 0,
            done: false,
            running: false
        };
        
        const preset = parseInt(element.parameters.Preset) || 100;
        
        if (powerFlow && !timerData.running) {
            timerData.running = true;
            timerData.startTime = Date.now();
        } else if (!powerFlow) {
            timerData.running = false;
            timerData.accumulated = 0;
            timerData.done = false;
        }
        
        if (timerData.running) {
            timerData.accumulated = Date.now() - timerData.startTime;
            timerData.done = timerData.accumulated >= preset;
        }
        
        this.memoryAreas.timers.set(element.address, timerData);
        return timerData.done;
    }

    /**
     * Evaluate counter element
     */
    evaluateCounter(element, powerFlow) {
        const counterData = this.memoryAreas.counters.get(element.address) || {
            accumulated: 0,
            done: false
        };
        
        const preset = parseInt(element.parameters.Preset) || 10;
        
        // Detect rising edge for count
        const prevFlow = this.previousCounterState?.get(element.address) || false;
        this.previousCounterState = this.previousCounterState || new Map();
        
        if (powerFlow && !prevFlow) {
            counterData.accumulated++;
            counterData.done = counterData.accumulated >= preset;
        }
        
        this.previousCounterState.set(element.address, powerFlow);
        this.memoryAreas.counters.set(element.address, counterData);
        return counterData.done;
    }

    /**
     * Evaluate math/logic operations
     */
    evaluateMathLogic(element, powerFlow) {
        if (!powerFlow) return false;
        
        // For now, return true to pass power flow
        // Full implementation would evaluate the actual operation
        return true;
    }

    /**
     * Get value from an address (I, Q, M, T, C)
     */
    getAddressValue(address) {
        if (!address) return false;
        
        const type = address.charAt(0);
        const addr = address.substring(1);
        
        switch (type) {
            case 'I':  // Input
                return this.memoryAreas.inputs.get(addr) || false;
            case 'Q':  // Output
                return this.memoryAreas.outputs.get(addr) || false;
            case 'M':  // Memory
                return this.memoryAreas.memory.get(addr) || false;
            case 'T':  // Timer done bit
                return this.memoryAreas.timers.get(addr)?.done || false;
            case 'C':  // Counter done bit
                return this.memoryAreas.counters.get(addr)?.done || false;
            default:
                return false;
        }
    }

    /**
     * Set value to an address
     */
    setAddressValue(address, value) {
        if (!address) return;
        
        const type = address.charAt(0);
        const addr = address.substring(1);
        
        switch (type) {
            case 'Q':  // Output
                this.memoryAreas.outputs.set(addr, value);
                // Update physical output modules
                this.updatePhysicalOutput(addr, value);
                break;
            case 'M':  // Memory
                this.memoryAreas.memory.set(addr, value);
                break;
        }
    }

    /**
     * Update physical output module based on address
     */
    updatePhysicalOutput(address, value) {
        // Parse address like "0.5" -> module 0, channel 5
        const parts = address.split('.');
        if (parts.length !== 2) return;
        
        const moduleIndex = parseInt(parts[0]);
        const channel = parseInt(parts[1]);
        
        // Find the corresponding output module
        this.plcComponents.forEach(plc => {
            if (plc.outputModules[moduleIndex]) {
                const module = plc.outputModules[moduleIndex];
                module.outputs.set(channel, value);
                console.log(`📤 Output Q:${address} = ${value}`);
            }
        });
    }
}
