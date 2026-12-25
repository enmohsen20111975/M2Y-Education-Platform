/**
 * Export Module
 * Handles exporting diagrams to various formats (PNG, SVG, PDF, JSON)
 */

import { Utils } from '../core/Utils.js';

export class ExportModule {
    constructor(canvas, state) {
        this.canvas = canvas;
        this.state = state;
    }

    // Export to PNG
    exportPNG(filename = 'diagram.png', options = {}) {
        const {
            quality = 1,
            backgroundColor = '#ffffff',
            padding = 20,
            scale = 2
        } = options;

        // Create temporary canvas
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        // Calculate bounds
        const bounds = this.getDiagramBounds();
        if (!bounds) {
            Utils.notify('No shapes to export', 'error');
            return;
        }

        // Set canvas size with padding
        tempCanvas.width = (bounds.w + padding * 2) * scale;
        tempCanvas.height = (bounds.h + padding * 2) * scale;
        
        // Scale context
        tempCtx.scale(scale, scale);
        
        // Fill background
        tempCtx.fillStyle = backgroundColor;
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        
        // Translate to include padding and offset
        tempCtx.translate(padding - bounds.x, padding - bounds.y);
        
        // Render shapes and connections
        this.renderToContext(tempCtx);
        
        // Download
        const dataURL = tempCanvas.toDataURL('image/png', quality);
        this.downloadDataURL(dataURL, filename);
        
        Utils.notify('PNG exported successfully', 'success');
    }

    // Export to SVG
    exportSVG(filename = 'diagram.svg', options = {}) {
        const {
            backgroundColor = '#ffffff',
            padding = 20
        } = options;

        const bounds = this.getDiagramBounds();
        if (!bounds) {
            Utils.notify('No shapes to export', 'error');
            return;
        }

        const width = bounds.w + padding * 2;
        const height = bounds.h + padding * 2;
        const offsetX = padding - bounds.x;
        const offsetY = padding - bounds.y;

        let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" fill="${backgroundColor}"/>
  <g transform="translate(${offsetX}, ${offsetY})">
`;

        // Render connections
        this.state.connections.forEach(conn => {
            svg += this.connectionToSVG(conn);
        });

        // Render shapes
        this.state.shapes.forEach(shape => {
            svg += this.shapeToSVG(shape);
        });

        svg += '  </g>\n</svg>';

        Utils.downloadFile(svg, filename, 'image/svg+xml');
        Utils.notify('SVG exported successfully', 'success');
    }

    // Export to PDF (using jsPDF library if available)
    exportPDF(filename = 'diagram.pdf', options = {}) {
        if (typeof jsPDF === 'undefined') {
            Utils.notify('PDF export requires jsPDF library', 'error');
            return;
        }

        const {
            orientation = 'landscape',
            format = 'a4'
        } = options;

        const bounds = this.getDiagramBounds();
        if (!bounds) {
            Utils.notify('No shapes to export', 'error');
            return;
        }

        // Create PDF
        const pdf = new jsPDF(orientation, 'pt', format);
        
        // Export as image first
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        const scale = 2;
        tempCanvas.width = bounds.w * scale;
        tempCanvas.height = bounds.h * scale;
        tempCtx.scale(scale, scale);
        tempCtx.translate(-bounds.x, -bounds.y);
        
        this.renderToContext(tempCtx);
        
        const imgData = tempCanvas.toDataURL('image/png');
        
        // Add to PDF
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const ratio = Math.min(pdfWidth / bounds.w, pdfHeight / bounds.h);
        const w = bounds.w * ratio;
        const h = bounds.h * ratio;
        const x = (pdfWidth - w) / 2;
        const y = (pdfHeight - h) / 2;
        
        pdf.addImage(imgData, 'PNG', x, y, w, h);
        pdf.save(filename);
        
        Utils.notify('PDF exported successfully', 'success');
    }

    // Export to JSON
    exportJSON(filename = 'diagram.json') {
        const data = this.state.exportState();
        const json = JSON.stringify(data, null, 2);
        Utils.downloadFile(json, filename, 'application/json');
        Utils.notify('JSON exported successfully', 'success');
    }

    // Helper: Get diagram bounds
    getDiagramBounds() {
        if (this.state.shapes.length === 0) return null;

        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;

        this.state.shapes.forEach(shape => {
            minX = Math.min(minX, shape.x);
            minY = Math.min(minY, shape.y);
            maxX = Math.max(maxX, shape.x + shape.w);
            maxY = Math.max(maxY, shape.y + shape.h);
        });

        return {
            x: minX,
            y: minY,
            w: maxX - minX,
            h: maxY - minY
        };
    }

    // Helper: Render to context
    renderToContext(ctx) {
        // Render connections
        this.state.connections.forEach(conn => {
            const fromShape = this.state.getShape(conn.from);
            const toShape = this.state.getShape(conn.to);
            if (!fromShape || !toShape) return;

            ctx.strokeStyle = conn.stroke || '#000000';
            ctx.lineWidth = conn.lineWidth || 2;
            ctx.setLineDash(conn.dashed ? [5, 5] : []);

            const from = this.getShapeCenter(fromShape);
            const to = this.getShapeCenter(toShape);

            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.lineTo(to.x, to.y);
            ctx.stroke();

            if (conn.arrow !== false) {
                this.drawArrow(ctx, from.x, from.y, to.x, to.y);
            }
        });

        // Render shapes
        this.state.shapes.forEach(shape => {
            ctx.fillStyle = shape.fill || '#ffffff';
            ctx.strokeStyle = shape.stroke || '#000000';
            ctx.lineWidth = shape.lineWidth || 2;
            ctx.setLineDash([]);

            // Draw shape
            if (shape.type === 'circle') {
                const cx = shape.x + shape.w / 2;
                const cy = shape.y + shape.h / 2;
                const r = Math.min(shape.w, shape.h) / 2;
                ctx.beginPath();
                ctx.arc(cx, cy, r, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
            } else {
                ctx.fillRect(shape.x, shape.y, shape.w, shape.h);
                ctx.strokeRect(shape.x, shape.y, shape.w, shape.h);
            }

            // Draw text
            if (shape.text) {
                ctx.fillStyle = shape.textColor || '#000000';
                ctx.font = `${shape.fontSize || 14}px ${shape.fontFamily || 'Arial'}`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(shape.text, shape.x + shape.w / 2, shape.y + shape.h / 2);
            }
        });
    }

    // Helper: Shape to SVG
    shapeToSVG(shape) {
        let svg = '';
        const fill = shape.fill || '#ffffff';
        const stroke = shape.stroke || '#000000';
        const lineWidth = shape.lineWidth || 2;

        if (shape.type === 'circle') {
            const cx = shape.x + shape.w / 2;
            const cy = shape.y + shape.h / 2;
            const r = Math.min(shape.w, shape.h) / 2;
            svg += `    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${lineWidth}"/>\n`;
        } else {
            svg += `    <rect x="${shape.x}" y="${shape.y}" width="${shape.w}" height="${shape.h}" fill="${fill}" stroke="${stroke}" stroke-width="${lineWidth}"/>\n`;
        }

