/**
 * Grid System Module
 * Handles grid rendering and snap-to-grid functionality
 * Based on draw.io's grid system implementation
 */

export class GridSystem {
    constructor(state) {
        this.state = state;
        
        // Grid settings
        this.size = 20;
        this.enabled = true;
        this.visible = true;
        this.majorLinesEvery = 5;
        this.minorColor = '#e0e0e0';
        this.majorColor = '#cccccc';
        this.darkMinorColor = '#333333';
        this.darkMajorColor = '#555555';
        
        // Initialize from state settings
        this.init();
    }
    
    init() {
        if (this.state.settings) {
            this.size = this.state.settings.gridSize || 20;
            this.enabled = this.state.settings.snapToGrid !== false;
            this.visible = this.state.settings.showGrid !== false;
        }
    }
    
    /**
     * Snap a value to grid
     */
    snap(value) {
        if (!this.enabled) return value;
        return Math.round(value / this.size) * this.size;
    }
    
    /**
     * Snap a point to grid
     */
    snapPoint(x, y) {
        return {
            x: this.snap(x),
            y: this.snap(y)
        };
    }
    
    /**
     * Snap a rectangle to grid
     */
    snapRect(x, y, w, h) {
        return {
            x: this.snap(x),
            y: this.snap(y),
            w: this.snap(w),
            h: this.snap(h)
        };
    }
    
    /**
     * Get grid size
     */
    getSize() {
        return this.size;
    }
    
    /**
     * Set grid size
     */
    setSize(size) {
        this.size = size;
        if (this.state.settings) {
            this.state.settings.gridSize = size;
        }
    }
    
    /**
     * Enable/disable snap to grid
     */
    setEnabled(enabled) {
        this.enabled = enabled;
        if (this.state.settings) {
            this.state.settings.snapToGrid = enabled;
        }
    }
    
    /**
     * Show/hide grid
     */
    setVisible(visible) {
        this.visible = visible;
        if (this.state.settings) {
            this.state.settings.showGrid = visible;
        }
    }
    
    /**
     * Render grid on canvas
     */
    render(ctx, viewport, zoom, transform) {
        if (!this.visible) return;
        
        const isDarkMode = this.state.settings?.theme === 'dark';
        const minorColor = isDarkMode ? this.darkMinorColor : this.minorColor;
        const majorColor = isDarkMode ? this.darkMajorColor : this.majorColor;
        
        // Calculate visible area
        const startX = Math.floor((-transform.x) / (this.size * zoom)) * this.size;
        const startY = Math.floor((-transform.y) / (this.size * zoom)) * this.size;
        const endX = startX + viewport.width / zoom + this.size;
        const endY = startY + viewport.height / zoom + this.size;
        
        ctx.save();
        ctx.lineWidth = 1 / zoom;
        
        // Draw minor lines
        ctx.strokeStyle = minorColor;
        ctx.beginPath();
        
        for (let x = startX; x < endX; x += this.size) {
            ctx.moveTo(x, startY);
            ctx.lineTo(x, endY);
        }
        
        for (let y = startY; y < endY; y += this.size) {
            ctx.moveTo(startX, y);
            ctx.lineTo(endX, y);
        }
        
        ctx.stroke();
        
        // Draw major lines
        ctx.strokeStyle = majorColor;
        ctx.lineWidth = 2 / zoom;
        ctx.beginPath();
        
        const majorSize = this.size * this.majorLinesEvery;
        
        for (let x = startX; x < endX; x += majorSize) {
            ctx.moveTo(x, startY);
            ctx.lineTo(x, endY);
        }
        
        for (let y = startY; y < endY; y += majorSize) {
            ctx.moveTo(startX, y);
            ctx.lineTo(endX, y);
        }
        
        ctx.stroke();
        ctx.restore();
    }
    
    /**
     * Render grid on specific canvas (for minimap)
     */
    renderOnCanvas(canvas, bounds) {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;
        
        ctx.clearRect(0, 0, width, height);
        
        const isDarkMode = this.state.settings?.theme === 'dark';
        const minorColor = isDarkMode ? this.darkMinorColor : this.minorColor;
        const majorColor = isDarkMode ? this.darkMajorColor : this.majorColor;
        
        // Calculate scale based on bounds
        const scaleX = width / bounds.width;
        const scaleY = height / bounds.height;
        
        ctx.save();
        ctx.lineWidth = 1;
        
        // Draw minor lines
        ctx.strokeStyle = minorColor;
        ctx.beginPath();
        
        for (let x = 0; x <= width; x += this.size * scaleX) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
        }
        
        for (let y = 0; y <= height; y += this.size * scaleY) {
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
        }
        
        ctx.stroke();
        
        // Draw major lines
        ctx.strokeStyle = majorColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        const majorSize = this.size * this.majorLinesEvery;
        
        for (let x = 0; x <= width; x += majorSize * scaleX) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
        }
        
        for (let y = 0; y <= height; y += majorSize * scaleY) {
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
        }
        
        ctx.stroke();
        ctx.restore();
    }
    
    /**
     * Get grid settings
     */
    getSettings() {
        return {
            size: this.size,
            enabled: this.enabled,
            visible: this.visible,
            majorLinesEvery: this.majorLinesEvery
        };
    }
    
    /**
     * Set grid settings
     */
    setSettings(settings) {
        if (settings.size !== undefined) this.setSize(settings.size);
        if (settings.enabled !== undefined) this.setEnabled(settings.enabled);
        if (settings.visible !== undefined) this.setVisible(settings.visible);
        if (settings.majorLinesEvery !== undefined) {
            this.majorLinesEvery = settings.majorLinesEvery;
        }
    }
    
    /**
     * Calculate nearest grid point
     */
    getNearestGridPoint(x, y) {
        const gridX = Math.round(x / this.size) * this.size;
        const gridY = Math.round(y / this.size) * this.size;
        return { x: gridX, y: gridY };
    }
    
    /**
     * Check if point is on grid intersection
     */
    isOnGridIntersection(x, y, tolerance = 2) {
        const gridX = Math.round(x / this.size) * this.size;
        const gridY = Math.round(y / this.size) * this.size;
        return Math.abs(x - gridX) < tolerance && Math.abs(y - gridY) < tolerance;
    }
    
    /**
     * Get grid intersection points in bounds
     */
    getGridIntersections(bounds) {
        const points = [];
        const startX = Math.floor(bounds.x / this.size) * this.size;
        const startY = Math.floor(bounds.y / this.size) * this.size;
        const endX = Math.ceil((bounds.x + bounds.w) / this.size) * this.size;
        const endY = Math.ceil((bounds.y + bounds.h) / this.size) * this.size;
        
        for (let x = startX; x <= endX; x += this.size) {
            for (let y = startY; y <= endY; y += this.size) {
                points.push({ x, y });
            }
        }
        
        return points;
    }
    
    /**
     * Get grid color based on theme
     */
    getColors() {
        const isDarkMode = this.state.settings?.theme === 'dark';
        return {
            minor: isDarkMode ? this.darkMinorColor : this.minorColor,
            major: isDarkMode ? this.darkMajorColor : this.majorColor
        };
    }
}
