/**
 * PLC Control Panel
 * User interface for monitoring and controlling PLC, I/O modules, and VFDs
 */

export class PLCControlPanel {
    constructor(plcSimulator, state) {
        this.plcSimulator = plcSimulator;
        this.state = state;
        this.panel = null;
        this.updateInterval = null;
    }

    /**
     * Show PLC control panel
     */
    show() {
        // Create panel if it doesn't exist
        if (!this.panel) {
            this.createPanel();
        }

        this.panel.style.display = 'block';
        this.startMonitoring();
    }

    /**
     * Hide PLC control panel
     */
    hide() {
        if (this.panel) {
            this.panel.style.display = 'none';
        }
        this.stopMonitoring();
    }

    /**
     * Create PLC control panel UI
     */
    createPanel() {
        this.panel = document.createElement('div');
        this.panel.id = 'plcControlPanel';
        this.panel.className = 'plc-control-panel';
        this.panel.innerHTML = `
            <div class="panel-header" style="cursor: move; user-select: none;">
                <h3><i class="fas fa-microchip"></i> PLC Control System</h3>
                <button class="close-btn" onclick="window.plcPanel.hide()">✕</button>
            </div>
            
            <div class="panel-tabs">
                <button class="tab-btn active" data-tab="plc">PLCs</button>
                <button class="tab-btn" data-tab="io">I/O Modules</button>
                <button class="tab-btn" data-tab="vfd">VFDs</button>
                <button class="tab-btn" data-tab="ladder">Ladder Logic</button>
            </div>
            
            <div class="panel-content">
                <div class="tab-content active" id="plc-tab"></div>
                <div class="tab-content" id="io-tab"></div>
                <div class="tab-content" id="vfd-tab"></div>
                <div class="tab-content" id="ladder-tab"></div>
            </div>
            
            <div class="panel-controls">
                <button id="plcStart" class="control-btn start-btn">
                    <i class="fas fa-play"></i> Start PLC
                </button>
                <button id="plcStop" class="control-btn stop-btn">
                    <i class="fas fa-stop"></i> Stop PLC
                </button>
                <button id="plcReset" class="control-btn reset-btn">
                    <i class="fas fa-redo"></i> Reset
                </button>
            </div>
        `;

        document.body.appendChild(this.panel);
        this.makeDraggable();
        this.attachEventListeners();
        this.addStyles();
    }