        if (shape.text) {
            const cx = shape.x + shape.w / 2;
            const cy = shape.y + shape.h / 2;
            const fontSize = shape.fontSize || 14;
            const textColor = shape.textColor || '#000000';
            svg += `    <text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-size="${fontSize}" fill="${textColor}">${this.escapeXML(shape.text)}</text>\n`;
        }

        return svg;
    }

    // Helper: Connection to SVG
    connectionToSVG(conn) {
        const fromShape = this.state.getShape(conn.from);
        const toShape = this.state.getShape(conn.to);
        if (!fromShape || !toShape) return '';

        const from = this.getShapeCenter(fromShape);
        const to = this.getShapeCenter(toShape);
        const stroke = conn.stroke || '#000000';
        const lineWidth = conn.lineWidth || 2;
        const dashArray = conn.dashed ? '5,5' : 'none';

        let svg = `    <line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="${stroke}" stroke-width="${lineWidth}" stroke-dasharray="${dashArray}"/>\n`;

        if (conn.arrow !== false) {
            const angle = Math.atan2(to.y - from.y, to.x - from.x);
            const arrowSize = 10;
            const x1 = to.x - arrowSize * Math.cos(angle - Math.PI / 6);
            const y1 = to.y - arrowSize * Math.sin(angle - Math.PI / 6);
            const x2 = to.x - arrowSize * Math.cos(angle + Math.PI / 6);
            const y2 = to.y - arrowSize * Math.sin(angle + Math.PI / 6);
            
            svg += `    <polygon points="${to.x},${to.y} ${x1},${y1} ${x2},${y2}" fill="${stroke}"/>\n`;
        }

        return svg;
    }

    // Helper: Get shape center
    getShapeCenter(shape) {
        return {
            x: shape.x + shape.w / 2,
            y: shape.y + shape.h / 2
        };
    }

    // Helper: Draw arrow
    drawArrow(ctx, fromX, fromY, toX, toY, size = 10) {
        const angle = Math.atan2(toY - fromY, toX - fromX);
        ctx.save();
        ctx.translate(toX, toY);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-size, -size / 2);
        ctx.lineTo(-size, size / 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }

    // Helper: Download data URL
    downloadDataURL(dataURL, filename) {
        const link = document.createElement('a');
        link.href = dataURL;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    // Helper: Escape XML
    escapeXML(str) {
        return str
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;');
    }
}
