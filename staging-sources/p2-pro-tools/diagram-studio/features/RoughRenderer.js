/**
 * Rough Renderer Module
 * Handles hand-drawn/sketchy rendering style
 * Based on Excalidraw's rough.js implementation
 */

export class RoughRenderer {
    constructor(roughness = 2) {
        this.roughness = roughness;
        this.maxOffset = roughness;
        this.seed = Math.random() * 10000;
    }
    
    /**
     * Set roughness level (0-5)
     */
    setRoughness(roughness) {
        this.roughness = Math.max(0, Math.min(5, roughness));
        this.maxOffset = this.roughness;
    }
    
    /**
     * Draw a rough rectangle
     */
    drawRoughRect(ctx, x, y, w, h, options = {}) {
        const points = this.generateRoughRect(x, y, w, h);
        this.drawRoughPath(ctx, points, options);
    }
    
    /**
     * Draw a rough circle
     */
    drawRoughCircle(ctx, cx, cy, rx, ry, options = {}) {
        const points = this.generateRoughEllipse(cx, cy, rx, ry);
        this.drawRoughPath(ctx, points, options);
    }
    
    /**
     * Draw a rough line
     */
    drawRoughLine(ctx, x1, y1, x2, y2, options = {}) {
        const points = this.generateRoughLine(x1, y1, x2, y2);
        this.drawRoughPath(ctx, points, options);
    }
    
    /**
     * Draw a rough polygon
     */
    drawRoughPolygon(ctx, points, options = {}) {
        const roughPoints = this.generateRoughPolygon(points);
        this.drawRoughPath(ctx, roughPoints, options);
    }
    
    /**
     * Generate rough rectangle points
     */
    generateRoughRect(x, y, w, h) {
        return [
            { x: x + this.randomOffset(), y: y + this.randomOffset() },
            { x: x + w + this.randomOffset(), y: y + this.randomOffset() },
            { x: x + w + this.randomOffset(), y: y + h + this.randomOffset() },
            { x: x + this.randomOffset(), y: y + h + this.randomOffset() }
        ];
    }
    
    /**
     * Generate rough ellipse points
     */
    generateRoughEllipse(cx, cy, rx, ry) {
        const points = [];
        const segments = 32;
        
        for (let i = 0; i < segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const x = cx + rx * Math.cos(angle) + this.randomOffset();
            const y = cy + ry * Math.sin(angle) + this.randomOffset();
            points.push({ x, y });
        }
        
        return points;
    }
    
    /**
     * Generate rough line points
     */
    generateRoughLine(x1, y1, x2, y2) {
        const segments = 3;
        const points = [];
        
        for (let i = 0; i <= segments; i++) {
            const t = i / segments;
            const x = x1 + (x2 - x1) * t + this.randomOffset();
            const y = y1 + (y2 - y1) * t + this.randomOffset();
            points.push({ x, y });
        }
        
        return points;
    }
    
    /**
     * Generate rough polygon points
     */
    generateRoughPolygon(originalPoints) {
        const roughPoints = [];
        
        originalPoints.forEach((point, index) => {
            const nextIndex = (index + 1) % originalPoints.length;
            const midX = (point.x + originalPoints[nextIndex].x) / 2;
            const midY = (point.y + originalPoints[nextIndex].y) / 2;
            
            // Add original point with offset
            roughPoints.push({
                x: point.x + this.randomOffset(),
                y: point.y + this.randomOffset()
            });
            
            // Add midpoint with offset for more roughness
            roughPoints.push({
                x: midX + this.randomOffset(),
                y: midY + this.randomOffset()
            });
        });
        
        return roughPoints;
    }
    
    /**
     * Draw a rough path
     */
    drawRoughPath(ctx, points, options = {}) {
        ctx.save();
        
        // Apply styles
        ctx.strokeStyle = options.stroke || '#000000';
        ctx.fillStyle = options.fill || 'transparent';
        ctx.lineWidth = options.lineWidth || 2;
        ctx.lineCap = options.lineCap || 'round';
        ctx.lineJoin = options.lineJoin || 'round';
        ctx.globalAlpha = options.opacity !== undefined ? options.opacity : 1;
        
        // Draw fill if specified
        if (options.fill && options.fill !== 'transparent') {
            ctx.beginPath();
            ctx.moveTo(points[0].x, points[0].y);
            for (let i = 1; i < points.length; i++) {
                ctx.lineTo(points[i].x, points[i].y);
            }
            ctx.closePath();
            ctx.fill();
        }
        
        // Draw stroke
        if (options.stroke !== false) {
            // Draw multiple strokes for sketchy effect
            const strokeCount = options.strokeCount || 2;
            
            for (let s = 0; s < strokeCount; s++) {
                ctx.beginPath();
                ctx.globalAlpha = (1 - s * 0.3) * (options.opacity !== undefined ? options.opacity : 1);
                
                ctx.moveTo(points[0].x, points[0].y);
                for (let i = 1; i < points.length; i++) {
                    // Add slight offset for each stroke
                    const offsetX = (Math.random() - 0.5) * 2;
                    const offsetY = (Math.random() - 0.5) * 2;
                    ctx.lineTo(points[i].x + offsetX, points[i].y + offsetY);
                }
                
                ctx.stroke();
            }
        }
        
        ctx.restore();
    }
    