    /**
     * Make panel draggable
     */
    makeDraggable() {
        const header = this.panel.querySelector('.panel-header');
        let isDragging = false;
        let currentX;
        let currentY;
        let initialX;
        let initialY;

        header.addEventListener('mousedown', (e) => {
            if (e.target.classList.contains('close-btn')) return;
            
            isDragging = true;
            initialX = e.clientX - this.panel.offsetLeft;
            initialY = e.clientY - this.panel.offsetTop;
        });

        document.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            
            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;

            this.panel.style.left = currentX + 'px';
            this.panel.style.top = currentY + 'px';
            this.panel.style.right = 'auto';
        });

        document.addEventListener('mouseup', () => {
            isDragging = false;
        });
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        // Tab switching
        const tabButtons = this.panel.querySelectorAll('.tab-btn');
        tabButtons.forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Control buttons
        document.getElementById('plcStart')?.addEventListener('click', () => {
            this.plcSimulator.start();
            this.updateDisplay();
        });

        document.getElementById('plcStop')?.addEventListener('click', () => {
            this.plcSimulator.stop();
            this.updateDisplay();
        });

        document.getElementById('plcReset')?.addEventListener('click', () => {
            this.plcSimulator.stop();
            this.plcSimulator.initialize();
            this.updateDisplay();
        });
    }

    /**
     * Switch between tabs
     */
    switchTab(tabName) {
        // Update tab buttons
        this.panel.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab content
        this.panel.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabName}-tab`);
        });

        this.updateDisplay();
    }

    /**
     * Start monitoring (auto-update)
     */
    startMonitoring() {
        if (this.updateInterval) return;
        
        this.updateDisplay();
        this.updateInterval = setInterval(() => {
            this.updateDisplay();
        }, 500); // Update every 500ms
    }

    /**
     * Stop monitoring
     */
    stopMonitoring() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    /**
     * Update display with current data
     */
    updateDisplay() {
        const activeTab = this.panel.querySelector('.tab-content.active');
        if (!activeTab) return;
        
        const tabId = activeTab.id;
        
        switch(tabId) {
            case 'plc-tab':
                this.updatePLCDisplay();
                break;
            case 'io-tab':
                this.updateIODisplay();
                break;
            case 'vfd-tab':
                this.updateVFDDisplay();
                break;
            case 'ladder-tab':
                this.updateLadderDisplay();
                break;
        }
    }
    
    /**
     * Update PLC tab display
     */
    updatePLCDisplay() {
        const container = document.getElementById('plc-tab');
        if (!container) return;
        
        if (this.plcSimulator.plcComponents.size === 0) {
            container.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-info-circle"></i>
                    <p>No PLC components in circuit</p>
                    <small>Add a PLC CPU from the component library</small>
                </div>
            `;
            return;
        }
        
        let html = '<div class="plc-list">';
        
        this.plcSimulator.plcComponents.forEach((plc, id) => {
            const statusColor = plc.isRunning ? '#2ecc71' : '#e74c3c';
            const statusText = plc.isRunning ? 'RUNNING' : 'STOPPED';
            
            html += `
                <div class="plc-item">
                    <div class="plc-header">
                        <h4>${plc.id || 'PLC CPU'}</h4>
                        <span class="status-badge" style="background: ${statusColor}">${statusText}</span>
                    </div>
                    
                    <div class="plc-specs">
                        <div class="spec-row">
                            <span>CPU Family:</span>
                            <strong>${plc.cpuFamily || 'Unknown'}</strong>
                        </div>
                        <div class="spec-row">
                            <span>Processor:</span>
                            <strong>${plc.processorType || 'Unknown'}</strong>
                        </div>
                        <div class="spec-row">
                            <span>Program Memory:</span>
                            <strong>${plc.programMemory || 'Unknown'}</strong>
                        </div>
                        <div class="spec-row">
                            <span>Scan Time:</span>
                            <strong>${plc.lastScanTime.toFixed(2)} ms</strong>
                        </div>
                        <div class="spec-row">
                            <span>Scan Count:</span>
                            <strong>${plc.scanCounter}</strong>
                        </div>
                        <div class="spec-row">
                            <span>Mode:</span>
                            <strong>${plc.mode}</strong>
                        </div>
                    </div>
                    
                    <div class="io-summary">
                        <div class="io-count">
                            <i class="fas fa-sign-in-alt"></i>
                            <span>Inputs: ${plc.inputModules.length}</span>
                        </div>
                        <div class="io-count">
                            <i class="fas fa-sign-out-alt"></i>
                            <span>Outputs: ${plc.outputModules.length}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
    
    /**
     * Update I/O modules display
     */
    updateIODisplay() {
        const container = document.getElementById('io-tab');
        if (!container) return;
        
        if (this.plcSimulator.ioModules.size === 0) {
            container.innerHTML = `
                <div class="no-data">
                    <i class="fas fa-info-circle"></i>
                    <p>No I/O modules in circuit</p>
                    <small>Add I/O modules from the component library</small>
                </div>
            `;
            return;
        }
        
        let html = '<div class="io-modules-list">';
        
        this.plcSimulator.ioModules.forEach((module, id) => {
            html += `
                <div class="io-module-item">
                    <div class="module-header">
                        <h4><i class="fas fa-${module.type === 'DI' ? 'sign-in-alt' : 'sign-out-alt'}"></i> ${id}</h4>
                        <span class="module-type">${module.type}</span>
                    </div>
                    
                    <div class="module-info">
                        <div><span>Type:</span><strong>${module.type === 'DI' ? 'Digital Input' : 'Digital Output'}</strong></div>
                        <div><span>Channels:</span><strong>${module.type === 'DI' ? module.numberOfInputs : module.numberOfOutputs}</strong></div>
                        <div><span>Base Address:</span><strong>${module.type === 'DI' ? 'I:' : 'Q:'}${module.baseAddress}</strong></div>
                        <div><span>Connected to:</span><strong>${module.connectedPLC || 'None'}</strong></div>
                    </div>
                    
                    <div class="channel-states">
                        ${this.renderChannelStates(module)}
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        container.innerHTML = html;
    }
    
    /**
     * Render channel states for I/O module
     */
    renderChannelStates(module) {
        let html = '<div class="channel-grid">';
        const channels = module.type === 'DI' ? module.inputs : module.outputs;
        const count = module.type === 'DI' ? module.numberOfInputs : module.numberOfOutputs;
        
        for (let i = 0; i < Math.min(count, 16); i++) {
            const state = channels.get(i) || false;
            const stateClass = state ? 'active' : 'inactive';
            html += `
                <div class="channel-indicator ${stateClass}">
                    <span>${i}</span>
                    <div class="led"></div>
                </div>
            `;
        }
        
        html += '</div>';
        return html;
    }
    
    /**
     * Update VFD display
     */
    updateVFDDisplay() {
        const container = document.getElementById('vfd-tab');
        if (!container) return;
        
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-info-circle"></i>
                <p>VFD monitoring coming soon</p>
                <small>Variable Frequency Drive control and monitoring</small>
            </div>
        `;
    }
    
    /**
     * Update Ladder Logic display
     */
    updateLadderDisplay() {
        const container = document.getElementById('ladder-tab');
        if (!container) return;
        
        container.innerHTML = `
            <div class="no-data">
                <i class="fas fa-info-circle"></i>
                <p>Ladder logic editor coming soon</p>
                <small>Create and edit PLC ladder logic programs</small>
            </div>
        `;
    }
    
    /**
     * MISSING METHOD - now implemented
     */
    updateDisplay() {
        const activeTab = this.panel.querySelector('.tab-content.active');
        if (!activeTab) return;

        const diagnostics = this.plcSimulator.getAllDiagnostics();

        switch (activeTab.id) {
            case 'plc-tab':
                this.updatePLCTab(diagnostics);
                break;
            case 'io-tab':
                this.updateIOTab(diagnostics);
                break;
            case 'vfd-tab':
                this.updateVFDTab(diagnostics);
                break;
            case 'ladder-tab':
                this.updateLadderTab();
                break;
        }
    }

    /**
     * Update PLC tab
     */
    updatePLCTab(diagnostics) {
        const tab = document.getElementById('plc-tab');
        if (!tab) return;

        let html = `
            <div class="system-status">
                <div class="status-indicator ${diagnostics.systemStatus === 'RUNNING' ? 'running' : 'stopped'}">
                    ${diagnostics.systemStatus}
                </div>
            </div>
        `;

        if (diagnostics.plcs.length === 0) {
            html += '<p class="no-data">No PLC components found. Add a PLC_CPU to your circuit.</p>';
        } else {
            diagnostics.plcs.forEach(plc => {
                html += `
                    <div class="plc-card">
                        <h4>PLC: ${plc.id}</h4>
                        <div class="plc-info">
                            <div class="info-row">
                                <span>Mode:</span>
                                <strong class="mode-${plc.mode.toLowerCase()}">${plc.mode}</strong>
                            </div>
                            <div class="info-row">
                                <span>Status:</span>
                                <strong>${plc.isRunning ? '🟢 Running' : '🔴 Stopped'}</strong>
                            </div>
                            <div class="info-row">
                                <span>Scan Counter:</span>
                                <strong>${plc.scanCounter}</strong>
                            </div>
                            <div class="info-row">
                                <span>Cycle Time:</span>
                                <strong>${plc.cycleTime}</strong>
                            </div>
                            <div class="info-row">
                                <span>Input Modules:</span>
                                <strong>${plc.inputModules}</strong>
                            </div>
                            <div class="info-row">
                                <span>Output Modules:</span>
                                <strong>${plc.outputModules}</strong>
                            </div>
                        </div>
                        ${plc.errors.length > 0 ? `
                            <div class="plc-errors">
                                <h5>⚠️ Errors:</h5>
                                ${plc.errors.map(err => `<p class="error">${err}</p>`).join('')}
                            </div>
                        ` : ''}
                    </div>
                `;
            });
        }

        tab.innerHTML = html;
    }

    /**
     * Update I/O tab
     */
    updateIOTab(diagnostics) {
        const tab = document.getElementById('io-tab');
        if (!tab) return;

        let html = '<h4>I/O Modules</h4>';

        if (diagnostics.ioModules.length === 0) {
            html += '<p class="no-data">No I/O modules found. Add PLC_DI or PLC_DO modules.</p>';
        } else {
            diagnostics.ioModules.forEach(module => {
                html += `
                    <div class="io-card">
                        <h5>${module.type === 'DI' ? '📥 Digital Input' : '📤 Digital Output'} Module</h5>
                        <div class="io-info">
                            <div class="info-row">
                                <span>ID:</span>
                                <strong>${module.id}</strong>
                            </div>
                            <div class="info-row">
                                <span>Connected PLC:</span>
                                <strong>${module.connectedPLC || 'Not connected'}</strong>
                            </div>
                            <div class="info-row">
                                <span>Base Address:</span>
                                <strong>${module.type}:${module.baseAddress}</strong>
                            </div>
                            <div class="info-row">
                                <span>Points:</span>
                                <strong>${module.points}</strong>
                            </div>
                        </div>
                        <div class="io-points">
                            ${this.renderIOPoints(module)}
                        </div>
                    </div>
                `;
            });
        }

        tab.innerHTML = html;
    }

    /**
     * Render I/O points (visual representation)
     */
    renderIOPoints(module) {
        let html = '<div class="points-grid">';
        
        for (let i = 0; i < module.points; i++) {
            const address = module.baseAddress + i;
            const state = false; // Get actual state from PLC
            html += `
                <div class="io-point ${state ? 'active' : ''}" title="${module.type}:${address}">
                    <div class="point-led ${state ? 'on' : 'off'}"></div>
                    <div class="point-label">${i}</div>
                </div>
            `;
        }
        
        html += '</div>';
        return html;
    }

    /**
     * Update VFD tab
     */
    updateVFDTab(diagnostics) {
        const tab = document.getElementById('vfd-tab');
        if (!tab) return;

        let html = '<h4>Variable Frequency Drives</h4>';

        if (diagnostics.vfds.length === 0) {
            html += '<p class="no-data">No VFDs found. Add a VFD component and connect it to a motor.</p>';
        } else {
            diagnostics.vfds.forEach(vfd => {
                html += `
                    <div class="vfd-card">
                        <h5>⚙️ VFD: ${vfd.id}</h5>
                        <div class="vfd-info">
                            <div class="info-row">
                                <span>Connected PLC:</span>
                                <strong>${vfd.connectedPLC || 'Not connected'}</strong>
                            </div>
                            <div class="info-row">
                                <span>Connected Motor:</span>
                                <strong>${vfd.connectedMotor || 'Not connected'}</strong>
                            </div>
                            <div class="info-row">
                                <span>Status:</span>
                                <strong>${vfd.isRunning ? '🟢 Running' : '🔴 Stopped'}</strong>
                            </div>
                            <div class="info-row">
                                <span>Current Speed:</span>
                                <strong>${vfd.currentSpeed}</strong>
                            </div>
                        </div>
                        <div class="vfd-controls">
                            <button class="vfd-start-btn" onclick="window.plcPanel.startVFD('${vfd.id}')">▶️ Start</button>
                            <button class="vfd-stop-btn" onclick="window.plcPanel.stopVFD('${vfd.id}')">⏹️ Stop</button>
                        </div>
                    </div>
                `;
            });
        }

        tab.innerHTML = html;
    }

    /**
     * Update Ladder Logic tab
     */
    updateLadderTab() {
        const tab = document.getElementById('ladder-tab');
        if (!tab) return;

        tab.innerHTML = `
            <h4>Ladder Logic Editor</h4>
            <p class="info-message">
                <i class="fas fa-info-circle"></i>
                Ladder logic programming interface will be added in future update.
                Currently simulating basic motor start/stop logic.
            </p>
            <div class="ladder-example">
                <h5>Example Logic:</h5>
                <pre>
|----| I:0.0 |----( Q:0.0 )----|  Start Button → Motor Contactor
|----| I:0.1 |----(/)Q:0.0(----|  Stop Button  → Reset Motor
                </pre>
            </div>
        `;
    }

    /**
     * Add CSS styles
     */
    addStyles() {
        if (document.getElementById('plc-panel-styles')) return;

        const style = document.createElement('style');
        style.id = 'plc-panel-styles';
        style.textContent = `
            .plc-control-panel {
                position: fixed;
                top: 80px;
                right: 20px;
                width: 400px;
                max-height: 80vh;
                background: white;
                border: 1px solid #ddd;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 1000;
                display: none;
                flex-direction: column;
            }
            
            .panel-header {
                padding: 15px;
                background: #2c3e50;
                color: white;
                border-radius: 8px 8px 0 0;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }
            
            .panel-header h3 {
                margin: 0;
                font-size: 16px;
            }
            
            .close-btn {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
            }
            
            .panel-tabs {
                display: flex;
                background: #ecf0f1;
                border-bottom: 1px solid #ddd;
            }
            
            .tab-btn {
                flex: 1;
                padding: 10px;
                background: none;
                border: none;
                cursor: pointer;
                font-size: 12px;
                transition: all 0.3s;
            }
            
            .tab-btn.active {
                background: white;
                border-bottom: 2px solid #3498db;
                font-weight: bold;
            }
            
            .panel-content {
                flex: 1;
                overflow-y: auto;
                padding: 15px;
                max-height: 50vh;
            }
            
            .tab-content {
                display: none;
            }
            
            .tab-content.active {
                display: block;
            }
            
            .system-status {
                text-align: center;
                margin-bottom: 15px;
            }
            
            .status-indicator {
                display: inline-block;
                padding: 8px 20px;
                border-radius: 20px;
                font-weight: bold;
                font-size: 14px;
            }
            
            .status-indicator.running {
                background: #2ecc71;
                color: white;
            }
            
            .status-indicator.stopped {
                background: #e74c3c;
                color: white;
            }
            
            .plc-card, .io-card, .vfd-card {
                background: #f8f9fa;
                border: 1px solid #dee2e6;
                border-radius: 6px;
                padding: 12px;
                margin-bottom: 12px;
            }
            
            .plc-card h4, .io-card h5, .vfd-card h5 {
                margin: 0 0 10px 0;
                font-size: 14px;
                color: #2c3e50;
            }
            
            .plc-info, .io-info, .vfd-info {
                font-size: 12px;
            }
            
            .info-row {
                display: flex;
                justify-content: space-between;
                padding: 4px 0;
                border-bottom: 1px solid #eee;
            }
            
            .info-row:last-child {
                border-bottom: none;
            }
            
            .mode-run {
                color: #2ecc71;
            }
            
            .mode-stop {
                color: #e74c3c;
            }
            
            .points-grid {
                display: grid;
                grid-template-columns: repeat(8, 1fr);
                gap: 4px;
                margin-top: 8px;
            }
            
            .io-point {
                display: flex;
                flex-direction: column;
                align-items: center;
                padding: 4px;
                font-size: 10px;
            }
            
            .point-led {
                width: 12px;
                height: 12px;
                border-radius: 50%;
                margin-bottom: 2px;
            }
            
            .point-led.on {
                background: #2ecc71;
                box-shadow: 0 0 6px #2ecc71;
            }
            
            .point-led.off {
                background: #95a5a6;
            }
            
            .panel-controls {
                padding: 12px;
                background: #f8f9fa;
                border-top: 1px solid #ddd;
                display: flex;
                gap: 8px;
                border-radius: 0 0 8px 8px;
            }
            
            .control-btn {
                flex: 1;
                padding: 10px;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
                font-weight: bold;
                transition: all 0.3s;
            }
            
            .start-btn {
                background: #2ecc71;
                color: white;
            }
            
            .start-btn:hover {
                background: #27ae60;
            }
            
            .stop-btn {
                background: #e74c3c;
                color: white;
            }
            
            .stop-btn:hover {
                background: #c0392b;
            }
            
            .reset-btn {
                background: #95a5a6;
                color: white;
            }
            
            .reset-btn:hover {
                background: #7f8c8d;
            }
            
            .no-data {
                text-align: center;
                color: #7f8c8d;
                padding: 20px;
                font-size: 13px;
            }
            
            .info-message {
                background: #e8f4f8;
                border-left: 4px solid #3498db;
                padding: 12px;
                margin: 12px 0;
                font-size: 12px;
            }
            
            .ladder-example {
                background: #2c3e50;
                color: #2ecc71;
                padding: 12px;
                border-radius: 4px;
                margin-top: 12px;
            }
            
            .ladder-example h5 {
                color: white;
                margin-top: 0;
            }
            
            .ladder-example pre {
                margin: 8px 0 0 0;
                font-family: 'Courier New', monospace;
                font-size: 11px;
            }
        `;

        document.head.appendChild(style);
    }
}
