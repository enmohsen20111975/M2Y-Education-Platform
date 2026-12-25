/**
 * Infinite Canvas Module
 * Handles infinite canvas with pan and zoom functionality
 * Based on Excalidraw's infinite canvas implementation
 */

export class InfiniteCanvas {
    constructor(canvasElement, state) {
        this.canvas = canvasElement;
        this.ctx = canvasElement.getContext('2d');
        this.state = state;
        
        // Transform state
        this.transform = {
            x: 0,           // Pan offset X
            y: 0,           // Pan offset Y
            k: 1,           // Zoom scale
        };
        
        // Zoom limits
        this.minZoom = 0.1;
        this.maxZoom = 5;
        this.zoomStep = 0.1;
        
        // Pan state
        this.isPanning = false;
        this.panStart = { x: 0, y: 0 };
        this.lastMousePos = { x: 0, y: 0 };
        
        // Spacebar state
        this.isSpacePressed = false;
        
        this.init();
    }
    
    init() {
        // Initialize transform from state if available
        if (this.state.canvas) {
            this.transform.x = this.state.canvas.offset?.x || 0;
            this.transform.y = this.state.canvas.offset?.y || 0;
            this.transform.k = this.state.canvas.zoom || 1;
        }
        
        // Setup event listeners
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Mouse wheel for zooming
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
        
        // Mouse events for panning
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('mouseleave', (e) => this.handleMouseUp(e));
        
        // Keyboard events for spacebar panning
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));
        window.addEventListener('keyup', (e) => this.handleKeyUp(e));
        
        // Touch events for mobile
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));
    }
    
    /**
     * Convert screen coordinates to world coordinates
     */
    screenToWorld(screenX, screenY) {
        const rect = this.canvas.getBoundingClientRect();
        const x = (screenX - rect.left - this.transform.x) / this.transform.k;
        const y = (screenY - rect.top - this.transform.y) / this.transform.k;
        return { x, y };
    }
    
    /**
     * Convert world coordinates to screen coordinates
     */
    worldToScreen(worldX, worldY) {
        const rect = this.canvas.getBoundingClientRect();
        const x = worldX * this.transform.k + this.transform.x + rect.left;
        const y = worldY * this.transform.k + this.transform.y + rect.top;
        return { x, y };
    }
    
    /**
     * Zoom to a specific point (usually cursor position)
     */
    zoomToPoint(screenX, screenY, delta) {
        const oldZoom = this.transform.k;
        const zoomFactor = delta > 0 ? (1 + this.zoomStep) : (1 - this.zoomStep);
        const newZoom = Math.max(this.minZoom, Math.min(this.maxZoom, oldZoom * zoomFactor));
        
        if (newZoom !== oldZoom) {
            // Get world point before zoom
            const worldBefore = this.screenToWorld(screenX, screenY);
            
            // Apply zoom
            this.transform.k = newZoom;
            
            // Get world point after zoom
            const worldAfter = this.screenToWorld(screenX, screenY);
            
            // Adjust pan to keep point under cursor
            this.transform.x += (worldAfter.x - worldBefore.x) * this.transform.k;
            this.transform.y += (worldAfter.y - worldBefore.y) * this.transform.k;
            
            // Update state
            this.updateState();
            
            // Emit zoom event
            this.emit('zoom', { scale: newZoom, x: screenX, y: screenY });
        }
    }
    
    /**
     * Pan the canvas
     */
    pan(dx, dy) {
        this.transform.x += dx;
        this.transform.y += dy;
        this.updateState();
        this.emit('pan', { dx, dy });
    }
    
    /**
     * Reset view to default
     */
    resetView() {
        this.transform = { x: 0, y: 0, k: 1 };
        this.updateState();
        this.emit('reset');
    }
    
    /**
     * Fit all shapes in view
     */
    fitToView(shapes) {
        if (shapes.length === 0) {
            this.resetView();
            return;
        }
        
        // Calculate bounds
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;
        
        shapes.forEach(shape => {
            minX = Math.min(minX, shape.x);
            minY = Math.min(minY, shape.y);
            maxX = Math.max(maxX, shape.x + shape.w);
            maxY = Math.max(maxY, shape.y + shape.h);
        });
        
        // Add padding
        const padding = 50;
        const width = maxX - minX + padding * 2;
        const height = maxY - minY + padding * 2;
        
        // Calculate zoom to fit
        const rect = this.canvas.getBoundingClientRect();
        const zoomX = rect.width / width;
        const zoomY = rect.height / height;
        const zoom = Math.min(zoomX, zoomY, 1);
        
        // Center the view
        this.transform.k = zoom;
        this.transform.x = (rect.width - (minX + width / 2) * zoom) / 2;
        this.transform.y = (rect.height - (minY + height / 2) * zoom) / 2;
        
        this.updateState();
        this.emit('fit', { zoom, x: this.transform.x, y: this.transform.y });
    }
    
    /**
     * Apply transform to canvas context
     */
    applyTransform() {
        this.ctx.save();
        this.ctx.translate(this.transform.x, this.transform.y);
        this.ctx.scale(this.transform.k, this.transform.k);
    }
    
    /**
     * Restore canvas context
     */
    restoreTransform() {
        this.ctx.restore();
    }
    
    /**
     * Get current transform
     */
    getTransform() {
        return { ...this.transform };
    }
    
    /**
     * Set transform directly
     */
    setTransform(x, y, k) {
        this.transform.x = x;
        this.transform.y = y;
        this.transform.k = Math.max(this.minZoom, Math.min(this.maxZoom, k));
        this.updateState();
    }
    
    /**
     * Handle mouse wheel for zooming
     */
    handleWheel(e) {
        e.preventDefault();
        
        // Check if Ctrl key is pressed (zoom mode)
        if (e.ctrlKey || e.metaKey) {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            this.zoomToPoint(x, y, -e.deltaY);
        } else {
            // Pan with wheel
            this.pan(-e.deltaX, -e.deltaY);
        }
    }
    
    /**
     * Handle mouse down
     */
    handleMouseDown(e) {
        // Check if spacebar is pressed (pan mode)
        if (this.isSpacePressed || e.button === 1) {
            this.isPanning = true;
            this.panStart = { x: e.clientX, y: e.clientY };
            this.lastMousePos = { x: e.clientX, y: e.clientY };
            this.canvas.style.cursor = 'grabbing';
        }
    }
    
    /**
     * Handle mouse move
     */
    handleMouseMove(e) {
        if (this.isPanning) {
            const dx = e.clientX - this.lastMousePos.x;
            const dy = e.clientY - this.lastMousePos.y;
            this.pan(dx, dy);
            this.lastMousePos = { x: e.clientX, y: e.clientY };
        }
    }
    
    /**
     * Handle mouse up
     */
    handleMouseUp(e) {
        if (this.isPanning) {
            this.isPanning = false;
            this.canvas.style.cursor = this.isSpacePressed ? 'grab' : 'default';
        }
    }
    
    /**
     * Handle key down
     */
    handleKeyDown(e) {
        if (e.code === 'Space' && !this.isSpacePressed) {
            this.isSpacePressed = true;
            this.canvas.style.cursor = 'grab';
        }
    }
    
    /**
     * Handle key up
     */
    handleKeyUp(e) {
        if (e.code === 'Space') {
            this.isSpacePressed = false;
            this.isPanning = false;
            this.canvas.style.cursor = 'default';
        }
    }
    
    /**
     * Handle touch start (mobile)
     */
    handleTouchStart(e) {
        if (e.touches.length === 2) {
            // Two-finger pan
            this.isPanning = true;
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            this.lastMousePos = {
                x: (touch1.clientX + touch2.clientX) / 2,
                y: (touch1.clientY + touch2.clientY) / 2
            };
            this.lastPinchDistance = this.getTouchDistance(e.touches);
        } else if (e.touches.length === 1) {
            // Single touch pan
            this.isPanning = true;
            this.lastMousePos = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY
            };
        }
    }
    
    /**
     * Handle touch move (mobile)
     */
    handleTouchMove(e) {
        e.preventDefault();
        
        if (e.touches.length === 2) {
            // Pinch zoom
            const currentDistance = this.getTouchDistance(e.touches);
            const delta = currentDistance - this.lastPinchDistance;
            
            const touch1 = e.touches[0];
            const touch2 = e.touches[1];
            const centerX = (touch1.clientX + touch2.clientX) / 2;
            const centerY = (touch1.clientY + touch2.clientY) / 2;
            
            this.zoomToPoint(centerX, centerY, -delta * 0.1);
            this.lastPinchDistance = currentDistance;
        } else if (this.isPanning && e.touches.length === 1) {
            // Pan
            const dx = e.touches[0].clientX - this.lastMousePos.x;
            const dy = e.touches[0].clientY - this.lastMousePos.y;
            this.pan(dx, dy);
            this.lastMousePos = {
                x: e.touches[0].clientX,
                y: e.touches[0].clientY
            };
        }
    }
    
    /**
     * Handle touch end (mobile)
     */
    handleTouchEnd(e) {
        if (e.touches.length < 2) {
            this.isPanning = false;
        }
    }
    
    /**
     * Calculate distance between two touches
     */
    getTouchDistance(touches) {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    /**
     * Update state with current transform
     */
    updateState() {
        if (this.state.canvas) {
            this.state.canvas.offset = { x: this.transform.x, y: this.transform.y };
            this.state.canvas.zoom = this.transform.k;
        }
    }
    
    /**
     * Simple event emitter
     */
    emit(event, data) {
        const customEvent = new CustomEvent(`infiniteCanvas:${event}`, { detail: data });
        this.canvas.dispatchEvent(customEvent);
    }
    
    /**
     * Destroy and cleanup
     */
    destroy() {
        this.canvas.removeEventListener('wheel', this.handleWheel);
        this.canvas.removeEventListener('mousedown', this.handleMouseDown);
        this.canvas.removeEventListener('mousemove', this.handleMouseMove);
        this.canvas.removeEventListener('mouseup', this.handleMouseUp);
        this.canvas.removeEventListener('mouseleave', this.handleMouseUp);
        window.removeEventListener('keydown', this.handleKeyDown);
        window.removeEventListener('keyup', this.handleKeyUp);
        this.canvas.removeEventListener('touchstart', this.handleTouchStart);
        this.canvas.removeEventListener('touchmove', this.handleTouchMove);
        this.canvas.removeEventListener('touchend', this.handleTouchEnd);
    }
}
