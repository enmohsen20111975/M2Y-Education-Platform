/**
 * Context Menu Module
 * Right-click menu with context-sensitive options
 * Based on tldraw's context menu implementation
 */

export class ContextMenu {
    constructor() {
        this.menu = null;
        this.visible = false;
        this.items = [];
        this.target = null;
        this.position = { x: 0, y: 0 };
        
        // Settings
        this.animationDuration = 150;
        this.closeOnClickOutside = true;
    }
    
    /**
     * Show context menu at position
     */
    show(x, y, items, target = null) {
        this.hide();
        
        this.items = items;
        this.target = target;
        this.position = { x, y };
        
        // Create menu element
        this.menu = document.createElement('div');
        this.menu.className = 'context-menu';
        this.menu.setAttribute('role', 'menu');
        this.menu.setAttribute('aria-label', 'Context menu');
        
        // Add menu items
        items.forEach(item => {
            const menuItem = this.createMenuItem(item);
            this.menu.appendChild(menuItem);
        });
        
        // Position menu
        this.positionMenu(x, y);
        
        // Add to DOM
        document.body.appendChild(this.menu);
        
        // Animate in
        requestAnimationFrame(() => {
            this.menu.classList.add('visible');
        });
        
        // Setup close handlers
        this.setupCloseHandlers();
        
        this.visible = true;
        
        // Emit show event
        this.emit('show', { x, y, items });
    }
    
    /**
     * Position menu to fit in viewport
     */
    positionMenu(x, y) {
        const menuWidth = 220;
        const menuHeight = this.items.length * 40;
        
        // Get viewport dimensions
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        // Calculate position
        let posX = x;
        let posY = y;
        
        // Adjust if too far right
        if (posX + menuWidth > viewportWidth) {
            posX = viewportWidth - menuWidth - 10;
        }
        
        // Adjust if too far down
        if (posY + menuHeight > viewportHeight) {
            posY = viewportHeight - menuHeight - 10;
        }
        
        // Apply position
        this.menu.style.cssText = `
            left: ${posX}px;
            top: ${posY}px;
        `;
    }
    
