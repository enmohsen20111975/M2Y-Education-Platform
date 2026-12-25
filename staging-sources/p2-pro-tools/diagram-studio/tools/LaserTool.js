/**
 * Laser Tool
 * Temporary drawing for presentations that fades after delay
 * Based on Excalidraw's laser pointer implementation
 */

import { LaserPointer } from '../features/LaserPointer.js';

export class LaserTool {
    constructor(state) {
        this.state = state;
        this.active = false;
        this.drawing = false;
        this.points = [];
        this.currentStroke = null;
        
        // Laser pointer instance
        this.laserPointer = new LaserPointer(state);
        
        // Default settings
        this.defaultSettings = {
            color: '#ff0000',
            strokeWidth: 3,
            fadeDelay: 2000,
            opacity: 0.8
        };
    }
    
    /**
     * Activate the tool
     */
    activate() {
        this.active = true;
        this.drawing = false;
        this.points = [];
        this.currentStroke = null;
    }
    
    /**
     * Deactivate the tool
     */
    deactivate() {
        this.active = false;
        this.drawing = false;
        this.points = [];
        this.currentStroke = null;
    }
    
    /**
     * Handle mouse down
     */
    onMouseDown(e, canvas) {
        if (!this.active) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        this.drawing = true;
        this.points = [{ x, y, timestamp: Date.now() }];
        
        // Create temporary stroke
        this.currentStroke = {
            id: `laser-temp-${Date.now()}`,
            type: 'laser',
            points: this.points,
            ...this.defaultSettings
        };
    }
    
    /**
     * Handle mouse move
     */
    onMouseMove(e, canvas) {
        if (!this.active || !this.drawing) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Add point to stroke
        this.points.push({ x, y, timestamp: Date.now() });
        
        if (this.currentStroke) {
            this.currentStroke.points = this.points;
        }
    }
    
    /**
     * Handle mouse up
     */
    onMouseUp(e, canvas) {
        if (!this.active || !this.drawing) return;
        
        this.drawing = false;
        
        // Only create laser stroke if we have enough points
        if (this.points.length < 2) {
            this.points = [];
            this.currentStroke = null;
            return;
        }
        
        // Add to laser pointer
        this.laserPointer.addStroke(this.points, this.defaultSettings);
        
        this.points = [];
        this.currentStroke = null;
    }
    
    /**
     * Handle touch start
     */
    onTouchStart(e, canvas) {
        if (!this.active) return;
        
        e.preventDefault();
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        this.drawing = true;
        this.points = [{ x, y, timestamp: Date.now() }];
        
        this.currentStroke = {
            id: `laser-temp-${Date.now()}`,
            type: 'laser',
            points: this.points,
            ...this.defaultSettings
        };
    }
    
    /**
     * Handle touch move
     */
    onTouchMove(e, canvas) {
        if (!this.active || !this.drawing) return;
        
        e.preventDefault();
        const touch = e.touches[0];
        const rect = canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        this.points.push({ x, y, timestamp: Date.now() });
        
        if (this.currentStroke) {
            this.currentStroke.points = this.points;
        }
    }
    
    /**
     * Handle touch end
     */
    onTouchEnd(e, canvas) {
        if (!this.active || !this.drawing) return;
        
        this.drawing = false;
        
        if (this.points.length < 2) {
            this.points = [];
            this.currentStroke = null;
            return;
        }
        
        this.laserPointer.addStroke(this.points, this.defaultSettings);
        
        this.points = [];
        this.currentStroke = null;
    }
    
    /**
     * Render the laser strokes
     */
    render(ctx) {
        // Render current stroke being drawn
        if (this.currentStroke && this.currentStroke.points.length > 1) {
            this.drawLaserStroke(ctx, this.currentStroke);
        }
        
        // Render all laser pointer strokes
        this.laserPointer.render(ctx);
    }
    
