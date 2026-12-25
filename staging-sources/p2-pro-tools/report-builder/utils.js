// Utility Functions and Constants

// Event Types Constants
window.EventTypes = {
    COMPONENT_ADDED: 'component:added',
    COMPONENT_REMOVED: 'component:removed',
    COMPONENT_UPDATED: 'component:updated',
    COMPONENT_DELETED: 'component:deleted',
    COMPONENT_SELECTED: 'component:selected',
    COMPONENT_MOVED: 'component:moved',
    COMPONENT_RESIZED: 'component:resized',
    COMPONENT_CLONED: 'component:cloned',
    
    THEME_CHANGED: 'theme:changed',
    CANVAS_ZOOM_CHANGED: 'canvas:zoomChanged',
    CANVAS_GRID_TOGGLED: 'canvas:gridToggled',
    
    EXPORT_STARTED: 'export:started',
    EXPORT_COMPLETED: 'export:completed',
    EXPORT_FAILED: 'export:failed',
    
    SAVE_STARTED: 'save:started',
    SAVE_COMPLETED: 'save:completed',
    SAVE_FAILED: 'save:failed',
    
    PROJECT_SAVED: 'project:saved',
    PROJECT_LOADED: 'project:loaded',
    PROJECT_CLEARED: 'project:cleared',
    
    HISTORY_UNDO: 'history:undo',
    HISTORY_REDO: 'history:redo',
    
    CANVAS_EXPORTED: 'canvas:exported',
    CANVAS_SAVED: 'canvas:saved',
    CANVAS_LOADED: 'canvas:loaded'
};

// Configuration Utilities
window.ConfigUtils = {
    // Get component template by type
    getComponentTemplate(type) {
        if (!window.AppConfig) return null;
        
        const templates = window.AppConfig.componentTemplates;
        if (!templates) return null;
        
        // Search through all categories
        for (const category in templates) {
            if (templates[category][type]) {
                return templates[category][type];
            }
        }
        
        return null;
    },
    
    // Get default size for component type
    getDefaultSize(type) {
        const template = this.getComponentTemplate(type);
        if (template && template.defaultProps) {
            return {
                width: template.defaultProps.width || window.AppConfig.components.defaultSize.width,
                height: template.defaultProps.height || window.AppConfig.components.defaultSize.height
            };
        }
        
        return window.AppConfig.components.defaultSize;
    },
    
    // Validate component size
    validateSize(type, width, height) {
        const minSizes = window.AppConfig.components.minSize;
        const maxSize = window.AppConfig.components.maxSize;
        
        let minWidth = minSizes[type]?.width || minSizes.chart?.width || 200;
        let minHeight = minSizes[type]?.height || minSizes.chart?.height || 150;
        
        return {
            width: Math.max(minWidth, Math.min(width, maxSize.width)),
            height: Math.max(minHeight, Math.min(height, maxSize.height))
        };
    },
    
    // Get all component types
    getAllComponentTypes() {
        const templates = window.AppConfig.componentTemplates;
        const types = [];
        
        for (const category in templates) {
            for (const type in templates[category]) {
                types.push({
                    type,
                    category,
                    ...templates[category][type]
                });
            }
        }
        
        return types;
    },
    
    // Get components by category
    getComponentsByCategory(category) {
        const templates = window.AppConfig.componentTemplates;
        if (!templates[category]) return [];
        
        const components = [];
        for (const type in templates[category]) {
            components.push({
                type,
                ...templates[category][type]
            });
        }
        
        return components;
    }
};

