/**
 * Enhanced Selection Tool Module
 * Handles shape selection, multi-selection, dragging, resizing, and rotation
 * Based on tldraw's selection tool with advanced features
 */

import { Utils } from '../core/Utils.js';

export class SelectionTool {
    constructor(canvas, state) {
        this.canvas = canvas;
        this.state = state;
        this.isDragging = false;
        this.isResizing = false;
        this.isRotating = false;
        this.isSkewing = false;
        this.dragStart = null;
        this.draggedShapes = [];
        this.selectionBox = null;
        this.activeHandle = null;
        this.handleSize = 8;
        this.rotateHandleOffset = 25;
        this.edgeHandleSize = 6;
        this.skewHandleOffset = 15;
        
        // Resize options
        this.lockAspectRatio = false;
        this.resizeFromCenter = false;
        
        // Visual feedback
        this.hoverHandle = null;
        this.selectionColor = '#3b82f6';
        this.selectionFillColor = 'rgba(59, 130, 246, 0.1)';
    }

    onMouseDown(e) {
        const pos = this.canvas.screenToCanvas(e.clientX, e.clientY);
        
        // Check for resize/rotate handles first
        if (this.state.selectedShapes.length === 1) {
            const shape = this.state.getShape(this.state.selectedShapes[0]);
            if (shape) {
                const handle = this.getHandleAtPoint(shape, pos.x, pos.y);
                
                if (handle === 'rotate') {
                    this.isRotating = true;
                    this.activeHandle = handle;
                    this.dragStart = pos;
                    return;
                } else if (handle && handle.startsWith('skew-')) {
                    this.isSkewing = true;
                    this.activeHandle = handle;
                    this.dragStart = pos;
                    this.originalShape = {
                        x: shape.x,
                        y: shape.y,
                        w: shape.w,
                        h: shape.h,
                        skewX: shape.skewX || 0,
                        skewY: shape.skewY || 0
                    };
                    return;
                } else if (handle) {
                    this.isResizing = true;
                    this.activeHandle = handle;
                    this.dragStart = pos;
                    this.originalShape = {
                        x: shape.x,
                        y: shape.y,
                        w: shape.w,
                        h: shape.h,
                        rotation: shape.rotation || 0
                    };
                    // Lock aspect ratio if Shift key is pressed
                    this.lockAspectRatio = e.shiftKey;
                    // Resize from center if Alt key is pressed
                    this.resizeFromCenter = e.altKey;
                    return;
                }
            }
        }
        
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
        
        if (this.isRotating) {
            this.rotateShape(pos);
        } else if (this.isSkewing) {
            this.skewShape(pos);
        } else if (this.isResizing) {
            this.resizeShape(pos);
        } else if (this.isDragging && this.dragStart) {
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
            // Update cursor and hover state based on what's under the mouse
            this.updateCursor(pos);
            this.updateHoverHandle(pos);
        }
    }

    onMouseUp(e) {
        if (this.isDragging || this.isResizing || this.isRotating || this.isSkewing) {
            this.state.saveState();
        }
        
        this.isDragging = false;
        this.isResizing = false;
        this.isRotating = false;
        this.isSkewing = false;
        this.dragStart = null;
        this.draggedShapes = [];
        this.selectionBox = null;
        this.activeHandle = null;
        this.originalShape = null;
        this.lockAspectRatio = false;
        this.resizeFromCenter = false;
    }

