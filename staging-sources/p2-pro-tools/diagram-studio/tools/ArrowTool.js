/**
 * Arrow Tool
 * Draw arrows and lines with customizable endpoints
 * Based on tldraw's arrow tool implementation
 */

export class ArrowTool {
    constructor(state) {
        this.state = state;
        this.active = false;
        this.drawing = false;
        this.startX = 0;
        this.startY = 0;
        this.currentX = 0;
        this.currentY = 0;
        this.currentArrow = null;
        
        // Default arrow settings
        this.defaultSettings = {
            color: '#1f2937',
            strokeWidth: 2,
            startStyle: 'none', // none, circle, square, diamond
            endStyle: 'arrow', // none, arrow, circle, square, diamond
            size: 12,
            curved: false,
            dashArray: []
        };
    }
    
    /**
     * Activate the tool
     */
    activate() {
        this.active = true;
        this.drawing = false;
        this.currentArrow = null;
    }
    
    /**
     * Deactivate the tool
     */
    deactivate() {
        this.active = false;
        this.drawing = false;
        this.currentArrow = null;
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
        this.startX = x;
        this.startY = y;
        this.currentX = x;
        this.currentY = y;
        
        // Create temporary arrow
        this.currentArrow = {
            id: `arrow-temp-${Date.now()}`,
            type: 'arrow',
            x: this.startX,
            y: this.startY,
            endX: this.currentX,
            endY: this.currentY,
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
        
        this.currentX = x;
        this.currentY = y;
        
        if (this.currentArrow) {
            this.currentArrow.endX = x;
            this.currentArrow.endY = y;
        }
    }
    
    /**
     * Handle mouse up
     */
    onMouseUp(e, canvas) {
        if (!this.active || !this.drawing) return;
        
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        this.currentX = x;
        this.currentY = y;
        
        // Only create arrow if it has some length
        const dx = x - this.startX;
        const dy = y - this.startY;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        if (length > 10) {
            // Create final arrow
            const arrow = {
                id: `arrow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                type: 'arrow',
                x: this.startX,
                y: this.startY,
                endX: x,
                endY: y,
                ...this.defaultSettings,
                layerId: this.state.currentLayerId || null,
                zIndex: this.state.nextZIndex++
            };
            
            // Add to state
            this.state.shapes.push(arrow);
            
            // Emit event
            if (this.state.emit) {
                this.state.emit('shapeAdded', arrow);
            }
        }
        
        this.drawing = false;
        this.currentArrow = null;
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
        this.startX = x;
        this.startY = y;
        this.currentX = x;
        this.currentY = y;
        
        this.currentArrow = {
            id: `arrow-temp-${Date.now()}`,
            type: 'arrow',
            x: this.startX,
            y: this.startY,
            endX: this.currentX,
            endY: this.currentY,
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
        
        this.currentX = x;
        this.currentY = y;
        
        if (this.currentArrow) {
            this.currentArrow.endX = x;
            this.currentArrow.endY = y;
        }
    }
    
    /**
     * Handle touch end
     */
    onTouchEnd(e, canvas) {
        if (!this.active || !this.drawing) return;
        
        const dx = this.currentX - this.startX;
        const dy = this.currentY - this.startY;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        if (length > 10) {
            const arrow = {
                id: `arrow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                type: 'arrow',
                x: this.startX,
                y: this.startY,
                endX: this.currentX,
                endY: this.currentY,
                ...this.defaultSettings,
                layerId: this.state.currentLayerId || null,
                zIndex: this.state.nextZIndex++
            };
            
            this.state.shapes.push(arrow);
            
            if (this.state.emit) {
                this.state.emit('shapeAdded', arrow);
            }
        }
        
        this.drawing = false;
        this.currentArrow = null;
    }
    
    /**
     * Render the arrow being drawn
     */
    render(ctx) {
        if (this.currentArrow) {
            this.drawArrow(ctx, this.currentArrow);
        }
    }
    
    /**
     * Draw an arrow
     */
    drawArrow(ctx, arrow) {
        ctx.save();
        
        ctx.strokeStyle = arrow.color;
        ctx.lineWidth = arrow.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        if (arrow.dashArray && arrow.dashArray.length > 0) {
            ctx.setLineDash(arrow.dashArray);
        }
        
        // Draw line
        if (arrow.curved) {
            this.drawCurvedArrow(ctx, arrow);
        } else {
            this.drawStraightArrow(ctx, arrow);
        }
        
        ctx.restore();
    }
    
    /**
     * Draw straight arrow
     */
    drawStraightArrow(ctx, arrow) {
        const dx = arrow.endX - arrow.x;
        const dy = arrow.endY - arrow.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        // Adjust for start style
        let startX = arrow.x;
        let startY = arrow.y;
        let endX = arrow.endX;
        let endY = arrow.endY;
        
        const size = arrow.size;
        
        // Draw start endpoint
        if (arrow.startStyle !== 'none') {
            const startAngle = Math.atan2(dy, dx);
            this.drawEndpoint(ctx, startX, startY, startAngle, arrow.startStyle, size, arrow.color);
        }
        
        // Draw end endpoint
        if (arrow.endStyle !== 'none') {
            const endAngle = Math.atan2(dy, dx);
            this.drawEndpoint(ctx, endX, endY, endAngle, arrow.endStyle, size, arrow.color);
        }
        
        // Draw line
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
    }
    
    /**
     * Draw curved arrow (quadratic bezier)
     */
    drawCurvedArrow(ctx, arrow) {
        const dx = arrow.endX - arrow.x;
        const dy = arrow.endY - arrow.y;
        const midX = (arrow.x + arrow.endX) / 2;
        const midY = (arrow.y + arrow.endY) / 2;
        
        // Calculate control point for curve
        const perpX = -dy / 2;
        const perpY = dx / 2;
        const controlX = midX + perpX;
        const controlY = midY + perpY;
        
        // Draw curve
        ctx.beginPath();
        ctx.moveTo(arrow.x, arrow.y);
        ctx.quadraticCurveTo(controlX, controlY, arrow.endX, arrow.endY);
        ctx.stroke();
        
        // Draw endpoints
        const startAngle = Math.atan2(controlY - arrow.y, controlX - arrow.x);
        const endAngle = Math.atan2(arrow.endY - controlY, arrow.endX - controlX);
        
        if (arrow.startStyle !== 'none') {
            this.drawEndpoint(ctx, arrow.x, arrow.y, startAngle, arrow.startStyle, arrow.size, arrow.color);
        }
        
        if (arrow.endStyle !== 'none') {
            this.drawEndpoint(ctx, arrow.endX, arrow.endY, endAngle, arrow.endStyle, arrow.size, arrow.color);
        }
    }
    
    /**
     * Draw endpoint style
     */
    drawEndpoint(ctx, x, y, angle, style, size, color) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        
        ctx.fillStyle = color;
        ctx.strokeStyle = color;
        
        switch (style) {
            case 'arrow':
                this.drawArrowHead(ctx, size);
                break;
            case 'circle':
                this.drawCircleEndpoint(ctx, size);
                break;
            case 'square':
                this.drawSquareEndpoint(ctx, size);
                break;
            case 'diamond':
                this.drawDiamondEndpoint(ctx, size);
                break;
        }
        
        ctx.restore();
    }
    