// Generic Utilities
window.GeneralUtils = {
    // Debounce function
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    // Throttle function
    throttle(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    },
    
    // Generate unique ID
    generateId(prefix = 'id') {
        return prefix + '_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    },
    
    // Deep clone object
    deepClone(obj) {
        if (obj === null || typeof obj !== 'object') return obj;
        if (obj instanceof Date) return new Date(obj.getTime());
        if (obj instanceof Array) return obj.map(item => this.deepClone(item));
        if (typeof obj === 'object') {
            const clonedObj = {};
            for (const key in obj) {
                if (obj.hasOwnProperty(key)) {
                    clonedObj[key] = this.deepClone(obj[key]);
                }
            }
            return clonedObj;
        }
        return obj;
    },
    
    // Check if two rectangles overlap
    rectanglesOverlap(rect1, rect2) {
        return !(
            rect1.x + rect1.width <= rect2.x ||
            rect2.x + rect2.width <= rect1.x ||
            rect1.y + rect1.height <= rect2.y ||
            rect2.y + rect2.height <= rect1.y
        );
    },
    
    // Get distance between two points
    distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },
    
    // Check if point is inside rectangle
    pointInRect(x, y, rect) {
        return x >= rect.x && x <= rect.x + rect.width &&
               y >= rect.y && y <= rect.y + rect.height;
    },
    
    // Format number with proper locale
    formatNumber(num, options = {}) {
        return new Intl.NumberFormat('en-US', options).format(num);
    },
    
    // Format currency
    formatCurrency(amount, currency = 'USD') {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency
        }).format(amount);
    },
    
    // Format percentage
    formatPercentage(value, decimals = 1) {
        return `${value.toFixed(decimals)}%`;
    },
    
    // Download file
    downloadFile(data, filename, type = 'application/json') {
        const blob = new Blob([data], { type });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    },
    
    // Read file
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsText(file);
        });
    },
    
    // Get device pixel ratio
    getDevicePixelRatio() {
        return window.devicePixelRatio || 1;
    },
    
    // Check if mobile device
    isMobile() {
        return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    },
    
    // Get mouse position relative to element
    getRelativeMousePosition(event, element) {
        const rect = element.getBoundingClientRect();
        return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top
        };
    },
    
    // Clamp value between min and max
    clamp(value, min, max) {
        return Math.min(Math.max(value, min), max);
    },
    
    // Snap value to grid
    snapToGrid(value, gridSize) {
        return Math.round(value / gridSize) * gridSize;
    },
    
    // Check if object is empty
    isEmpty(obj) {
        return Object.keys(obj).length === 0;
    },
    
    // Convert string to camelCase
    toCamelCase(str) {
        return str.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => {
            return index === 0 ? word.toLowerCase() : word.toUpperCase();
        }).replace(/\s+/g, '');
    },
    
    // Convert string to kebab-case
    toKebabCase(str) {
        return str.replace(/([a-z0-9]|(?=[A-Z]))([A-Z])/g, '$1-$2').toLowerCase();
    },
    
    // Validate hex color
    isValidHexColor(color) {
        return /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(color);
    },
    
    // Convert hex to rgba
    hexToRgba(hex, alpha = 1) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        if (!result) return null;
        
        return `rgba(${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}, ${alpha})`;
    },
    
    // Get contrast color (black or white) for given color
    getContrastColor(hexColor) {
        const r = parseInt(hexColor.slice(1, 3), 16);
        const g = parseInt(hexColor.slice(3, 5), 16);
        const b = parseInt(hexColor.slice(5, 7), 16);
        
        // Perceived brightness
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        return brightness > 128 ? '#000000' : '#ffffff';
    }
};

// Canvas Utilities
window.CanvasUtils = {
    // Get canvas bounds with all components
    getComponentsBounds(components) {
        if (!components || components.length === 0) {
            return { x: 0, y: 0, width: 0, height: 0 };
        }
        
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        
        components.forEach(comp => {
            minX = Math.min(minX, comp.x);
            minY = Math.min(minY, comp.y);
            maxX = Math.max(maxX, comp.x + comp.width);
            maxY = Math.max(maxY, comp.y + comp.height);
        });
        
        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY
        };
    },
    
    // Check if component fits in canvas
    fitsInCanvas(component, canvasWidth, canvasHeight) {
        return component.x >= 0 && component.y >= 0 &&
               component.x + component.width <= canvasWidth &&
               component.y + component.height <= canvasHeight;
    },
    
    // Get canvas coordinates from mouse event
    getCanvasCoordinates(event, canvas, zoom = 1) {
        const rect = canvas.getBoundingClientRect();
        const relativeX = (event.clientX - rect.left) / zoom;
        const relativeY = (event.clientY - rect.top) / zoom;
        
        return {
            x: relativeX,
            y: relativeY
        };
    },
    
    // Apply zoom to canvas
    applyZoom(canvas, zoom, centerX = null, centerY = null) {
        canvas.style.transformOrigin = centerX !== null && centerY !== null 
            ? `${centerX}px ${centerY}px` 
            : 'center';
        canvas.style.transform = `scale(${zoom})`;
    },
    
    // Get zoom level that fits components in canvas
    getFitZoom(components, canvasWidth, canvasHeight, padding = 20) {
        if (!components || components.length === 0) return 1;
        
        const bounds = this.getComponentsBounds(components);
        const scaleX = (canvasWidth - padding * 2) / bounds.width;
        const scaleY = (canvasHeight - padding * 2) / bounds.height;
        
        return Math.min(scaleX, scaleY, 1); // Don't zoom in beyond 100%
    }
};

