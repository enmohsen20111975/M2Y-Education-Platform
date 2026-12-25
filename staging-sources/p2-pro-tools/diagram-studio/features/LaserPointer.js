/**
 * Laser Pointer Module
 * Temporary drawing that fades after delay
 * Based on Excalidraw's laser pointer implementation
 */

export class LaserPointer {
    constructor(state) {
        this.state = state;
        this.strokes = [];
        this.fadeDelay = 2000; // 2 seconds
        this.color = '#ff0000';
        this.lineWidth = 3;
        this.lineCap = 'round';
        this.lineJoin = 'round';
        this.lastUpdate = Date.now();
    }
    
    /**
     * Set fade delay in milliseconds
     */
    setFadeDelay(delay) {
        this.fadeDelay = Math.max(500, Math.min(10000, delay));
    }
    
    /**
     * Set laser color
     */
    setColor(color) {
        this.color = color;
    }
    
    /**
     * Set line width
     */
    setLineWidth(width) {
        this.lineWidth = Math.max(1, Math.min(10, width));
    }
    
    /**
     * Add a new stroke
     */
    addStroke(points) {
        if (!points || points.length < 2) return;
        
        this.strokes.push({
            points: points.map(p => ({ x: p.x, y: p.y })),
            timestamp: Date.now(),
            opacity: 1
        });
        
        this.lastUpdate = Date.now();
    }
    
    /**
     * Add point to current stroke
     */
    addPoint(point) {
        const currentStroke = this.strokes[this.strokes.length - 1];
        
        if (currentStroke) {
            currentStroke.points.push({ x: point.x, y: point.y });
        } else {
            // Start new stroke
            this.strokes.push({
                points: [{ x: point.x, y: point.y }],
                timestamp: Date.now(),
                opacity: 1
            });
        }
        
        this.lastUpdate = Date.now();
    }
    
    /**
     * Update all strokes (fade out old ones)
     */
    update() {
        const now = Date.now();
        const delta = now - this.lastUpdate;
        
        // Only update if enough time passed
        if (delta < 16) return; // ~60fps
        
        this.strokes = this.strokes.filter(stroke => {
            const age = now - stroke.timestamp;
            stroke.opacity = Math.max(0, 1 - age / this.fadeDelay);
            return stroke.opacity > 0;
        });
        
        this.lastUpdate = now;
    }
    
    /**
     * Render all laser strokes
     */
    render(ctx, transform) {
        if (this.strokes.length === 0) return;
        
        ctx.save();
        
        // Apply transform
        ctx.translate(transform.x, transform.y);
        ctx.scale(transform.k, transform.k);
        
        // Render each stroke
        this.strokes.forEach(stroke => {
            this.renderStroke(ctx, stroke);
        });
        
        ctx.restore();
    }
    
    /**
     * Render a single stroke
     */
    renderStroke(ctx, stroke) {
        if (stroke.points.length < 2) return;
        
        ctx.save();
        
        // Set styles
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.lineWidth;
        ctx.lineCap = this.lineCap;
        ctx.lineJoin = this.lineJoin;
        ctx.globalAlpha = stroke.opacity;
        
        // Draw stroke
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        
        for (let i = 1; i < stroke.points.length; i++) {
            ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        
        ctx.stroke();
        
        // Add glow effect
        if (stroke.opacity > 0.5) {
            ctx.globalAlpha = stroke.opacity * 0.3;
            ctx.lineWidth = this.lineWidth * 3;
            ctx.stroke();
        }
        
        ctx.restore();
    }
    
    /**
     * Clear all strokes
     */
    clear() {
        this.strokes = [];
    }
    
    /**
     * Get stroke count
     */
    getStrokeCount() {
        return this.strokes.length;
    }
    
    /**
     * Get all strokes
     */
    getStrokes() {
        return this.strokes;
    }
    
    /**
     * Check if there are active strokes
     */
    hasActiveStrokes() {
        return this.strokes.some(stroke => stroke.opacity > 0.1);
    }
    
    /**
     * Get settings
     */
    getSettings() {
        return {
            fadeDelay: this.fadeDelay,
            color: this.color,
            lineWidth: this.lineWidth,
            lineCap: this.lineCap,
            lineJoin: this.lineJoin
        };
    }
    
    /**
     * Set settings
     */
    setSettings(settings) {
        if (settings.fadeDelay !== undefined) this.setFadeDelay(settings.fadeDelay);
        if (settings.color !== undefined) this.setColor(settings.color);
        if (settings.lineWidth !== undefined) this.setLineWidth(settings.lineWidth);
        if (settings.lineCap !== undefined) this.lineCap = settings.lineCap;
        if (settings.lineJoin !== undefined) this.lineJoin = settings.lineJoin;
    }
    
    /**
     * Export strokes for serialization
     */
    exportStrokes() {
        return this.strokes.map(stroke => ({
            points: stroke.points,
            timestamp: stroke.timestamp
        }));
    }
    
    /**
     * Import strokes from serialization
     */
    importStrokes(strokesData) {
        this.strokes = strokesData.map(data => ({
            points: data.points,
            timestamp: data.timestamp || Date.now(),
            opacity: 1
        }));
    }
    
    /**
     * Get estimated memory usage
     */
    getMemoryUsage() {
        const pointsCount = this.strokes.reduce((sum, stroke) => sum + stroke.points.length, 0);
        // Each point: x, y, timestamp (3 numbers) ~ 24 bytes
        return pointsCount * 24;
    }
    
    /**
     * Optimize by removing very old strokes
     */
    optimize() {
        const now = Date.now();
        const before = this.strokes.length;
        
        this.strokes = this.strokes.filter(stroke => {
            const age = now - stroke.timestamp;
            return age < this.fadeDelay * 2; // Keep strokes for 2x fade delay
        });
        
        const after = this.strokes.length;
        return before - after;
    }
}