    /**
     * Draw arrow head
     */
    drawArrowHead(ctx, size) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-size, -size / 2);
        ctx.lineTo(-size, size / 2);
        ctx.closePath();
        ctx.fill();
    }
    
    /**
     * Draw circle endpoint
     */
    drawCircleEndpoint(ctx, size) {
        ctx.beginPath();
        ctx.arc(0, 0, size / 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    /**
     * Draw square endpoint
     */
    drawSquareEndpoint(ctx, size) {
        ctx.beginPath();
        ctx.rect(-size / 2, -size / 2, size, size);
        ctx.fill();
    }
    
    /**
     * Draw diamond endpoint
     */
    drawDiamondEndpoint(ctx, size) {
        ctx.beginPath();
        ctx.moveTo(0, -size / 2);
        ctx.lineTo(size / 2, 0);
        ctx.lineTo(0, size / 2);
        ctx.lineTo(-size / 2, 0);
        ctx.closePath();
        ctx.fill();
    }
    
    /**
     * Set arrow settings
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
     * Set arrow color
     */
    setColor(color) {
        this.defaultSettings.color = color;
    }
    
    /**
     * Set arrow stroke width
     */
    setStrokeWidth(width) {
        this.defaultSettings.strokeWidth = Math.max(1, Math.min(10, width));
    }
    
    /**
     * Set start endpoint style
     */
    setStartStyle(style) {
        this.defaultSettings.startStyle = style;
    }
    
    /**
     * Set end endpoint style
     */
    setEndStyle(style) {
        this.defaultSettings.endStyle = style;
    }
    
    /**
     * Set endpoint size
     */
    setSize(size) {
        this.defaultSettings.size = Math.max(5, Math.min(30, size));
    }
    
    /**
     * Toggle curved arrows
     */
    setCurved(curved) {
        this.defaultSettings.curved = curved;
    }
    
    /**
     * Set dash pattern
     */
    setDashArray(dashArray) {
        this.defaultSettings.dashArray = dashArray;
    }
    
    /**
     * Get available endpoint styles
     */
    getEndpointStyles() {
        return ['none', 'arrow', 'circle', 'square', 'diamond'];
    }
    
    /**
     * Get available dash patterns
     */
    getDashPatterns() {
        return {
            solid: [],
            dashed: [5, 5],
            dotted: [2, 4],
            dashDot: [10, 4, 2, 4]
        };
    }
    
    /**
     * Calculate arrow length
     */
    getLength(arrow) {
        const dx = arrow.endX - arrow.x;
        const dy = arrow.endY - arrow.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    /**
     * Calculate arrow angle
     */
    getAngle(arrow) {
        const dx = arrow.endX - arrow.x;
        const dy = arrow.endY - arrow.y;
        return Math.atan2(dy, dx);
    }
    
    /**
     * Get arrow bounds
     */
    getBounds(arrow) {
        const minX = Math.min(arrow.x, arrow.endX);
        const minY = Math.min(arrow.y, arrow.endY);
        const maxX = Math.max(arrow.x, arrow.endX);
        const maxY = Math.max(arrow.y, arrow.endY);
        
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
     * Check if point is on arrow
     */
    isPointOnArrow(x, y, arrow, tolerance = 5) {
        const dx = arrow.endX - arrow.x;
        const dy = arrow.endY - arrow.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        
        if (length === 0) return false;
        
        // Calculate distance from point to line
        const t = Math.max(0, Math.min(1, 
            ((x - arrow.x) * dx + (y - arrow.y) * dy) / (length * length)
        ));
        
        const closestX = arrow.x + t * dx;
        const closestY = arrow.y + t * dy;
        
        const distance = Math.sqrt(
            Math.pow(x - closestX, 2) + Math.pow(y - closestY, 2)
        );
        
        return distance <= tolerance + arrow.strokeWidth / 2;
    }
    
    /**
     * Clone arrow
     */
    clone(arrow) {
        return {
            ...arrow,
            id: `arrow-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        };
    }
}
