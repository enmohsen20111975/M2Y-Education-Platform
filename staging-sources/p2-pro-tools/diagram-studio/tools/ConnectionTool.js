/**
 * Connection Tool Module
 * Handles drawing connections between shapes
 */

export class ConnectionTool {
    constructor(canvas, state) {
        this.canvas = canvas;
        this.state = state;
        this.isDrawing = false;
        this.startShape = null;
        this.currentPos = null;
    }

    onMouseDown(e) {
        const pos = this.canvas.screenToCanvas(e.clientX, e.clientY);
        const shape = this.getShapeAtPoint(pos.x, pos.y);
        
        if (shape) {
            this.isDrawing = true;
            this.startShape = shape;
            this.currentPos = pos;
        }
    }

    onMouseMove(e) {
        if (!this.isDrawing) return;
        
        const pos = this.canvas.screenToCanvas(e.clientX, e.clientY);
        this.currentPos = pos;
    }

    onMouseUp(e) {
        if (!this.isDrawing || !this.startShape) return;
        
        const pos = this.canvas.screenToCanvas(e.clientX, e.clientY);
        const endShape = this.getShapeAtPoint(pos.x, pos.y);
        
        if (endShape && endShape.id !== this.startShape.id) {
            // Create connection
            const connection = {
                id: this.state.generateId(),
                from: this.startShape.id,
                to: endShape.id,
                stroke: '#000000',
                lineWidth: 2,
                style: 'straight',
                arrow: true,
                dashed: false,
                label: ''
            };
            
            this.state.addConnection(connection);
        }
        
        this.isDrawing = false;
        this.startShape = null;
        this.currentPos = null;
    }

    getShapeAtPoint(x, y) {
        for (let i = this.state.shapes.length - 1; i >= 0; i--) {
            const shape = this.state.shapes[i];
            if (x >= shape.x && x <= shape.x + shape.w &&
                y >= shape.y && y <= shape.y + shape.h) {
                return shape;
            }
        }
        return null;
    }

    renderPreview(ctx) {
        if (!this.isDrawing || !this.startShape || !this.currentPos) return;
        
        ctx.save();
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        
        const cx = this.startShape.x + this.startShape.w / 2;
        const cy = this.startShape.y + this.startShape.h / 2;
        
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(this.currentPos.x, this.currentPos.y);
        ctx.stroke();
        
        ctx.restore();
    }
}
