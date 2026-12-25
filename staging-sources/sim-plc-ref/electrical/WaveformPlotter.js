/**
 * Professional Waveform Plotter
 * Real-time oscilloscope-style plotting for circuit simulation results
 * Supports multiple traces, zoom, pan, cursors, and measurements
 */

export class WaveformPlotter {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            console.error(`Canvas ${canvasId} not found`);
            return;
        }
        
        this.ctx = this.canvas.getContext('2d');
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        // Plot configuration
        this.config = {
            title: options.title || 'Waveform',
            xlabel: options.xlabel || 'Time (s)',
            ylabel: options.ylabel || 'Voltage (V)',
            gridColor: options.gridColor || '#333',
            backgroundColor: options.backgroundColor || '#1a1a2e',
            textColor: options.textColor || '#fff',
            ...options
        };
        
        // Traces storage
        this.traces = [];
        
        // View parameters
        this.xMin = 0;
        this.xMax = 0.01; // 10ms default
        this.yMin = -10;
        this.yMax = 10;
        
        // Margins for axes labels
        this.margin = {
            left: 60,
            right: 30,
            top: 40,
            bottom: 50
        };
        
        // Cursor system
        this.cursors = {
            enabled: false,
            cursor1: { x: null, visible: false },
            cursor2: { x: null, visible: false }
        };
        
        // Mouse interaction
        this.setupInteraction();
    }
    
    /**
     * Add a trace to the plot
     * @param {Object} trace - {x[], y[], label, color, lineWidth}
     */
    addTrace(trace) {
        const defaultTrace = {
            x: trace.x || [],
            y: trace.y || [],
            label: trace.label || `Trace ${this.traces.length + 1}`,
            color: trace.color || this.getDefaultColor(this.traces.length),
            lineWidth: trace.lineWidth || 2,
            visible: true
        };
        
        this.traces.push(defaultTrace);
        this.autoscale();
    }
    
    /**
     * Clear all traces
     */
    clearTraces() {
        this.traces = [];
    }
    
    /**
     * Set X-axis range
     */
    setXRange(xMin, xMax) {
        this.xMin = xMin;
        this.xMax = xMax;
    }
    
    /**
     * Set Y-axis range
     */
    setYRange(yMin, yMax) {
        this.yMin = yMin;
        this.yMax = yMax;
    }
    
    /**
     * Autoscale axes to fit data
     */
    autoscale() {
        if (this.traces.length === 0) return;
        
        let xMin = Infinity, xMax = -Infinity;
        let yMin = Infinity, yMax = -Infinity;
        
        this.traces.forEach(trace => {
            if (!trace.visible) return;
            
            trace.x.forEach(x => {
                if (x < xMin) xMin = x;
                if (x > xMax) xMax = x;
            });
            
            trace.y.forEach(y => {
                if (y < yMin) yMin = y;
                if (y > yMax) yMax = y;
            });
        });
        
        // Add 10% margin
        const xMargin = (xMax - xMin) * 0.1;
        const yMargin = (yMax - yMin) * 0.1;
        
        this.xMin = xMin - xMargin;
        this.xMax = xMax + xMargin;
        this.yMin = yMin - yMargin;
        this.yMax = yMax + yMargin;
    }
    
    /**
     * Convert data coordinates to canvas coordinates
     */
    dataToCanvas(x, y) {
        const plotWidth = this.width - this.margin.left - this.margin.right;
        const plotHeight = this.height - this.margin.top - this.margin.bottom;
        
        const canvasX = this.margin.left + ((x - this.xMin) / (this.xMax - this.xMin)) * plotWidth;
        const canvasY = this.margin.top + plotHeight - ((y - this.yMin) / (this.yMax - this.yMin)) * plotHeight;
        
        return { x: canvasX, y: canvasY };
    }
    
    /**
     * Convert canvas coordinates to data coordinates
     */
    canvasToData(canvasX, canvasY) {
        const plotWidth = this.width - this.margin.left - this.margin.right;
        const plotHeight = this.height - this.margin.top - this.margin.bottom;
        
        const x = this.xMin + ((canvasX - this.margin.left) / plotWidth) * (this.xMax - this.xMin);
        const y = this.yMin + ((this.margin.top + plotHeight - canvasY) / plotHeight) * (this.yMax - this.yMin);
        
        return { x, y };
    }
    
    /**
     * Draw the complete plot
     */
    draw() {
        // Clear canvas
        this.ctx.fillStyle = this.config.backgroundColor;
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Draw grid
        this.drawGrid();
        
        // Draw axes
        this.drawAxes();
        
        // Draw traces
        this.traces.forEach(trace => {
            if (trace.visible) {
                this.drawTrace(trace);
            }
        });
        
        // Draw legend
        this.drawLegend();
        
        // Draw cursors
        if (this.cursors.enabled) {
            this.drawCursors();
        }
        
        // Draw title
        this.drawTitle();
    }
    
    /**
     * Draw grid
     */
    drawGrid() {
        this.ctx.strokeStyle = this.config.gridColor;
        this.ctx.lineWidth = 0.5;
        this.ctx.setLineDash([2, 2]);
        
        const plotWidth = this.width - this.margin.left - this.margin.right;
        const plotHeight = this.height - this.margin.top - this.margin.bottom;
        
        // Vertical grid lines (10 divisions)
        for (let i = 0; i <= 10; i++) {
            const x = this.margin.left + (i / 10) * plotWidth;
            this.ctx.beginPath();
            this.ctx.moveTo(x, this.margin.top);
            this.ctx.lineTo(x, this.margin.top + plotHeight);
            this.ctx.stroke();
        }
        
        // Horizontal grid lines (8 divisions)
        for (let i = 0; i <= 8; i++) {
            const y = this.margin.top + (i / 8) * plotHeight;
            this.ctx.beginPath();
            this.ctx.moveTo(this.margin.left, y);
            this.ctx.lineTo(this.margin.left + plotWidth, y);
            this.ctx.stroke();
        }
        
        this.ctx.setLineDash([]);
    }
    
    /**
     * Draw axes with labels
     */
    drawAxes() {
        this.ctx.strokeStyle = this.config.textColor;
        this.ctx.fillStyle = this.config.textColor;
        this.ctx.lineWidth = 2;
        this.ctx.font = '12px Arial';
        
        const plotWidth = this.width - this.margin.left - this.margin.right;
        const plotHeight = this.height - this.margin.top - this.margin.bottom;
        
        // X-axis
        this.ctx.beginPath();
        this.ctx.moveTo(this.margin.left, this.margin.top + plotHeight);
        this.ctx.lineTo(this.margin.left + plotWidth, this.margin.top + plotHeight);
        this.ctx.stroke();
        
        // Y-axis
        this.ctx.beginPath();
        this.ctx.moveTo(this.margin.left, this.margin.top);
        this.ctx.lineTo(this.margin.left, this.margin.top + plotHeight);
        this.ctx.stroke();
        
        // X-axis tick labels
        for (let i = 0; i <= 10; i++) {
            const x = this.margin.left + (i / 10) * plotWidth;
            const dataX = this.xMin + (i / 10) * (this.xMax - this.xMin);
            const label = this.formatNumber(dataX);
            
            this.ctx.fillText(label, x - 15, this.margin.top + plotHeight + 20);
        }
        
        // Y-axis tick labels
        for (let i = 0; i <= 8; i++) {
            const y = this.margin.top + plotHeight - (i / 8) * plotHeight;
            const dataY = this.yMin + (i / 8) * (this.yMax - this.yMin);
            const label = this.formatNumber(dataY);
            
            this.ctx.fillText(label, this.margin.left - 40, y + 5);
        }
        
        // Axis labels
        this.ctx.font = '14px Arial';
        this.ctx.fillText(this.config.xlabel, this.margin.left + plotWidth / 2 - 30, this.height - 10);
        
        this.ctx.save();
        this.ctx.translate(15, this.margin.top + plotHeight / 2);
        this.ctx.rotate(-Math.PI / 2);
        this.ctx.fillText(this.config.ylabel, -30, 0);
        this.ctx.restore();
    }
    
    /**
     * Draw a single trace
     */
    drawTrace(trace) {
        if (trace.x.length === 0 || trace.y.length === 0) return;
        
        this.ctx.strokeStyle = trace.color;
        this.ctx.lineWidth = trace.lineWidth;
        this.ctx.setLineDash([]);
        
        this.ctx.beginPath();
        
        for (let i = 0; i < trace.x.length; i++) {
            const point = this.dataToCanvas(trace.x[i], trace.y[i]);
            
            if (i === 0) {
                this.ctx.moveTo(point.x, point.y);
            } else {
                this.ctx.lineTo(point.x, point.y);
            }
        }
        
        this.ctx.stroke();
    }
    
    /**
     * Draw legend
     */
    drawLegend() {
        if (this.traces.length === 0) return;
        
        const legendX = this.width - 150;
        const legendY = this.margin.top + 10;
        const lineHeight = 20;
        
        this.ctx.font = '12px Arial';
        
        this.traces.forEach((trace, index) => {
            const y = legendY + index * lineHeight;
            
            // Line sample
            this.ctx.strokeStyle = trace.color;
            this.ctx.lineWidth = trace.lineWidth;
            this.ctx.beginPath();
            this.ctx.moveTo(legendX, y);
            this.ctx.lineTo(legendX + 30, y);
            this.ctx.stroke();
            
            // Label
            this.ctx.fillStyle = this.config.textColor;
            this.ctx.fillText(trace.label, legendX + 35, y + 5);
        });
    }
    
    /**
     * Draw measurement cursors
     */
    drawCursors() {
        this.ctx.strokeStyle = '#ffff00';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        
        const plotHeight = this.height - this.margin.top - this.margin.bottom;
        
        if (this.cursors.cursor1.visible && this.cursors.cursor1.x !== null) {
            const point = this.dataToCanvas(this.cursors.cursor1.x, 0);
            this.ctx.beginPath();
            this.ctx.moveTo(point.x, this.margin.top);
            this.ctx.lineTo(point.x, this.margin.top + plotHeight);
            this.ctx.stroke();
        }
        
        if (this.cursors.cursor2.visible && this.cursors.cursor2.x !== null) {
            const point = this.dataToCanvas(this.cursors.cursor2.x, 0);
            this.ctx.beginPath();
            this.ctx.moveTo(point.x, this.margin.top);
            this.ctx.lineTo(point.x, this.margin.top + plotHeight);
            this.ctx.stroke();
        }
        
        this.ctx.setLineDash([]);
    }
    
    /**
     * Draw title
     */
    drawTitle() {
        this.ctx.fillStyle = this.config.textColor;
        this.ctx.font = 'bold 16px Arial';
        this.ctx.fillText(this.config.title, this.margin.left, 25);
    }
    
    /**
     * Format number for display
     */
    formatNumber(num) {
        if (Math.abs(num) >= 1e6) return (num / 1e6).toFixed(2) + 'M';
        if (Math.abs(num) >= 1e3) return (num / 1e3).toFixed(2) + 'k';
        if (Math.abs(num) >= 1) return num.toFixed(2);
        if (Math.abs(num) >= 1e-3) return (num * 1e3).toFixed(2) + 'm';
        if (Math.abs(num) >= 1e-6) return (num * 1e6).toFixed(2) + 'µ';
        if (Math.abs(num) >= 1e-9) return (num * 1e9).toFixed(2) + 'n';
        return num.toExponential(2);
    }
    
    /**
     * Get default color for trace
     */
    getDefaultColor(index) {
        const colors = ['#00ff00', '#ff0000', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
        return colors[index % colors.length];
    }
    
    /**
     * Setup mouse interaction
     */
    setupInteraction() {
        this.canvas.addEventListener('click', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const data = this.canvasToData(x, 0);
            
            if (this.cursors.enabled) {
                if (!this.cursors.cursor1.visible) {
                    this.cursors.cursor1.x = data.x;
                    this.cursors.cursor1.visible = true;
                } else if (!this.cursors.cursor2.visible) {
                    this.cursors.cursor2.x = data.x;
                    this.cursors.cursor2.visible = true;
                } else {
                    this.cursors.cursor1.visible = false;
                    this.cursors.cursor2.visible = false;
                }
                this.draw();
            }
        });
    }
    
    /**
     * Enable cursors
     */
    enableCursors() {
        this.cursors.enabled = true;
    }
    
    /**
     * Disable cursors
     */
    disableCursors() {
        this.cursors.enabled = false;
        this.cursors.cursor1.visible = false;
        this.cursors.cursor2.visible = false;
    }
    
    /**
     * Get cursor measurements
     */
    getCursorMeasurements() {
        if (!this.cursors.cursor1.visible || !this.cursors.cursor2.visible) {
            return null;
        }
        
        const dt = Math.abs(this.cursors.cursor2.x - this.cursors.cursor1.x);
        const frequency = dt > 0 ? 1 / dt : 0;
        
        return {
            deltaTime: dt,
            frequency: frequency
        };
    }
}