// Storage Utilities
window.StorageUtils = {
    // Save to localStorage with error handling
    save(key, data) {
        try {
            const serialized = JSON.stringify(data);
            localStorage.setItem(key, serialized);
            return true;
        } catch (error) {
            console.error('Failed to save to localStorage:', error);
            return false;
        }
    },
    
    // Load from localStorage with error handling
    load(key, defaultValue = null) {
        try {
            const serialized = localStorage.getItem(key);
            if (serialized === null) return defaultValue;
            return JSON.parse(serialized);
        } catch (error) {
            console.error('Failed to load from localStorage:', error);
            return defaultValue;
        }
    },
    
    // Remove from localStorage
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Failed to remove from localStorage:', error);
            return false;
        }
    },
    
    // Check if key exists
    exists(key) {
        return localStorage.getItem(key) !== null;
    },
    
    // Get all keys with prefix
    getKeysWithPrefix(prefix) {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(prefix)) {
                keys.push(key);
            }
        }
        return keys;
    }
};

// Event Bus Class for pub/sub pattern
class EventBus {
    constructor() {
        this.events = new Map();
    }
    
    // Subscribe to an event
    on(event, callback) {
        if (!this.events.has(event)) {
            this.events.set(event, []);
        }
        this.events.get(event).push(callback);
        
        // Return unsubscribe function
        return () => {
            this.off(event, callback);
        };
    }
    
    // Unsubscribe from an event
    off(event, callback) {
        if (this.events.has(event)) {
            const callbacks = this.events.get(event);
            const index = callbacks.indexOf(callback);
            if (index > -1) {
                callbacks.splice(index, 1);
            }
            
            // Clean up empty event arrays
            if (callbacks.length === 0) {
                this.events.delete(event);
            }
        }
    }
    
    // Emit an event
    emit(event, data) {
        if (this.events.has(event)) {
            this.events.get(event).forEach(callback => {
                try {
                    callback(data);
                } catch (error) {
                    console.error(`Error in event listener for ${event}:`, error);
                }
            });
        }
    }
    
    // Remove all listeners for an event
    removeAllListeners(event) {
        if (event) {
            this.events.delete(event);
        } else {
            this.events.clear();
        }
    }
    
    // Get listener count for an event
    listenerCount(event) {
        return this.events.has(event) ? this.events.get(event).length : 0;
    }
}

// History Manager Class for undo/redo functionality
class HistoryManager {
    constructor() {
        this.undoStack = [];
        this.redoStack = [];
        this.maxHistorySize = 50;
        this.currentState = null;
    }
    
    // Add action (compatibility method)
    addAction(action) {
        this.saveState(action, action.type || 'Change');
    }
    
    // Save current state
    saveState(state, description = 'Change') {
        // Remove future states if we're not at the end of the history
        if (this.redoStack.length > 0) {
            this.redoStack = [];
        }
        
        // Add current state to undo stack
        this.undoStack.push({
            state: JSON.parse(JSON.stringify(state)),
            description,
            timestamp: Date.now()
        });
        
        // Limit history size
        if (this.undoStack.length > this.maxHistorySize) {
            this.undoStack.shift();
        }
        
        // Update current state
        this.currentState = JSON.parse(JSON.stringify(state));
    }
    
    // Undo last action
    undo() {
        if (this.undoStack.length > 0) {
            const currentState = this.currentState;
            const previousState = this.undoStack.pop();
            
            // Move current state to redo stack
            this.redoStack.push({
                state: currentState,
                description: 'Undo',
                timestamp: Date.now()
            });
            
            // Update current state
            this.currentState = previousState.state;
            
            return this.currentState;
        }
        return null;
    }
    
    // Redo last undone action
    redo() {
        if (this.redoStack.length > 0) {
            const currentState = this.currentState;
            const nextState = this.redoStack.pop();
            
            // Move current state to undo stack
            this.undoStack.push({
                state: currentState,
                description: 'Redo',
                timestamp: Date.now()
            });
            
            // Update current state
            this.currentState = nextState.state;
            
            return this.currentState;
        }
        return null;
    }
    
    // Check if undo is available
    canUndo() {
        return this.undoStack.length > 0;
    }
    
    // Check if redo is available
    canRedo() {
        return this.redoStack.length > 0;
    }
    
    // Clear all history
    clear() {
        this.undoStack = [];
        this.redoStack = [];
        this.currentState = null;
    }
    
    // Get history size
    getHistorySize() {
        return {
            undo: this.undoStack.length,
            redo: this.redoStack.length
        };
    }
}

// Export the utilities for global use
window.DashboardBuilderUtils = {
    EventTypes,
    ConfigUtils,
    GeneralUtils,
    CanvasUtils,
    StorageUtils,
    EventBus,
    HistoryManager
};

// Make EventBus and HistoryManager available globally
window.EventBus = EventBus;
window.HistoryManager = HistoryManager;