    /**
     * Draw a laser stroke
     */
    drawLaserStroke(ctx, stroke) {
        ctx.save();
        
        // Glow effect
        ctx.shadowColor = stroke.color;
        ctx.shadowBlur = 10;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;
        
        // Stroke
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = stroke.opacity;
        
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        
        for (let i = 1; i < stroke.points.length; i++) {
            ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        
        ctx.stroke();
        ctx.restore();
    }
    
    /**
     * Update laser pointer (call in animation loop)
     */
    update() {
        this.laserPointer.update();
    }
    
    /**
     * Clear all laser strokes
     */
    clear() {
        this.laserPointer.clear();
    }
    
    /**
     * Set laser settings
     */
    setSettings(settings) {
        this.defaultSettings = { ...this.defaultSettings, ...settings };
    }
    
    /**
     * Get current settings
     */
    getSettings() {
        return { ...this.defaultSettings };
    }
    
    /**
     * Set laser color
     */
    setColor(color) {
        this.defaultSettings.color = color;
    }
    
    /**
     * Set stroke width
     */
    setStrokeWidth(width) {
        this.defaultSettings.strokeWidth = Math.max(1, Math.min(10, width));
    }
    
    /**
     * Set fade delay
     */
    setFadeDelay(delay) {
        this.defaultSettings.fadeDelay = Math.max(500, Math.min(10000, delay));
        this.laserPointer.setFadeDelay(delay);
    }
    
    /**
     * Set opacity
     */
    setOpacity(opacity) {
        this.defaultSettings.opacity = Math.max(0, Math.min(1, opacity));
    }
    
    /**
     * Get available laser colors
     */
    getAvailableColors() {
        return [
            { name: 'Red', value: '#ff0000' },
            { name: 'Green', value: '#00ff00' },
            { name: 'Blue', value: '#0000ff' },
            { name: 'Yellow', value: '#ffff00' },
            { name: 'Cyan', value: '#00ffff' },
            { name: 'Magenta', value: '#ff00ff' },
            { name: 'Orange', value: '#ff8000' },
            { name: 'White', value: '#ffffff' }
        ];
    }
    
    /**
     * Get stroke bounds
     */
    getStrokeBounds(points) {
        let minX = Infinity;
        let minY = Infinity;
        let maxX = -Infinity;
        let maxY = -Infinity;
        
        for (const point of points) {
            minX = Math.min(minX, point.x);
            minY = Math.min(minY, point.y);
            maxX = Math.max(maxX, point.x);
            maxY = Math.max(maxY, point.y);
        }
        
        return {
            x: minX,
            y: minY,
            w: maxX - minX,
            h: maxY - minY,
            centerX: (minX + maxX) / 2,
            centerY: (minY + maxY) / 2
        };
    }
    
    /**
     * Get stroke length
     */
    getStrokeLength(points) {
        let length = 0;
        
        for (let i = 1; i < points.length; i++) {
            const dx = points[i].x - points[i - 1].x;
            const dy = points[i].y - points[i - 1].y;
            length += Math.sqrt(dx * dx + dy * dy);
        }
        
        return length;
    }
    
    /**
     * Optimize stroke by removing redundant points
     */
    optimizeStroke(points, tolerance = 2) {
        if (points.length < 3) return points;
        
        const optimized = [points[0]];
        
        for (let i = 1; i < points.length - 1; i++) {
            const prev = optimized[optimized.length - 1];
            const curr = points[i];
            const next = points[i + 1];
            
            // Check if current point is collinear
            const area = Math.abs(
                (next.x - prev.x) * (curr.y - prev.y) - 
                (curr.x - prev.x) * (next.y - prev.y)
            );
            
            // If not collinear or distance is significant, keep point
            const dist = Math.sqrt(
                Math.pow(curr.x - prev.x, 2) + Math.pow(curr.y - prev.y, 2)
            );
            
            if (area > tolerance || dist > tolerance * 2) {
                optimized.push(curr);
            }
        }
        
        optimized.push(points[points.length - 1]);
        return optimized;
    }
    
    /**
     * Smooth stroke using simple averaging
     */
    smoothStroke(points, passes = 1) {
        let smoothed = [...points];
        
        for (let p = 0; p < passes; p++) {
            const newPoints = [smoothed[0]];
            
            for (let i = 1; i < smoothed.length - 1; i++) {
                newPoints.push({
                    x: (smoothed[i - 1].x + smoothed[i].x + smoothed[i + 1].x) / 3,
                    y: (smoothed[i - 1].y + smoothed[i].y + smoothed[i + 1].y) / 3,
                    timestamp: smoothed[i].timestamp
                });
            }
            
            newPoints.push(smoothed[smoothed.length - 1]);
            smoothed = newPoints;
        }
        
        return smoothed;
    }
    
    /**
     * Clone stroke
     */
    clone(stroke) {
        return {
            ...stroke,
            id: `laser-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            points: stroke.points.map(p => ({ ...p }))
        };
    }
    
    /**
     * Get laser pointer stats
     */
    getStats() {
        return this.laserPointer.getStats();
    }
    
    /**
     * Get default settings
     */
    getDefaults() {
        return { ...this.defaultSettings };
    }
    
    /**
     * Set default settings
     */
    setDefaults(settings) {
        if (settings.color) this.defaultSettings.color = settings.color;
        if (settings.strokeWidth) this.defaultSettings.strokeWidth = settings.strokeWidth;
        if (settings.fadeDelay) this.defaultSettings.fadeDelay = settings.fadeDelay;
        if (settings.opacity) this.defaultSettings.opacity = settings.opacity;
    }
}