    /**
     * Draw a rough diamond
     */
    drawRoughDiamond(ctx, x, y, w, h, options = {}) {
        const cx = x + w / 2;
        const cy = y + h / 2;
        
        const points = [
            { x: cx + this.randomOffset(), y: y + this.randomOffset() },
            { x: x + w + this.randomOffset(), y: cy + this.randomOffset() },
            { x: cx + this.randomOffset(), y: y + h + this.randomOffset() },
            { x: x + this.randomOffset(), y: cy + this.randomOffset() }
        ];
        
        this.drawRoughPath(ctx, points, options);
    }
    
    /**
     * Draw a rough triangle
     */
    drawRoughTriangle(ctx, x, y, w, h, options = {}) {
        const cx = x + w / 2;
        
        const points = [
            { x: cx + this.randomOffset(), y: y + this.randomOffset() },
            { x: x + w + this.randomOffset(), y: y + h + this.randomOffset() },
            { x: x + this.randomOffset(), y: y + h + this.randomOffset() }
        ];
        
        this.drawRoughPath(ctx, points, options);
    }
    
    /**
     * Draw a rough hexagon
     */
    drawRoughHexagon(ctx, x, y, w, h, options = {}) {
        const cx = x + w / 2;
        const cy = y + h / 2;
        const r = Math.min(w, h) / 2;
        
        const points = [];
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI / 3) * i - Math.PI / 2;
            points.push({
                x: cx + r * Math.cos(angle) + this.randomOffset(),
                y: cy + r * Math.sin(angle) + this.randomOffset()
            });
        }
        
        this.drawRoughPath(ctx, points, options);
    }
    
    /**
     * Draw a rough star
     */
    drawRoughStar(ctx, x, y, w, h, options = {}) {
        const cx = x + w / 2;
        const cy = y + h / 2;
        const outerR = Math.min(w, h) / 2;
        const innerR = outerR / 2;
        const points = 5;
        
        const roughPoints = [];
        for (let i = 0; i < points * 2; i++) {
            const angle = (Math.PI / points) * i - Math.PI / 2;
            const radius = i % 2 === 0 ? outerR : innerR;
            roughPoints.push({
                x: cx + radius * Math.cos(angle) + this.randomOffset(),
                y: cy + radius * Math.sin(angle) + this.randomOffset()
            });
        }
        
        this.drawRoughPath(ctx, roughPoints, options);
    }
    
    /**
     * Draw a rough parallelogram
     */
    drawRoughParallelogram(ctx, x, y, w, h, options = {}) {
        const offset = w * 0.2;
        
        const points = [
            { x: x + offset + this.randomOffset(), y: y + this.randomOffset() },
            { x: x + w + this.randomOffset(), y: y + this.randomOffset() },
            { x: x + w - offset + this.randomOffset(), y: y + h + this.randomOffset() },
            { x: x + this.randomOffset(), y: y + h + this.randomOffset() }
        ];
        
        this.drawRoughPath(ctx, points, options);
    }
    
    /**
     * Generate random offset
     */
    randomOffset() {
        return (Math.random() - 0.5) * this.maxOffset * 2;
    }
    
    /**
     * Seeded random for consistent roughness
     */
    seededRandom() {
        this.seed = (this.seed * 9301 + 49297) % 233280;
        return this.seed / 233280;
    }
    
    /**
     * Reset seed for new rendering
     */
    resetSeed() {
        this.seed = Math.random() * 10000;
    }
    
    /**
     * Check if rough rendering is enabled
     */
    isRoughMode() {
        return this.roughness > 0;
    }
    
    /**
     * Get current roughness
     */
    getRoughness() {
        return this.roughness;
    }
    
    /**
     * Apply rough effect to any shape
     */
    applyToShape(ctx, shape, options = {}) {
        const shapeOptions = {
            stroke: shape.stroke || '#000000',
            fill: shape.fill || shape.color || '#ffffff',
            lineWidth: shape.lineWidth || shape.strokeWidth || 2,
            opacity: shape.opacity !== undefined ? shape.opacity : 1,
            ...options
        };
        
        switch (shape.type) {
            case 'rect':
            case 'process':
                this.drawRoughRect(ctx, shape.x, shape.y, shape.w, shape.h, shapeOptions);
                break;
            case 'circle':
            case 'usecase':
                this.drawRoughCircle(ctx, shape.x + shape.w / 2, shape.y + shape.h / 2, 
                                      shape.w / 2, shape.h / 2, shapeOptions);
                break;
            case 'diamond':
            case 'decision':
                this.drawRoughDiamond(ctx, shape.x, shape.y, shape.w, shape.h, shapeOptions);
                break;
            case 'triangle':
                this.drawRoughTriangle(ctx, shape.x, shape.y, shape.w, shape.h, shapeOptions);
                break;
            case 'hexagon':
                this.drawRoughHexagon(ctx, shape.x, shape.y, shape.w, shape.h, shapeOptions);
                break;
            case 'star':
                this.drawRoughStar(ctx, shape.x, shape.y, shape.w, shape.h, shapeOptions);
                break;
            case 'parallelogram':
            case 'data':
                this.drawRoughParallelogram(ctx, shape.x, shape.y, shape.w, shape.h, shapeOptions);
                break;
            default:
                // Default to rectangle
                this.drawRoughRect(ctx, shape.x, shape.y, shape.w, shape.h, shapeOptions);
        }
    }
}
