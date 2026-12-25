/**
 * Pan Tool Module
 * Handles canvas panning and zooming
 */

export class PanTool {
    constructor(canvas, state) {
        this.canvas = canvas;
        this.state = state;
        this.isPanning = false;
        this.lastPos = null;
    }

    onMouseDown(e) {
        this.isPanning = true;
        this.lastPos = { x: e.clientX, y: e.clientY };
        this.canvas.canvas.style.cursor = 'grabbing';
    }

    onMouseMove(e) {
        if (!this.isPanning || !this.lastPos) return;
        
        const dx = e.clientX - this.lastPos.x;
        const dy = e.clientY - this.lastPos.y;
        
        this.canvas.pan(dx, dy);
        
        this.lastPos = { x: e.clientX, y: e.clientY };
    }

    onMouseUp(e) {
        this.isPanning = false;
        this.lastPos = null;
        this.canvas.canvas.style.cursor = 'grab';
    }

    onWheel(e) {
        e.preventDefault();
        this.canvas.zoomToPoint(e.clientX, e.clientY, e.deltaY);
    }

    activate() {
        this.canvas.canvas.style.cursor = 'grab';
    }

    deactivate() {
        this.canvas.canvas.style.cursor = 'default';
    }
}
