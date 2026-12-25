/**
 * Selection Tool Module
 * Handles shape selection, multi-selection, and dragging
 */

import { Utils } from '../core/Utils.js';

export class SelectionTool {
    constructor(canvas, state) {
        this.canvas = canvas;
        this.state = state;
        this.isDragging = false;
        this.dragStart = null;
        this.draggedShapes = [];
        this.selectionBox = null;
    }

    onMouseDown(e) {
        const pos = this.canvas.screenToCanvas(e.clientX, e.clientY);
        
        // Check if clicking on a shape
        const clickedShape = this.getShapeAtPoint(pos.x, pos.y);
        
        if (clickedShape) {
            // Start dragging
            if (!e.ctrlKey && !e.shiftKey && !this.state.selectedShapes.includes(clickedShape.id)) {
                this.state.clearSelection();
            }
            this.state.selectShape(clickedShape.id, e.ctrlKey || e.shiftKey);
            this.isDragging = true;
            this.dragStart = pos;
            this.draggedShapes = this.state.getSelectedShapes().map(s => ({
                id: s.id,
                startX: s.x,
                startY: s.y
            }));
        } else {
            // Start selection box
            if (!e.ctrlKey && !e.shiftKey) {
                this.state.clearSelection();
            }
            this.selectionBox = {
                startX: pos.x,
                startY: pos.y,
                endX: pos.x,
                endY: pos.y
            };
        }
    }

    onMouseMove(e) {
        const pos = this.canvas.screenToCanvas(e.clientX, e.clientY);
        
        if (this.isDragging && this.dragStart) {
            // Drag selected shapes
            const dx = pos.x - this.dragStart.x;
            const dy = pos.y - this.dragStart.y;
            
            this.draggedShapes.forEach(item => {
                const shape = this.state.getShape(item.id);
                if (shape) {
                    shape.x = this.canvas.snapToGrid(item.startX + dx);
                    shape.y = this.canvas.snapToGrid(item.startY + dy);
                }
            });
        } else if (this.selectionBox) {
            // Update selection box
            this.selectionBox.endX = pos.x;
            this.selectionBox.endY = pos.y;
            
            // Select shapes within box
            this.selectShapesInBox();
        } else {
            // Update cursor
            const shape = this.getShapeAtPoint(pos.x, pos.y);
            this.canvas.canvas.style.cursor = shape ? 'move' : 'default';
        }
    }

    onMouseUp(e) {
        if (this.isDragging) {
            this.state.saveState();
        }
        
        this.isDragging = false;
        this.dragStart = null;
        this.draggedShapes = [];
        this.selectionBox = null;
    }

    getShapeAtPoint(x, y) {
        // Iterate in reverse to get topmost shape
        for (let i = this.state.shapes.length - 1; i >= 0; i--) {
            const shape = this.state.shapes[i];
            
            if (shape.type === 'circle') {
                const cx = shape.x + shape.w / 2;
                const cy = shape.y + shape.h / 2;
                const radius = Math.min(shape.w, shape.h) / 2;
                if (Utils.isPointInCircle(x, y, shape.x, shape.y, radius)) {
                    return shape;
                }
            } else if (Utils.isPointInRect(x, y, shape.x, shape.y, shape.w, shape.h)) {
                return shape;
            }
        }
        return null;
    }

    selectShapesInBox() {
        if (!this.selectionBox) return;
        
        const box = {
            x: Math.min(this.selectionBox.startX, this.selectionBox.endX),
            y: Math.min(this.selectionBox.startY, this.selectionBox.endY),
            w: Math.abs(this.selectionBox.endX - this.selectionBox.startX),
            h: Math.abs(this.selectionBox.endY - this.selectionBox.startY)
        };
        
        this.state.shapes.forEach(shape => {
            if (Utils.rectIntersect(box, shape)) {
                this.state.selectShape(shape.id, true);
            }
        });
    }

    renderSelectionBox(ctx) {
        if (!this.selectionBox) return;
        
        ctx.save();
        ctx.strokeStyle = '#3b82f6';
        ctx.fillStyle = 'rgba(59, 130, 246, 0.1)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        
        const x = Math.min(this.selectionBox.startX, this.selectionBox.endX);
        const y = Math.min(this.selectionBox.startY, this.selectionBox.endY);
        const w = Math.abs(this.selectionBox.endX - this.selectionBox.startX);
        const h = Math.abs(this.selectionBox.endY - this.selectionBox.startY);
        
        ctx.fillRect(x, y, w, h);
        ctx.strokeRect(x, y, w, h);
        ctx.restore();
    }
}