    resizeShape(pos) {
        if (!this.activeHandle || this.state.selectedShapes.length !== 1) return;
        
        const shape = this.state.getShape(this.state.selectedShapes[0]);
        if (!shape || !this.originalShape) return;
        
        const dx = pos.x - this.dragStart.x;
        const dy = pos.y - this.dragStart.y;
        
        // Calculate aspect ratio if locked
        const aspectRatio = this.originalShape.w / this.originalShape.h;
        
        // Calculate new dimensions based on handle
        switch (this.activeHandle) {
            case 'tl': // Top-left
                if (this.resizeFromCenter) {
                    shape.w = Math.max(20, this.originalShape.w - dx * 2);
                    shape.h = Math.max(20, this.originalShape.h - dy * 2);
                    shape.x = this.originalShape.x + this.originalShape.w / 2 - shape.w / 2;
                    shape.y = this.originalShape.y + this.originalShape.h / 2 - shape.h / 2;
                } else {
                    shape.x = this.originalShape.x + dx;
                    shape.y = this.originalShape.y + dy;
                    shape.w = Math.max(20, this.originalShape.w - dx);
                    shape.h = Math.max(20, this.originalShape.h - dy);
                }
                break;
            case 'tr': // Top-right
                if (this.resizeFromCenter) {
                    shape.w = Math.max(20, this.originalShape.w + dx * 2);
                    shape.h = Math.max(20, this.originalShape.h - dy * 2);
                    shape.x = this.originalShape.x + this.originalShape.w / 2 - shape.w / 2;
                    shape.y = this.originalShape.y + this.originalShape.h / 2 - shape.h / 2;
                } else {
                    shape.y = this.originalShape.y + dy;
                    shape.w = Math.max(20, this.originalShape.w + dx);
                    shape.h = Math.max(20, this.originalShape.h - dy);
                }
                break;
            case 'bl': // Bottom-left
                if (this.resizeFromCenter) {
                    shape.w = Math.max(20, this.originalShape.w - dx * 2);
                    shape.h = Math.max(20, this.originalShape.h + dy * 2);
                    shape.x = this.originalShape.x + this.originalShape.w / 2 - shape.w / 2;
                    shape.y = this.originalShape.y + this.originalShape.h / 2 - shape.h / 2;
                } else {
                    shape.x = this.originalShape.x + dx;
                    shape.w = Math.max(20, this.originalShape.w - dx);
                    shape.h = Math.max(20, this.originalShape.h + dy);
                }
                break;
            case 'br': // Bottom-right
                if (this.resizeFromCenter) {
                    shape.w = Math.max(20, this.originalShape.w + dx * 2);
                    shape.h = Math.max(20, this.originalShape.h + dy * 2);
                    shape.x = this.originalShape.x + this.originalShape.w / 2 - shape.w / 2;
                    shape.y = this.originalShape.y + this.originalShape.h / 2 - shape.h / 2;
                } else {
                    shape.w = Math.max(20, this.originalShape.w + dx);
                    shape.h = Math.max(20, this.originalShape.h + dy);
                }
                break;
            case 't': // Top edge
                if (this.resizeFromCenter) {
                    shape.h = Math.max(20, this.originalShape.h - dy * 2);
                    shape.y = this.originalShape.y + this.originalShape.h / 2 - shape.h / 2;
                } else {
                    shape.y = this.originalShape.y + dy;
                    shape.h = Math.max(20, this.originalShape.h - dy);
                }
                break;
            case 'b': // Bottom edge
                if (this.resizeFromCenter) {
                    shape.h = Math.max(20, this.originalShape.h + dy * 2);
                    shape.y = this.originalShape.y + this.originalShape.h / 2 - shape.h / 2;
                } else {
                    shape.h = Math.max(20, this.originalShape.h + dy);
                }
                break;
            case 'l': // Left edge
                if (this.resizeFromCenter) {
                    shape.w = Math.max(20, this.originalShape.w - dx * 2);
                    shape.x = this.originalShape.x + this.originalShape.w / 2 - shape.w / 2;
                } else {
                    shape.x = this.originalShape.x + dx;
                    shape.w = Math.max(20, this.originalShape.w - dx);
                }
                break;
            case 'r': // Right edge
                if (this.resizeFromCenter) {
                    shape.w = Math.max(20, this.originalShape.w + dx * 2);
                    shape.x = this.originalShape.x + this.originalShape.w / 2 - shape.w / 2;
                } else {
                    shape.w = Math.max(20, this.originalShape.w + dx);
                }
                break;
        }
        
        // Apply aspect ratio lock
        if (this.lockAspectRatio) {
            if (this.activeHandle.includes('l') || this.activeHandle.includes('r')) {
                shape.h = shape.w / aspectRatio;
            } else {
                shape.w = shape.h * aspectRatio;
            }
        }
        
        // Snap to grid
        if (this.canvas.snapToGrid) {
            shape.w = this.canvas.snapToGrid(shape.w);
            shape.h = this.canvas.snapToGrid(shape.h);
        }
    }

