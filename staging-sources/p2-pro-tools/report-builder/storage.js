// Storage Manager - LocalStorage persistence
class StorageManager {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.storageKey = 'dashboard-builder-project';
        this.autoSaveInterval = null;
        this.autoSaveDelay = 30000; // 30 seconds
        this.lastSaved = null;
        
        this.init();
    }
    
    init() {
        this.setupAutoSave();
        this.loadProject();
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Listen for changes to trigger save
        this.dashboard.eventBus.on(window.EventTypes.COMPONENT_ADDED, () => this.scheduleAutoSave());
        this.dashboard.eventBus.on(window.EventTypes.COMPONENT_UPDATED, () => this.scheduleAutoSave());
        this.dashboard.eventBus.on(window.EventTypes.COMPONENT_DELETED, () => this.scheduleAutoSave());
        this.dashboard.eventBus.on(window.EventTypes.COMPONENT_MOVED, () => this.scheduleAutoSave());
        
        // Manual save button
        const saveBtn = document.getElementById('save-btn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveProject());
        }
        
        // Save before unload
        window.addEventListener('beforeunload', (e) => {
            this.saveProject();
        });
    }
    
    setupAutoSave() {
        // Auto-save every 30 seconds if there are changes
        this.autoSaveInterval = setInterval(() => {
            if (this.hasUnsavedChanges()) {
                this.saveProject(true); // Silent auto-save
            }
        }, this.autoSaveDelay);
    }
    
    hasUnsavedChanges() {
        // Check if current state differs from last saved state
        const currentState = this.getCurrentState();
        const savedState = this.loadFromStorage();
        
        if (!savedState) return true;
        
        return JSON.stringify(currentState) !== JSON.stringify(savedState);
    }
    
    scheduleAutoSave() {
        // Debounced auto-save
        clearTimeout(this.autoSaveTimeout);
        this.autoSaveTimeout = setTimeout(() => {
            this.saveProject(true);
        }, 2000); // Save 2 seconds after last change
    }
    
    getCurrentState() {
        const components = Array.from(this.dashboard.components.values()).map(comp => ({
            id: comp.id,
            type: comp.type,
            props: comp.props,
            data: comp.data || null
        }));
        
        // Get data bindings
        const bindings = {};
        if (this.dashboard.dataBindingManager && this.dashboard.dataBindingManager.bindings) {
            this.dashboard.dataBindingManager.bindings.forEach((binding, id) => {
                bindings[id] = {
                    sourceId: binding.sourceId,
                    mapping: binding.mapping
                };
            });
        }
        
        // Get data sources (excluding database sources - those are loaded from DB)
        const dataSources = {};
        if (this.dashboard.dataManager && this.dashboard.dataManager.dataSources) {
            this.dashboard.dataManager.dataSources.forEach((source, id) => {
                // Don't save database sources (they're reloaded from DB)
                if (source.type !== 'database' && source.type !== 'websocket' && source.type !== 'live') {
                    dataSources[id] = {
                        id: source.id,
                        name: source.name,
                        type: source.type,
                        data: source.data,
                        url: source.url || null,
                        refreshInterval: source.refreshInterval || null
                    };
                }
            });
        }
        
        return {
            version: '1.0',
            timestamp: new Date().toISOString(),
            project: {
                name: this.dashboard.projectName || 'Untitled Project',
                theme: document.body.getAttribute('data-theme') || 'light'
            },
            components: components,
            bindings: bindings,
            dataSources: dataSources,
            canvasSettings: {
                width: this.dashboard.canvas?.offsetWidth || 1200,
                height: this.dashboard.canvas?.offsetHeight || 800,
                gridSize: this.dashboard.dragDropManager?.gridSize || 8,
                snapToGrid: this.dashboard.dragDropManager?.snapToGrid || false
            }
        };
    }
    
    saveProject(silent = false) {
        try {
            const state = this.getCurrentState();
            
            // Save to localStorage
            localStorage.setItem(this.storageKey, JSON.stringify(state));
            this.lastSaved = new Date();
            
            // Update UI
            if (!silent) {
                this.showSaveStatus('saved', 'Project saved successfully');
                console.log('✅ Project saved to localStorage');
            }
            
            // Emit event
            this.dashboard.eventBus.emit(window.EventTypes.PROJECT_SAVED, { timestamp: this.lastSaved });
            
            return true;
        } catch (error) {
            console.error('❌ Failed to save project:', error);
            this.showSaveStatus('error', 'Failed to save project');
            
            // Check if quota exceeded
            if (error.name === 'QuotaExceededError') {
                alert('Storage quota exceeded. Please export your project and clear some space.');
            }
            
            return false;
        }
    }
    
    loadProject() {
        try {
            const state = this.loadFromStorage();
            
            if (!state) {
                console.log('ℹ️ No saved project found');
                return false;
            }
            
            console.log('📂 Loading project from localStorage...', state);
            
            // Clear current components
            this.dashboard.components.clear();
            if (this.dashboard.canvas) {
                this.dashboard.canvas.innerHTML = '';
            }
            
            // Restore theme
            if (state.project?.theme) {
                document.body.setAttribute('data-theme', state.project.theme);
            }
            
            // Restore project name
            if (state.project?.name) {
                this.dashboard.projectName = state.project.name;
                this.updateProjectTitle(state.project.name);
            }
            
            // Restore data sources first
            if (state.dataSources && this.dashboard.dataBindingManager) {
                Object.values(state.dataSources).forEach(source => {
                    this.dashboard.dataBindingManager.dataSources.set(source.id, source);
                    console.log(`  ✓ Restored data source: ${source.name}`);
                });
            }
            
            // Restore components
            if (state.components && Array.isArray(state.components)) {
                state.components.forEach(comp => {
                    const component = this.dashboard.addComponent(comp.type, comp.props);
                    if (component && comp.data) {
                        component.data = comp.data;
                    }
                    console.log(`  ✓ Restored component: ${comp.type} (${comp.id})`);
                });
            }
            
            // Restore data bindings
            if (state.bindings && this.dashboard.dataBindingManager) {
                Object.entries(state.bindings).forEach(([componentId, binding]) => {
                    const component = this.dashboard.components.get(componentId);
                    if (component) {
                        this.dashboard.dataBindingManager.componentBindings.set(componentId, {
                            componentId: componentId,
                            sourceId: binding.sourceId,
                            mapping: binding.mapping
                        });
                        
                        // Trigger update
                        this.dashboard.dataBindingManager.updateComponentData(componentId);
                        console.log(`  ✓ Restored binding for: ${componentId}`);
                    }
                });
            }
            
            // Restore canvas settings
            if (state.canvasSettings && this.dashboard.dragDropManager) {
                this.dashboard.dragDropManager.gridSize = state.canvasSettings.gridSize || 8;
                this.dashboard.dragDropManager.snapToGrid = state.canvasSettings.snapToGrid || false;
            }
            
            this.lastSaved = new Date(state.timestamp);
            this.showSaveStatus('saved', 'Project loaded');
            
            console.log('✅ Project loaded successfully');
            this.dashboard.eventBus.emit(window.EventTypes.PROJECT_LOADED, state);
            
            return true;
        } catch (error) {
            console.error('❌ Failed to load project:', error);
            this.showSaveStatus('error', 'Failed to load project');
            return false;
        }
    }
    
    loadFromStorage() {
        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Failed to parse stored data:', error);
            return null;
        }
    }
    
    clearProject() {
        if (confirm('Are you sure you want to clear the current project? This cannot be undone.')) {
            localStorage.removeItem(this.storageKey);
            this.dashboard.components.clear();
            if (this.dashboard.canvas) {
                this.dashboard.canvas.innerHTML = '';
            }
            this.showSaveStatus('cleared', 'Project cleared');
            console.log('🗑️ Project cleared');
            this.dashboard.eventBus.emit(window.EventTypes.PROJECT_CLEARED);
        }
    }
    
    exportProject() {
        const state = this.getCurrentState();
        const dataStr = JSON.stringify(state, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${state.project.name || 'dashboard'}-${Date.now()}.json`;
        link.click();
        
        URL.revokeObjectURL(url);
        console.log('📥 Project exported');
    }
    
    importProject(file) {
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                const state = JSON.parse(e.target.result);
                
                // Validate structure
                if (!state.version || !state.components) {
                    throw new Error('Invalid project file format');
                }
                
                // Save to localStorage
                localStorage.setItem(this.storageKey, JSON.stringify(state));
                
                // Reload
                this.loadProject();
                
                console.log('📤 Project imported successfully');
                alert('Project imported successfully!');
            } catch (error) {
                console.error('Failed to import project:', error);
                alert('Failed to import project. Please check the file format.');
            }
        };
        
        reader.readAsText(file);
    }
    
    showSaveStatus(status, message) {
        const statusIndicator = document.getElementById('save-status');
        const statusText = document.getElementById('save-status-text');
        
        if (statusIndicator) {
            statusIndicator.className = 'fas fa-circle status-indicator';
            if (status === 'saved') {
                statusIndicator.classList.add('status-success');
            } else if (status === 'error') {
                statusIndicator.classList.add('status-error');
            } else if (status === 'saving') {
                statusIndicator.classList.add('status-warning');
            }
        }
        
        if (statusText) {
            statusText.textContent = message;
        }
    }
    
    updateProjectTitle(name) {
        const titleElements = document.querySelectorAll('.project-title');
        titleElements.forEach(el => {
            el.textContent = name;
        });
    }
    
    getStorageInfo() {
        try {
            const data = localStorage.getItem(this.storageKey);
            const sizeInBytes = new Blob([data || '']).size;
            const sizeInKB = (sizeInBytes / 1024).toFixed(2);
            
            return {
                size: sizeInBytes,
                sizeFormatted: `${sizeInKB} KB`,
                lastSaved: this.lastSaved,
                componentCount: this.dashboard.components.size
            };
        } catch (error) {
            return null;
        }
    }
    
    destroy() {
        if (this.autoSaveInterval) {
            clearInterval(this.autoSaveInterval);
        }
        if (this.autoSaveTimeout) {
            clearTimeout(this.autoSaveTimeout);
        }
    }
}

// Export for use in other modules
window.StorageManager = StorageManager;
