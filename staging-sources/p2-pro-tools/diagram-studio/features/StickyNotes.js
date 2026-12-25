/**
 * Sticky Notes Module
 * Yellow sticky note shapes with inline text editing
 * Based on tldraw's sticky note implementation
 */

export class StickyNotes {
    constructor(state) {
        this.state = state;
        this.defaultWidth = 200;
        this.defaultHeight = 150;
        this.defaultColor = '#fff740';
        this.defaultTextColor = '#000000';
        this.defaultFontSize = 14;
        this.padding = 10;
        this.cornerRadius = 4;
    }
    
    /**
     * Create a new sticky note
     */
    createStickyNote(x, y, options = {}) {
        return {
            id: `sticky-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            type: 'sticky',
            x: x,
            y: y,
            w: options.width || this.defaultWidth,
            h: options.height || this.defaultHeight,
            color: options.color || this.defaultColor,
            textColor: options.textColor || this.defaultTextColor,
            fontSize: options.fontSize || this.defaultFontSize,
            text: options.text || 'Double-click to edit',
            rotation: 0,
            opacity: 1,
            shadow: true,
            shadowBlur: 8,
            shadowColor: 'rgba(0, 0, 0, 0.2)',
            shadowOffsetX: 3,
            shadowOffsetY: 3,
            locked: false,
            visible: true,
            layerId: options.layerId || null,
            zIndex: options.zIndex || 0,
            // Text editing state
            isEditing: false,
            cursorPosition: 0,
            selectionStart: null,
            selectionEnd: null
        };
    }
    
    /**
     * Render a sticky note
     */
    render(ctx, sticky) {
        ctx.save();
        
        // Apply shadow
        if (sticky.shadow) {
            ctx.shadowColor = sticky.shadowColor || 'rgba(0, 0, 0, 0.2)';
            ctx.shadowBlur = sticky.shadowBlur || 8;
            ctx.shadowOffsetX = sticky.shadowOffsetX || 3;
            ctx.shadowOffsetY = sticky.shadowOffsetY || 3;
        }
        
        // Draw background
        ctx.fillStyle = sticky.color;
        this.drawRoundedRect(ctx, sticky.x, sticky.y, sticky.w, sticky.h, this.cornerRadius);
        ctx.fill();
        
        // Clear shadow for border
        ctx.shadowColor = 'transparent';
        
        // Draw border
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.lineWidth = 1;
        this.drawRoundedRect(ctx, sticky.x, sticky.y, sticky.w, sticky.h, this.cornerRadius);
        ctx.stroke();
        
        // Draw folded corner effect
        this.drawFoldedCorner(ctx, sticky);
        
        // Draw text
        if (sticky.text) {
            this.renderText(ctx, sticky);
        }
        
        // Draw selection if editing
        if (sticky.isEditing) {
            this.renderEditingIndicator(ctx, sticky);
        }
        
        ctx.restore();
    }
    
    /**
     * Draw rounded rectangle
     */
    drawRoundedRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }
    
    /**
     * Draw folded corner effect
     */
    drawFoldedCorner(ctx, sticky) {
        const foldSize = 20;
        const foldX = sticky.x + sticky.w - foldSize;
        const foldY = sticky.y;
        
        // Draw fold shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.beginPath();
        ctx.moveTo(foldX, foldY);
        ctx.lineTo(foldX + foldSize, foldY);
        ctx.lineTo(foldX + foldSize, foldY + foldSize / 2);
        ctx.closePath();
        ctx.fill();
        
        // Draw fold
        ctx.fillStyle = this.darkenColor(sticky.color, 20);
        ctx.beginPath();
        ctx.moveTo(foldX, foldY);
        ctx.lineTo(foldX + foldSize, foldY);
        ctx.lineTo(foldX + foldSize, foldY + foldSize / 2);
        ctx.closePath();
        ctx.fill();
        
        // Draw fold line
        ctx.strokeStyle = this.darkenColor(sticky.color, 40);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(foldX, foldY + foldSize / 2);
        ctx.lineTo(foldX + foldSize, foldY + foldSize / 2);
        ctx.stroke();
    }
    
    /**
     * Render text with wrapping
     */
    renderText(ctx, sticky) {
        const maxWidth = sticky.w - this.padding * 2;
        const maxHeight = sticky.h - this.padding * 2;
        
        ctx.save();
        
        // Text styles
        ctx.fillStyle = sticky.textColor;
        ctx.font = `${sticky.fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        
        // Handle text selection
        if (sticky.isEditing && sticky.selectionStart !== null && sticky.selectionEnd !== null) {
            this.renderSelectedText(ctx, sticky);
        } else {
            this.wrapText(ctx, sticky.text, sticky.x + this.padding, sticky.y + this.padding, maxWidth, maxHeight);
        }
        
        ctx.restore();
    }
    
    /**
     * Render selected text
     */
    renderSelectedText(ctx, sticky) {
        const text = sticky.text;
        const start = Math.min(sticky.selectionStart, sticky.selectionEnd);
        const end = Math.max(sticky.selectionStart, sticky.selectionEnd);
        
        const beforeText = text.substring(0, start);
        const selectedText = text.substring(start, end);
        const afterText = text.substring(end);
        
        // Measure text
        ctx.font = `${sticky.fontSize}px system-ui, -apple-system, sans-serif`;
        const beforeWidth = ctx.measureText(beforeText).width;
        const selectedWidth = ctx.measureText(selectedText).width;
        
        const maxWidth = sticky.w - this.padding * 2;
        const x = sticky.x + this.padding;
        const y = sticky.y + this.padding;
        
        // Render before text
        ctx.fillStyle = sticky.textColor;
        ctx.fillText(beforeText, x, y);
        
        // Render selected text with background
        ctx.fillStyle = 'rgba(33, 150, 243, 0.2)';
        ctx.fillRect(x + beforeWidth, y, selectedWidth, sticky.fontSize * 1.2);
        ctx.fillStyle = sticky.textColor;
        ctx.fillText(selectedText, x + beforeWidth, y);
        
        // Render after text
        ctx.fillStyle = sticky.textColor;
        ctx.fillText(afterText, x + beforeWidth + selectedWidth, y);
    }
    
    /**
     * Wrap text to fit in sticky note
     */
    wrapText(ctx, text, x, y, maxWidth, maxHeight) {
        const lineHeight = sticky.fontSize * 1.4;
        const words = text.split(' ');
        let line = '';
        let currentY = y;
        
        for (let i = 0; i < words.length; i++) {
            const testLine = line + words[i] + ' ';
            const metrics = ctx.measureText(testLine);
            
            if (metrics.width > maxWidth) {
                // Draw current line
                ctx.fillText(line.trim(), x, currentY);
                currentY += lineHeight;
                line = words[i] + ' ';
            } else {
                line = testLine;
            }
        }
        
        // Draw last line
        ctx.fillText(line.trim(), x, currentY);
    }
    
    /**
     * Render editing indicator
     */
    renderEditingIndicator(ctx, sticky) {
        const padding = 4;
        const indicatorWidth = sticky.w - padding * 2;
        const indicatorHeight = sticky.h - padding * 2;
        
        ctx.fillStyle = 'rgba(33, 150, 243, 0.1)';
        ctx.fillRect(sticky.x + padding, sticky.y + padding, indicatorWidth, indicatorHeight);
        
        ctx.strokeStyle = 'rgba(33, 150, 243, 0.3)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(sticky.x + padding, sticky.y + padding, indicatorWidth, indicatorHeight);
        ctx.setLineDash([]);
    }
    
    /**
     * Darken a color by percentage
     */
    darkenColor(hex, percent) {
        const num = parseInt(hex.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.max(0, (num >> 16) - amt);
        const G = Math.max(0, (num >> 8 & 0x00FF) - amt);
        const B = Math.max(0, (num & 0x0000FF) - amt);
        
        return '#' + (0x1000000 | R << 8 | G << 4 | B).toString(16).padStart(6, '0');
    }
    
    /**
     * Check if point is in sticky note
     */
    isPointInSticky(x, y, sticky) {
        return x >= sticky.x && 
               x <= sticky.x + sticky.w && 
               y >= sticky.y && 
               y <= sticky.y + sticky.h;
    }
    
    /**
     * Get sticky note bounds
     */
    getBounds(sticky) {
        return {
            x: sticky.x,
            y: sticky.y,
            w: sticky.w,
            h: sticky.h,
            centerX: sticky.x + sticky.w / 2,
            centerY: sticky.y + sticky.h / 2
        };
    }
    
    /**
     * Resize sticky note
     */
    resizeSticky(sticky, newWidth, newHeight) {
        sticky.w = Math.max(100, newWidth);
        sticky.h = Math.max(80, newHeight);
    }
    
    /**
     * Set sticky note text
     */
    setText(sticky, text) {
        sticky.text = text;
    }
    
    /**
     * Set sticky note color
     */
    setColor(sticky, color) {
        sticky.color = color;
        // Auto-adjust text color for contrast
        sticky.textColor = this.getContrastTextColor(color);
    }
    
    /**
     * Get contrasting text color for background
     */
    getContrastTextColor(bgColor) {
        const hex = bgColor.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        
        // Calculate luminance
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        
        return luminance > 0.5 ? '#000000' : '#ffffff';
    }
    
    /**
     * Set sticky note font size
     */
    setFontSize(sticky, size) {
        sticky.fontSize = Math.max(10, Math.min(24, size));
    }
    
    /**
     * Enable editing mode
     */
    startEditing(sticky) {
        sticky.isEditing = true;
        sticky.selectionStart = null;
        sticky.selectionEnd = sticky.text.length;
    }
    
    /**
     * Stop editing mode
     */
    stopEditing(sticky) {
        sticky.isEditing = false;
        sticky.selectionStart = null;
        sticky.selectionEnd = null;
    }
    
    /**
     * Handle text input for editing
     */
    handleTextInput(sticky, key, char) {
        if (!sticky.isEditing) return;
        
        if (key === 'Enter') {
            // Add newline
            sticky.text += '\n';
            sticky.selectionStart = null;
            sticky.selectionEnd = sticky.text.length;
            return true;
        }
        
        if (key === 'Backspace') {
            if (sticky.selectionStart !== null && sticky.selectionEnd !== null) {
                // Delete selection
                const start = Math.min(sticky.selectionStart, sticky.selectionEnd);
                const end = Math.max(sticky.selectionStart, sticky.selectionEnd);
                sticky.text = sticky.text.substring(0, start) + sticky.text.substring(end);
                sticky.selectionStart = null;
                sticky.selectionEnd = sticky.text.length;
                return true;
            } else {
                // Delete last character
                sticky.text = sticky.text.slice(0, -1);
                sticky.selectionEnd = sticky.text.length;
                return true;
            }
        }
        
        if (key === 'Delete') {
            if (sticky.selectionStart !== null && sticky.selectionEnd !== null) {
                // Delete selection
                const start = Math.min(sticky.selectionStart, sticky.selectionEnd);
                const end = Math.max(sticky.selectionStart, sticky.selectionEnd);
                sticky.text = sticky.text.substring(0, start) + sticky.text.substring(end);
                sticky.selectionStart = null;
                sticky.selectionEnd = sticky.text.length;
                return true;
            }
        }
        
        if (char.length === 1 && !char.match(/[\x00-\x1F\x7F-\x9F]/)) {
            // Insert character
            const start = sticky.selectionStart !== null ? sticky.selectionStart : sticky.selectionEnd;
            sticky.text = sticky.text.substring(0, start) + char + sticky.text.substring(start);
            sticky.selectionStart = start + 1;
            sticky.selectionEnd = start + 1;
            return true;
        }
        
        return false;
    }
    
    /**
     * Handle mouse click for text editing
     */
    handleMouseClick(sticky, x, y) {
        if (!this.isPointInSticky(x, y, sticky)) return;
        
        // Calculate text position
        const textX = x - sticky.x - this.padding;
        const textY = y - sticky.y - this.padding;
        
        // Simple estimation of cursor position
        const avgCharWidth = sticky.fontSize * 0.6;
        const lineHeight = sticky.fontSize * 1.4;
        
        const estimatedCharIndex = Math.floor(textX / avgCharWidth);
        const estimatedLineIndex = Math.floor(textY / lineHeight);
        
        sticky.selectionStart = estimatedCharIndex;
        sticky.selectionEnd = estimatedCharIndex;
        sticky.isEditing = true;
    }
    
    /**
     * Get default settings
     */
    getDefaults() {
        return {
            width: this.defaultWidth,
            height: this.defaultHeight,
            color: this.defaultColor,
            textColor: this.defaultTextColor,
            fontSize: this.defaultFontSize,
            padding: this.padding,
            cornerRadius: this.cornerRadius
        };
    }
    
    /**
     * Set default settings
     */
    setDefaults(settings) {
        if (settings.width) this.defaultWidth = settings.width;
        if (settings.height) this.defaultHeight = settings.height;
        if (settings.color) this.defaultColor = settings.color;
        if (settings.textColor) this.defaultTextColor = settings.textColor;
        if (settings.fontSize) this.defaultFontSize = settings.fontSize;
        if (settings.padding) this.padding = settings.padding;
        if (settings.cornerRadius) this.cornerRadius = settings.cornerRadius;
    }
}