    rotateShape(pos) {
        if (this.state.selectedShapes.length !== 1) return;
        
        const shape = this.state.getShape(this.state.selectedShapes[0]);
        if (!shape) return;
        
        // Calculate center of shape
        const centerX = shape.x + shape.w / 2;
        const centerY = shape.y + shape.h / 2;
        
        // Calculate angle
        const angle = Math.atan2(pos.y - centerY, pos.x - centerX) * (180 / Math.PI);
        shape.rotation = (angle + 90) % 360; // Add 90 to start from top
        
        // Snap to 15-degree increments if Shift key is pressed
        if (this.lockAspectRatio) { // Reuse lockAspectRatio for snapping
            shape.rotation = Math.round(shape.rotation / 15) * 15;
        }
    }
    
    /**
     * Skew shape
     */
    skewShape(pos) {
        if (!this.activeHandle || this.state.selectedShapes.length !== 1) return;
        
        const shape = this.state.getShape(this.state.selectedShapes[0]);
        if (!shape || !this.originalShape) return;
        
        const dx = pos.x - this.dragStart.x;
        const dy = pos.y - this.dragStart.y;
        
        // Calculate skew based on handle
        switch (this.activeHandle) {
            case 'skew-x': // Horizontal skew
                shape.skewX = Math.max(-45, Math.min(45, this.originalShape.skewX + dx / 10));
                break;
            case 'skew-y': // Vertical skew
                shape.skewY = Math.max(-45, Math.min(45, this.originalShape.skewY + dy / 10));
                break;
        }
    }

    getHandleAtPoint(shape, x, y) {
        if (!shape) return null;
        
        const handles = this.getHandlePositions(shape);
        
        for (const [name, pos] of Object.entries(handles)) {
            if (Utils.isPointInRect(x, y, pos.x - this.handleSize / 2, pos.y - this.handleSize / 2, this.handleSize, this.handleSize)) {
                return name;
            }
        }
        
        return null;
    }

    getHandlePositions(shape) {
        const { x, y, w, h } = shape;
        const centerX = x + w / 2;
        const centerY = y + h / 2;
        
        return {
            // Corner handles
            tl: { x, y },
            tr: { x: x + w, y },
            bl: { x, y: y + h },
            br: { x: x + w, y: y + h },
            
            // Edge handles
            t: { x: centerX, y },
            b: { x: centerX, y: y + h },
            l: { x, y: centerY },
            r: { x: x + w, y: centerY },
            
            // Rotation handle
            rotate: { x: centerX, y: y - this.rotateHandleOffset },
            
            // Skew handles
            'skew-x': { x: centerX, y: y + h + this.skewHandleOffset },
            'skew-y': { x: x + w + this.skewHandleOffset, y: centerY }
        };
    }

    updateCursor(pos) {
        if (this.state.selectedShapes.length === 1) {
            const shape = this.state.getShape(this.state.selectedShapes[0]);
            if (shape) {
                const handle = this.getHandleAtPoint(shape, pos.x, pos.y);
                
                if (handle === 'rotate') {
                    this.canvas.canvas.style.cursor = 'grab';
                    return;
                } else if (handle && handle.startsWith('skew-')) {
                    this.canvas.canvas.style.cursor = 'col-resize';
                    return;
                } else if (handle) {
                    const cursors = {
                        'tl': 'nw-resize',
                        'tr': 'ne-resize',
                        'bl': 'sw-resize',
                        'br': 'se-resize',
                        't': 'n-resize',
                        'b': 's-resize',
                        'l': 'w-resize',
                        'r': 'e-resize'
                    };
                    this.canvas.canvas.style.cursor = cursors[handle];
                    return;
                }
            }
        }
        
        const shape = this.getShapeAtPoint(pos.x, pos.y);
        this.canvas.canvas.style.cursor = shape ? 'move' : 'default';
    }
    
