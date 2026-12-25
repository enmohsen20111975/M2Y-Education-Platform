/**
 * Draw Tool
 * Freehand drawing with shape detection
 * Based on Excalidraw's drawing tool implementation
 */

import { ShapeDetector } from '../features/ShapeDetector.js';

export class DrawTool {
    constructor(state) {
        this.state = state;
        this.active = false;
        this.drawing = false;
        this.points = [];
        this.currentPath = null;
        
        // Shape detection
        this.shapeDetector = new ShapeDetector(state);
        this.enableShapeDetection = true;
        this.detectionThreshold = 0.7;
        
        // Drawing settings
        this.defaultSettings = {
            color: '#1f2937',
            strokeWidth: 2,
            roughness: 2,
            opacity: 1
        };
    }
    
    /**
     * Activate the tool
     */
    activate() {
        this.active = true;
        this.drawing = false;
        this.points = [];
        this.currentPath = null;
    }
    
    /**
     * Deactivate the tool
     */
    deactivate() {
        this.active = false;
        this.drawing = false;
        this.points = [];
        this.currentPath = null;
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
        this.points = [{ x, y, pressure: e.pressure || 0.5 }];
        
        // Create temporary path
        this.currentPath = {
            id: `path-temp-${Date.now()}`,
            type: 'path',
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
        
        // Add point to path
        this.points.push({ x, y, pressure: e.pressure || 0.5 });
        
        if (this.currentPath) {
            this.currentPath.points = this.points;
        }
    }
    
    /**
     * Handle mouse up
     */
    onMouseUp(e, canvas) {
        if (!this.active || !this.drawing) return;
        
        this.drawing = false;
        
        // Only create shape if we have enough points
        if (this.points.length < 3) {
            this.points = [];
            this.currentPath = null;
            return;
        }
        
        // Detect shape if enabled
        let finalShape;
        
        if (this.enableShapeDetection) {
            const detectedShape = this.shapeDetector.detectShape(this.points);
            
            if (detectedShape.confidence >= this.detectionThreshold) {
                // Convert to detected shape
                finalShape = this.convertToShape(detectedShape);
            } else {
                // Keep as path
                finalShape = this.createPath();
            }
        } else {
            // Keep as path
            finalShape = this.createPath();
        }
        
        // Add to state
        this.state.shapes.push(finalShape);
        
        // Emit event
        if (this.state.emit) {
            this.state.emit('shapeAdded', finalShape);
        }
        
        this.points = [];
        this.currentPath = null;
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
        this.points = [{ x, y, pressure: 0.5 }];
        
        this.currentPath = {
            id: `path-temp-${Date.now()}`,
            type: 'path',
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
        
        this.points.push({ x, y, pressure: 0.5 });
        
        if (this.currentPath) {
            this.currentPath.points = this.points;
        }
    }
    
    /**
     * Handle touch end
     */
    onTouchEnd(e, canvas) {
        if (!this.active || !this.drawing) return;
        
        this.drawing = false;
        
        if (this.points.length < 3) {
            this.points = [];
            this.currentPath = null;
            return;
        }
        
        let finalShape;
        
        if (this.enableShapeDetection) {
            const detectedShape = this.shapeDetector.detectShape(this.points);
            
            if (detectedShape.confidence >= this.detectionThreshold) {
                finalShape = this.convertToShape(detectedShape);
            } else {
                finalShape = this.createPath();
            }
        } else {
            finalShape = this.createPath();
        }
        
        this.state.shapes.push(finalShape);
        
        if (this.state.emit) {
            this.state.emit('shapeAdded', finalShape);
        }
        
        this.points = [];
        this.currentPath = null;
    }
    
    /**
     * Render the path being drawn
     */
    render(ctx) {
        if (this.currentPath && this.currentPath.points.length > 1) {
            this.drawPath(ctx, this.currentPath);
        }
    }
    
    /**
     * Draw a path
     */
    drawPath(ctx, path) {
        ctx.save();
        
        ctx.strokeStyle = path.color;
        ctx.lineWidth = path.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = path.opacity;
        
        ctx.beginPath();
        ctx.moveTo(path.points[0].x, path.points[0].y);
        
        for (let i = 1; i < path.points.length; i++) {
            ctx.lineTo(path.points[i].x, path.points[i].y);
        }
        
        ctx.stroke();
        ctx.restore();
    }
    
    /**
     * Create final path
     */
    createPath() {
        return {
            id: `path-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'path',
            points: [...this.points],
            ...this.defaultSettings,
            layerId: this.state.currentLayerId || null,
            zIndex: this.state.nextZIndex++
        };
    }
    
    /**
     * Convert detected shape to shape object
     */
    convertToShape(detectedShape) {
        const baseShape = {
            id: `${detectedShape.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: detectedShape.type,
            color: this.defaultSettings.color,
            strokeWidth: this.defaultSettings.strokeWidth,
            roughness: this.defaultSettings.roughness,
            opacity: this.defaultSettings.opacity,
            layerId: this.state.currentLayerId || null,
            zIndex: this.state.nextZIndex++
        };
        
        switch (detectedShape.type) {
            case 'rectangle':
                return {
                    ...baseShape,
                    x: detectedShape.x,
                    y: detectedShape.y,
                    w: detectedShape.width,
                    h: detectedShape.height,
                    rotation: 0
                };
            
            case 'circle':
                return {
                    ...baseShape,
                    x: detectedShape.centerX,
                    y: detectedShape.centerY,
                    radius: detectedShape.radius
                };
            
            case 'ellipse':
                return {
                    ...baseShape,
                    x: detectedShape.centerX,
                    y: detectedShape.centerY,
                    radiusX: detectedShape.radiusX,
                    radiusY: detectedShape.radiusY,
                    rotation: detectedShape.rotation
                };
            
            case 'line':
                return {
                    ...baseShape,
                    x: detectedShape.startX,
                    y: detectedShape.startY,
                    endX: detectedShape.endX,
                    endY: detectedShape.endY
                };
            
            case 'triangle':
                return {
                    ...baseShape,
                    points: detectedShape.points
                };
            
            default:
                return this.createPath();
        }
    }
    
    /**
     * Set drawing settings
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
     * Set drawing color
     */
    setColor(color) {
        this.defaultSettings.color = color;
    }
    
    /**
     * Set stroke width
     */
    setStrokeWidth(width) {
        this.defaultSettings.strokeWidth = Math.max(1, Math.min(20, width));
    }
    
    /**
     * Set roughness
     */
    setRoughness(roughness) {
        this.defaultSettings.roughness = Math.max(0, Math.min(5, roughness));
    }
    
    /**
     * Set opacity
     */
    setOpacity(opacity) {
        this.defaultSettings.opacity = Math.max(0, Math.min(1, opacity));
    }
    
    /**
     * Enable/disable shape detection
     */
    setShapeDetection(enabled) {
        this.enableShapeDetection = enabled;
    }
    
    /**
     * Set detection threshold
     */
    setDetectionThreshold(threshold) {
        this.detectionThreshold = Math.max(0, Math.min(1, threshold));
    }
    
    /**
     * Optimize path by removing redundant points
     */
    optimizePath(points, tolerance = 1) {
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
     * Smooth path using simple averaging
     */
    smoothPath(points, passes = 1) {
        let smoothed = [...points];
        
        for (let p = 0; p < passes; p++) {
            const newPoints = [smoothed[0]];
            
            for (let i = 1; i < smoothed.length - 1; i++) {
                newPoints.push({
                    x: (smoothed[i - 1].x + smoothed[i].x + smoothed[i + 1].x) / 3,
                    y: (smoothed[i - 1].y + smoothed[i].y + smoothed[i + 1].y) / 3,
                    pressure: smoothed[i].pressure
                });
            }
            
            newPoints.push(smoothed[smoothed.length - 1]);
            smoothed = newPoints;
        }
        
        return smoothed;
    }
    
    /**
     * Get path bounds
     */
    getPathBounds(points) {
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
     * Get path length
     */
    getPathLength(points) {
        let length = 0;
        
        for (let i = 1; i < points.length; i++) {
            const dx = points[i].x - points[i - 1].x;
            const dy = points[i].y - points[i - 1].y;
            length += Math.sqrt(dx * dx + dy * dy);
        }
        
        return length;
    }
    
    /**
     * Clone path
     */
    clone(path) {
        return {
            ...path,
            id: `path-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            points: path.points.map(p => ({ ...p }))
        };
    }
}