    /**
     * Create menu item
     */
    createMenuItem(item) {
        const div = document.createElement('div');
        div.className = 'context-menu-item';
        div.setAttribute('role', 'menuitem');
        
        if (item.separator) {
            div.className += ' separator';
            div.setAttribute('aria-hidden', 'true');
            return div;
        }
        
        if (item.disabled) {
            div.className += ' disabled';
            div.setAttribute('aria-disabled', 'true');
        }
        
        if (item.danger) {
            div.className += ' danger';
        }
        
        // Build HTML content
        let html = '';
        
        if (item.icon) {
            html += `<span class="icon">${item.icon}</span>`;
        }
        
        if (item.label) {
            html += `<span class="label">${item.label}</span>`;
        }
        
        if (item.shortcut) {
            html += `<span class="shortcut">${item.shortcut}</span>`;
        }
        
        if (item.submenu) {
            html += `<span class="submenu-arrow">▶</span>`;
        }
        
        div.innerHTML = html;
        
        // Add click handler
        if (!item.disabled && item.action) {
            div.addEventListener('click', (e) => {
                e.stopPropagation();
                item.action(item);
                this.hide();
            });
        }
        
        // Add keyboard support
        if (!item.disabled) {
            div.setAttribute('tabindex', '0');
            div.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    item.action(item);
                    this.hide();
                }
            });
        }
        
        // Add hover effect
        if (!item.disabled) {
            div.addEventListener('mouseenter', () => {
                div.classList.add('hover');
            });
            div.addEventListener('mouseleave', () => {
                div.classList.remove('hover');
            });
        }
        
        return div;
    }
    
    /**
     * Hide context menu
     */
    hide() {
        if (this.menu) {
            this.menu.classList.remove('visible');
            
            // Wait for animation to complete
            setTimeout(() => {
                if (this.menu && this.menu.parentNode) {
                    this.menu.remove();
                }
                this.menu = null;
            }, this.animationDuration);
        }
        
        this.visible = false;
        this.removeCloseHandlers();
        
        // Emit hide event
        this.emit('hide');
    }
    
    /**
     * Setup close handlers
     */
    setupCloseHandlers() {
        if (!this.closeOnClickOutside) return;
        
        this.clickHandler = (e) => {
            if (!e.target.closest('.context-menu')) {
                this.hide();
            }
        };
        
        this.escapeHandler = (e) => {
            if (e.key === 'Escape') {
                this.hide();
            }
        };
        
        // Add listeners with slight delay
        setTimeout(() => {
            document.addEventListener('click', this.clickHandler);
            document.addEventListener('keydown', this.escapeHandler);
        }, 10);
    }
    
    /**
     * Remove close handlers
     */
    removeCloseHandlers() {
        if (this.clickHandler) {
            document.removeEventListener('click', this.clickHandler);
            this.clickHandler = null;
        }
        
        if (this.escapeHandler) {
            document.removeEventListener('keydown', this.escapeHandler);
            this.escapeHandler = null;
        }
    }
    
    /**
     * Check if menu is visible
     */
    isVisible() {
        return this.visible;
    }
    
    /**
     * Get menu element
     */
    getMenuElement() {
        return this.menu;
    }
    
    /**
     * Get target element
     */
    getTarget() {
        return this.target;
    }
    
    /**
     * Get menu items
     */
    getItems() {
        return this.items;
    }
    
    /**
     * Update menu items
     */
    updateItems(items) {
        if (this.menu && this.visible) {
            // Clear current items
            this.menu.innerHTML = '';
            
            // Add new items
            items.forEach(item => {
                const menuItem = this.createMenuItem(item);
                this.menu.appendChild(menuItem);
            });
        }
        
        this.items = items;
    }
    
    /**
     * Set animation duration
     */
    setAnimationDuration(duration) {
        this.animationDuration = Math.max(0, Math.min(500, duration));
    }
    
    /**
     * Enable/disable close on click outside
     */
    setCloseOnClickOutside(enabled) {
        this.closeOnClickOutside = enabled;
    }
    
    /**
     * Simple event emitter
     */
    emit(event, data = {}) {
        const customEvent = new CustomEvent(`contextMenu:${event}`, { detail: data });
        document.dispatchEvent(customEvent);
    }
    
    /**
     * Listen to context menu events
     */
    on(event, callback) {
        document.addEventListener(`contextMenu:${event}`, (e) => {
            callback(e.detail);
        });
    }
    
    /**
     * Remove event listener
     */
    off(event, callback) {
        document.removeEventListener(`contextMenu:${event}`, callback);
    }
    
    /**
     * Predefined menu builders
     */
    static buildShapeMenu(shape, actions) {
        return [
            {
                label: 'Copy',
                icon: '📋',
                shortcut: 'Ctrl+C',
                action: () => actions.copy?.(shape)
            },
            {
                label: 'Cut',
                icon: '✂️',
                shortcut: 'Ctrl+X',
                action: () => actions.cut?.(shape)
            },
            {
                label: 'Duplicate',
                icon: '📑',
                shortcut: 'Ctrl+D',
                action: () => actions.duplicate?.(shape)
            },
            { separator: true },
            {
                label: 'Bring to Front',
                icon: '⬆️',
                action: () => actions.bringToFront?.(shape)
            },
            {
                label: 'Send to Back',
                icon: '⬇️',
                action: () => actions.sendToBack?.(shape)
            },
            { separator: true },
            {
                label: 'Lock',
                icon: '🔒',
                action: () => actions.lock?.(shape)
            },
            {
                label: 'Delete',
                icon: '🗑',
                shortcut: 'Del',
                danger: true,
                action: () => actions.delete?.(shape)
            }
        ];
    }
    
    static buildCanvasMenu(actions) {
        return [
            {
                label: 'Paste',
                icon: '📄',
                shortcut: 'Ctrl+V',
                action: () => actions.paste?.()
            },
            {
                label: 'Select All',
                icon: '⬜',
                shortcut: 'Ctrl+A',
                action: () => actions.selectAll?.()
            },
            { separator: true },
            {
                label: 'Zoom In',
                icon: '🔍+',
                shortcut: 'Ctrl++',
                action: () => actions.zoomIn?.()
            },
            {
                label: 'Zoom Out',
                icon: '🔍-',
                shortcut: 'Ctrl+-',
                action: () => actions.zoomOut?.()
            },
            {
                label: 'Reset View',
                icon: '🎯',
                action: () => actions.resetView?.()
            },
            { separator: true },
            {
                label: 'Fit to Screen',
                icon: '📐',
                action: () => actions.fitToScreen?.()
            }
        ];
    }
    
    static buildConnectionMenu(connection, actions) {
        return [
            {
                label: 'Edit Label',
                icon: '✏️',
                action: () => actions.editLabel?.(connection)
            },
            {
                label: 'Change Style',
                icon: '🎨',
                action: () => actions.changeStyle?.(connection)
            },
            { separator: true },
            {
                label: 'Delete',
                icon: '🗑',
                shortcut: 'Del',
                danger: true,
                action: () => actions.delete?.(connection)
            }
        ];
    }
    
    /**
     * Destroy and cleanup
     */
    destroy() {
        this.hide();
        this.removeCloseHandlers();
        this.items = [];
        this.target = null;
    }
}