    /**
     * Update hover handle for visual feedback
     */
    updateHoverHandle(pos) {
        if (this.state.selectedShapes.length === 1) {
            const shape = this.state.getShape(this.state.selectedShapes[0]);
            if (shape) {
                this.hoverHandle = this.getHandleAtPoint(shape, pos.x, pos.y);
                return;
            }
        }
        this.hoverHandle = null;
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

    renderHandles(ctx) {
        if (this.state.selectedShapes.length !== 1) return;
        
        const shape = this.state.getShape(this.state.selectedShapes[0]);
        if (!shape) return;
        
        const handles = this.getHandlePositions(shape);
        
        ctx.save();
        
        // Draw selection box
        ctx.strokeStyle = this.selectionColor;
        ctx.fillStyle = this.selectionFillColor;
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(shape.x, shape.y, shape.w, shape.h);
        ctx.fillRect(shape.x, shape.y, shape.w, shape.h);
        ctx.setLineDash([]);
        
        // Draw corner handles
        ctx.fillStyle = this.selectionColor;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        
        ['tl', 'tr', 'bl', 'br'].forEach(name => {
            const pos = handles[name];
            const isHovered = this.hoverHandle === name;
            
            if (isHovered) {
                ctx.fillStyle = '#2563eb';
                ctx.fillRect(pos.x - this.handleSize / 2 - 1, pos.y - this.handleSize / 2 - 1, this.handleSize + 2, this.handleSize + 2);
            } else {
                ctx.fillRect(pos.x - this.handleSize / 2, pos.y - this.handleSize / 2, this.handleSize, this.handleSize);
            }
            ctx.strokeRect(pos.x - this.handleSize / 2, pos.y - this.handleSize / 2, this.handleSize, this.handleSize);
        });
        
        // Draw edge handles
        ctx.fillStyle = this.selectionColor;
        ['t', 'b', 'l', 'r'].forEach(name => {
            const pos = handles[name];
            const isHovered = this.hoverHandle === name;
            
            if (isHovered) {
                ctx.fillStyle = '#2563eb';
                ctx.fillRect(pos.x - this.edgeHandleSize - 1, pos.y - this.edgeHandleSize - 1, this.edgeHandleSize * 2 + 2, this.edgeHandleSize * 2 + 2);
            } else {
                ctx.fillRect(pos.x - this.edgeHandleSize, pos.y - this.edgeHandleSize, this.edgeHandleSize * 2, this.edgeHandleSize * 2);
            }
            ctx.strokeRect(pos.x - this.edgeHandleSize, pos.y - this.edgeHandleSize, this.edgeHandleSize * 2, this.edgeHandleSize * 2);
        });
        
        // Draw rotation handle
        const rotatePos = handles.rotate;
        ctx.fillStyle = this.hoverHandle === 'rotate' ? '#2563eb' : this.selectionColor;
        ctx.beginPath();
        ctx.arc(rotatePos.x, rotatePos.y, this.handleSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // Draw line from top center to rotate handle
        const topCenter = { x: shape.x + shape.w / 2, y: shape.y };
        ctx.strokeStyle = this.selectionColor;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(topCenter.x, topCenter.y);
        ctx.lineTo(rotatePos.x, rotatePos.y);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Draw skew handles
        ctx.fillStyle = '#10b981';
        ['skew-x', 'skew-y'].forEach(name => {
            const pos = handles[name];
            const isHovered = this.hoverHandle === name;
            
            if (isHovered) {
                ctx.fillStyle = '#059669';
            }
            
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, this.edgeHandleSize, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Draw skew indicator
            ctx.fillStyle = '#10b981';
            ctx.font = '10px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(name === 'skew-x' ? '↔' : '↕', pos.x, pos.y);
        });
        
        ctx.restore();
    }
    
    /**
     * Get shape bounds with rotation
     */
    getRotatedBounds(shape) {
        if (!shape.rotation || shape.rotation === 0) {
            return { x: shape.x, y: shape.y, w: shape.w, h: shape.h };
        }
        
        const cx = shape.x + shape.w / 2;
        const cy = shape.y + shape.h / 2;
        const angle = shape.rotation * Math.PI / 180;
        
        // Calculate rotated corners
        const corners = [
            { x: shape.x - cx, y: shape.y - cy },
            { x: shape.x + shape.w - cx, y: shape.y - cy },
            { x: shape.x + shape.w - cx, y: shape.y + shape.h - cy },
            { x: shape.x - cx, y: shape.y + shape.h - cy }
        ];
        
        const rotatedCorners = corners.map(p => ({
            x: cx + p.x * Math.cos(angle) - p.y * Math.sin(angle),
            y: cy + p.x * Math.sin(angle) + p.y * Math.cos(angle)
        }));
        
        // Find bounds
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        rotatedCorners.forEach(p => {
            minX = Math.min(minX, p.x);
            minY = Math.min(minY, p.y);
            maxX = Math.max(maxX, p.x);
            maxY = Math.max(maxY, p.y);
        });
        
        return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
    }
}
