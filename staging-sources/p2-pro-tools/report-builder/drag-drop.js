// Drag and Drop Manager
class DragDropManager {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.isDragging = false;
        this.draggedElement = null;
        this.dragOffset = { x: 0, y: 0 };
        this.originalPosition = { x: 0, y: 0 };
        this.currentPosition = { x: 0, y: 0 };
        this.snapToGrid = true;
        this.gridSize = 8;
        this.dragThreshold = 5;

        // Canvas panning
        this.isPanning = false;
        this.panStart = { x: 0, y: 0 };
        this.scrollStart = { x: 0, y: 0 };

        this.selection = {
            components: [],
            startX: 0,
            startY: 0,
            isActive: false
        };

        this.init();
    }

    init() {
        this.setupEventListeners();
        // Wait for DOM to be ready before setting up drag-drop
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupComponentPaletteDragDrop();
                this.setupCanvasInteractions();
            });
        } else {
            // DOM is already ready, set up immediately
            setTimeout(() => {
                this.setupComponentPaletteDragDrop();
                this.setupCanvasInteractions();
            }, 100);
        }
    }

    setupEventListeners() {
        // Document-wide mouse events for dragging components
        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', (e) => this.handleMouseUp(e));

        // Prevent default drag behavior ONLY on images, not on component items
        document.addEventListener('dragstart', (e) => {
            // Don't prevent dragstart on component items
            if (!e.target.classList.contains('component-item')) {
                e.preventDefault();
            }
        });

        // Touch events for mobile support
        document.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        document.addEventListener('touchend', (e) => this.handleTouchEnd(e));
        document.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
    }

    setupComponentPaletteDragDrop() {
        // Prevent multiple setups
        if (this._setupComplete) {
            console.log('Drag-drop already set up, skipping');
            return;
        }

        // Make component palette items draggable
        const componentItems = document.querySelectorAll('.component-item');
        console.log('Setting up drag-drop for', componentItems.length, 'components');

        componentItems.forEach(item => {
            item.setAttribute('draggable', 'true');

            item.addEventListener('dragstart', (e) => {
                console.log('Drag started:', item.dataset.type);
                this.handleDragStart(e, item);
            });

            item.addEventListener('dragend', (e) => {
                console.log('Drag ended');
                this.handleDragEnd(e);
            });
        });

        // Make canvas a drop zone
        const canvas = document.getElementById('canvas');
        const canvasWrapper = document.getElementById('canvas-wrapper');
        const canvasContainer = document.getElementById('canvas-container');

        if (canvas) {
            console.log('✅ Canvas found, setting up drop zone on canvas ID:', canvas.id);
            canvas.addEventListener('dragover', (e) => {
                console.log('📍 DRAGOVER on canvas');
                this.handleDragOver(e);
            });
            canvas.addEventListener('drop', (e) => {
                console.log('📍 DROP EVENT LISTENER TRIGGERED on canvas!');
                this.handleDrop(e);
            });
            canvas.addEventListener('dragleave', (e) => this.handleDragLeave(e));
            canvas.addEventListener('dragenter', (e) => {
                e.preventDefault();
                console.log('✓ Drag entered canvas');
                return false;
            });
            console.log('✅ All event listeners attached to canvas');
        } else {
            console.error('❌ Canvas not found!');
        }

        // CRITICAL: Also add to ALL parent containers
        if (canvasWrapper) {
            console.log('Also setting up on canvas-wrapper');
            canvasWrapper.addEventListener('dragover', (e) => this.handleDragOver(e));
            canvasWrapper.addEventListener('drop', (e) => this.handleDrop(e));
        }

        if (canvasContainer) {
            console.log('Also setting up on canvas-container');
            canvasContainer.addEventListener('dragover', (e) => this.handleDragOver(e));
            canvasContainer.addEventListener('drop', (e) => this.handleDrop(e));
        }

        this._setupComplete = true;
    }

    setupCanvasInteractions() {
        const canvas = document.getElementById('canvas');
        const canvasWrapper = document.getElementById('canvas-wrapper');
        if (!canvas || !canvasWrapper) return;

        // Canvas click for deselection
        canvas.addEventListener('click', (e) => {
            if (e.target === canvas) {
                this.dashboard.clearSelection();
            }
        });

        // Canvas panning with middle mouse button or Shift + left click
        canvasWrapper.addEventListener('mousedown', (e) => {
            const componentElement = e.target.closest('.component-instance');
            
            // Middle mouse button (button 1) or Shift + Left click for panning
            if (e.button === 1 || (e.button === 0 && e.shiftKey && !componentElement)) {
                e.preventDefault();
                this.isPanning = true;
                this.panStart = { x: e.clientX, y: e.clientY };
                this.scrollStart = { 
                    x: canvasWrapper.scrollLeft, 
                    y: canvasWrapper.scrollTop 
                };
                canvasWrapper.style.cursor = 'grabbing';
                return;
            }
            
            if (componentElement) {
                // Clicked on a component
                this.handleComponentMouseDown(e);
            } else if (e.target === canvas || e.target.closest('#canvas')) {
                // Clicked on canvas background
                this.dashboard.clearSelection();
            }
        });

        // Canvas wrapper mouse move for panning only
        canvasWrapper.addEventListener('mousemove', (e) => {
            if (this.isPanning) {
                e.preventDefault();
                e.stopPropagation();
                const dx = e.clientX - this.panStart.x;
                const dy = e.clientY - this.panStart.y;
                canvasWrapper.scrollLeft = this.scrollStart.x - dx;
                canvasWrapper.scrollTop = this.scrollStart.y - dy;
            }
        });

        // Canvas wrapper mouse up to stop panning
        canvasWrapper.addEventListener('mouseup', (e) => {
            if (this.isPanning) {
                this.isPanning = false;
                canvasWrapper.style.cursor = '';
            }
        });

        // Reset cursor on mouse leave
        canvasWrapper.addEventListener('mouseleave', () => {
            if (this.isPanning) {
                this.isPanning = false;
                canvasWrapper.style.cursor = '';
            }
        });

        // Context menu
        canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.showContextMenu(e);
        });
    }

    handleDragStart(e, element) {
        const type = element.dataset.type;
        if (!type) {
            console.error('No type attribute found');
            return;
        }

        console.log('Setting drag data for type:', type);

        // Set drag data
        const dragData = {
            type: type,
            componentTemplate: window.ConfigUtils.getComponentTemplate(type)
        };

        e.dataTransfer.setData('application/json', JSON.stringify(dragData));
        e.dataTransfer.setData('text/plain', type); // Fallback
        e.dataTransfer.effectAllowed = 'copy';

        // Visual feedback
        element.style.opacity = '0.5';

        this.isDragging = true;
        this.draggedElement = element;

        console.log('Drag data set successfully');
    }

    createDragImage(e, element) {
        const dragImage = element.cloneNode(true);
        dragImage.style.opacity = '0.8';
        dragImage.style.transform = 'scale(0.8)';
        dragImage.style.pointerEvents = 'none';
        dragImage.style.position = 'absolute';
        dragImage.style.top = '-1000px';
        dragImage.style.left = '-1000px';

        document.body.appendChild(dragImage);

        const rect = element.getBoundingClientRect();
        e.dataTransfer.setDragImage(dragImage, rect.width / 2, rect.height / 2);

        // Remove drag image after a short delay
        setTimeout(() => {
            document.body.removeChild(dragImage);
        }, 0);
    }

    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();

        // CRITICAL: Set dropEffect to allow dropping
        e.dataTransfer.dropEffect = 'copy';

        // Log occasionally to avoid spam
        if (!this._dragOverLogged) {
            console.log('✅ Drag over event on:', e.currentTarget.id);
            this._dragOverLogged = true;
            setTimeout(() => { this._dragOverLogged = false; }, 1000);
        }

        const canvas = e.currentTarget;
        if (canvas && canvas.classList) {
            canvas.classList.add('drag-over');
        }

        return false;
    }

    handleDragLeave(e) {
        const canvas = e.currentTarget;
        canvas.classList.remove('drag-over');
    }

    handleDrop(e) {
        console.log('🎯🎯🎯 DROP EVENT FIRED! 🎯🎯🎯');
        console.log('   Event:', e);
        console.log('   Target:', e.target);
        console.log('   CurrentTarget:', e.currentTarget);
        
        e.preventDefault();
        e.stopPropagation();

        console.log('✅ Drop event triggered and prevented default');

        const canvas = e.currentTarget;
        canvas.classList.remove('drag-over');

        // Try to get drag data
        let dragData = null;
        try {
            const jsonData = e.dataTransfer.getData('application/json');
            console.log('JSON data:', jsonData);
            if (jsonData) {
                dragData = JSON.parse(jsonData);
            }
        } catch (error) {
            console.log('Failed to parse JSON, trying plain text');
        }

        // Fallback to plain text
        if (!dragData) {
            const type = e.dataTransfer.getData('text/plain');
            console.log('Plain text type:', type);
            if (type) {
                dragData = { type: type };
            }
        }

        if (!dragData || !dragData.type) {
            console.error('No drag data found');
            return;
        }

        console.log('Processing drop for type:', dragData.type);

        // Always calculate relative to the actual canvas element
        const actualCanvas = document.getElementById('canvas');
        if (!actualCanvas) return;

        const rect = actualCanvas.getBoundingClientRect();

        // Calculate position relative to canvas
        // This automatically handles scrolling and margins because getBoundingClientRect
        // returns the position relative to the viewport, just like clientX/Y
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        console.log('Drop position:', { x, y });

        // Snap to grid if enabled
        const snappedX = this.snapToGrid ?
            Math.round(x / this.gridSize) * this.gridSize : x;
        const snappedY = this.snapToGrid ?
            Math.round(y / this.gridSize) * this.gridSize : y;

        // Add component to dashboard
        console.log('🎯 About to add component, type:', dragData.type, 'position:', { x: Math.max(0, snappedX), y: Math.max(0, snappedY) });
        const component = this.dashboard.addComponent(dragData.type, {
            x: Math.max(0, snappedX),
            y: Math.max(0, snappedY)
        });

        if (component) {
            console.log('✅ Component created successfully:', component);
            console.log('   ID:', component.id);
            console.log('   Type:', component.type);
            console.log('   Position:', component.x, component.y);
            console.log('   Size:', component.width, component.height);
            console.log('📊 Total components now:', this.dashboard.components.size);

            // Render the component on canvas
            console.log('🎨 Calling renderComponents...');
            this.dashboard.renderComponents();
            console.log('✅ renderComponents called');

            // Select the newly added component
            this.dashboard.selectComponent(component.id);
        } else {
            console.error('❌ Failed to create component');
        }

        return false;
    }

    handleDragEnd(e) {
        this.draggedElement = null;
        this.isDragging = false;
    }

    handleMouseDown(e) {
        this.isMouseDown = true;
        this.startX = e.clientX;
        this.startY = e.clientY;
        this.startTime = Date.now();
    }

    handleMouseMove(e) {
        // Don't handle component dragging if panning
        if (this.isPanning) {
            return;
        }
        
        // Handle component resizing
        if (this.isResizing) {
            this.updateResize(e);
            return;
        }

        // Handle component dragging
        if (this.isDragging && this.draggedComponentId) {
            this.updateDrag(e);
            return;
        }

        // Handle selection rectangle
        if (this.selection.isActive) {
            this.updateSelection(e);
        }
    }

    handleMouseUp(e) {
        // End resizing
        if (this.isResizing) {
            this.endResize(e);
            this.isResizing = false;
        }

        // End dragging
        if (this.isDragging && this.draggedComponentId) {
            this.endDrag(e);
            this.isDragging = false;
        }

        // End selection
        if (this.selection.isActive) {
            this.endSelection(e);
        }
    }

    // Component dragging
    handleComponentMouseDown(e) {
        // Don't handle if panning
        if (this.isPanning) {
            return;
        }
        
        const componentElement = e.target.closest('.component-instance');
        if (!componentElement) return;

        e.preventDefault();
        e.stopPropagation();

        const componentId = componentElement.dataset.id;

        // Check if clicking on resize handle
        if (e.target.classList.contains('resize-handle')) {
            this.startResize(componentId, e);
            return;
        }

        // Check for multi-selection
        const addToSelection = e.ctrlKey || e.metaKey;
        const shiftKey = e.shiftKey;

        if (shiftKey) {
            // Add to selection
            this.dashboard.selectComponent(componentId, true);
        } else if (addToSelection) {
            // Toggle selection
            const component = this.dashboard.components.get(componentId);
            if (component) {
                if (component.selected) {
                    this.dashboard.selectedComponents = this.dashboard.selectedComponents.filter(id => id !== componentId);
                    component.selected = false;
                } else {
                    this.dashboard.selectComponent(componentId, true);
                }
            }
        } else {
            // Single selection
            this.dashboard.selectComponent(componentId, false);
        }

        // Start dragging - allow for normal clicks and shift-select
        if (!addToSelection) {
            this.startComponentDrag(componentId, e);
        }
    }

    startComponentDrag(componentId, e) {
        const canvas = document.getElementById('canvas');
        if (!canvas) return;

        this.isDragging = true;
        this.draggedComponentId = componentId;
        this.draggedComponents = this.dashboard.selectedComponents.map(id => {
            const component = this.dashboard.components.get(id);
            return component ? { ...component } : null;
        }).filter(Boolean);

        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Calculate drag offset for each component
        this.dragOffsets = this.draggedComponents.map(comp => ({
            id: comp.id,
            offsetX: mouseX - comp.x,
            offsetY: mouseY - comp.y
        }));

        // Add dragging class to components
        this.draggedComponents.forEach(comp => {
            const element = canvas.querySelector(`[data-id="${comp.id}"]`);
            if (element) {
                element.classList.add('dragging');
            }
        });
    }

    updateDrag(e) {
        const canvas = document.getElementById('canvas');
        if (!canvas || !this.draggedComponents) return;

        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Update component positions
        this.draggedComponents.forEach((comp, index) => {
            const offset = this.dragOffsets[index];
            let newX = mouseX - offset.offsetX;
            let newY = mouseY - offset.offsetY;

            // Snap to grid
            if (this.snapToGrid) {
                newX = Math.round(newX / this.gridSize) * this.gridSize;
                newY = Math.round(newY / this.gridSize) * this.gridSize;
            }

            // Ensure components stay within canvas bounds
            const canvasRect = canvas.getBoundingClientRect();
            newX = Math.max(0, Math.min(newX, canvasRect.width - comp.width));
            newY = Math.max(0, Math.min(newY, canvasRect.height - comp.height));

            // Update component data
            const actualComponent = this.dashboard.components.get(comp.id);
            if (actualComponent) {
                actualComponent.x = newX;
                actualComponent.y = newY;
                
                // Update DOM directly without re-rendering
                const element = canvas.querySelector(`[data-id="${comp.id}"]`);
                if (element) {
                    element.style.left = newX + 'px';
                    element.style.top = newY + 'px';
                }
            }
        });
    }

    endDrag(e) {
        if (!this.draggedComponents) return;

        const canvas = document.getElementById('canvas');
        if (canvas) {
            // Remove dragging class
            this.draggedComponents.forEach(comp => {
                const element = canvas.querySelector(`[data-id="${comp.id}"]`);
                if (element) {
                    element.classList.remove('dragging');
                }
            });
        }

        // Add to history
        this.draggedComponents.forEach(comp => {
            this.dashboard.history.addAction({
                type: 'update',
                componentId: comp.id,
                oldProps: { x: comp.x, y: comp.y },
                newProps: { x: comp.x, y: comp.y }
            });
        });

        this.dashboard.markAsDirty();
        this.draggedComponents = null;
        this.draggedComponentId = null;
        this.dragOffsets = null;
        this.isDragging = false;
    }

    // Component resizing
    startResize(componentId, e) {
        e.preventDefault();
        e.stopPropagation();

        const canvas = document.getElementById('canvas');
        const component = this.dashboard.components.get(componentId);
        if (!component || !canvas) return;

        this.isResizing = true;
        this.resizingComponentId = componentId;
        this.resizeHandle = e.target.dataset.handle;
        this.originalSize = { width: component.width, height: component.height };
        this.originalPosition = { x: component.x, y: component.y };

        const rect = canvas.getBoundingClientRect();
        this.startMouseX = e.clientX - rect.left;
        this.startMouseY = e.clientY - rect.top;

        // Add resizing class
        const element = canvas.querySelector(`[data-id="${componentId}"]`);
        if (element) {
            element.classList.add('resizing');
        }
    }

    updateResize(e) {
        if (!this.isResizing) return;

        const canvas = document.getElementById('canvas');
        const component = this.dashboard.components.get(this.resizingComponentId);
        if (!component || !canvas) return;

        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const deltaX = mouseX - this.startMouseX;
        const deltaY = mouseY - this.startMouseY;

        let newWidth = this.originalSize.width;
        let newHeight = this.originalSize.height;
        let newX = this.originalPosition.x;
        let newY = this.originalPosition.y;

        // Handle resize based on handle
        switch (this.resizeHandle) {
            case 'se': // Southeast
                newWidth += deltaX;
                newHeight += deltaY;
                break;
            case 'sw': // Southwest
                newWidth -= deltaX;
                newHeight += deltaY;
                newX += deltaX;
                break;
            case 'ne': // Northeast
                newWidth += deltaX;
                newHeight -= deltaY;
                newY += deltaY;
                break;
            case 'nw': // Northwest
                newWidth -= deltaX;
                newHeight -= deltaY;
                newX += deltaX;
                newY += deltaY;
                break;
            case 'e': // East
                newWidth += deltaX;
                break;
            case 'w': // West
                newWidth -= deltaX;
                newX += deltaX;
                break;
            case 'n': // North
                newHeight -= deltaY;
                newY += deltaY;
                break;
            case 's': // South
                newHeight += deltaY;
                break;
        }

        // Snap to grid
        if (this.snapToGrid) {
            newWidth = Math.round(newWidth / this.gridSize) * this.gridSize;
            newHeight = Math.round(newHeight / this.gridSize) * this.gridSize;
            newX = Math.round(newX / this.gridSize) * this.gridSize;
            newY = Math.round(newY / this.gridSize) * this.gridSize;
        }

        // Validate minimum size
        const minSize = window.ConfigUtils.getDefaultSize(component.type);
        newWidth = Math.max(minSize.width, newWidth);
        newHeight = Math.max(minSize.height, newHeight);

        // Update component data
        component.width = newWidth;
        component.height = newHeight;
        component.x = newX;
        component.y = newY;

        // Update DOM directly without re-rendering
        const element = canvas.querySelector(`[data-id="${this.resizingComponentId}"]`);
        if (element) {
            element.style.width = newWidth + 'px';
            element.style.height = newHeight + 'px';
            element.style.left = newX + 'px';
            element.style.top = newY + 'px';
        }
    }

    endResize(e) {
        if (!this.isResizing) return;

        const canvas = document.getElementById('canvas');
        const component = this.dashboard.components.get(this.resizingComponentId);

        if (canvas && component) {
            // Remove resizing class
            const element = canvas.querySelector(`[data-id="${this.resizingComponentId}"]`);
            if (element) {
                element.classList.remove('resizing');
            }
        }

        // Add to history
        this.dashboard.history.addAction({
            type: 'update',
            componentId: this.resizingComponentId,
            oldProps: {
                x: this.originalPosition.x,
                y: this.originalPosition.y,
                width: this.originalSize.width,
                height: this.originalSize.height
            },
            newProps: {
                x: component.x,
                y: component.y,
                width: component.width,
                height: component.height
            }
        });

        this.dashboard.markAsDirty();

        // Reset resize state
        this.isResizing = false;
        this.resizingComponentId = null;
        this.resizeHandle = null;
    }

    // Selection rectangle
    startSelection(e) {
        const canvas = document.getElementById('canvas');
        if (!canvas) return;

        this.selection.isActive = true;
        this.selection.startX = e.clientX - canvas.getBoundingClientRect().left;
        this.selection.startY = e.clientY - canvas.getBoundingClientRect().top;
        this.initialClickTime = Date.now();

        // Create selection rectangle element
        this.selectionRect = document.createElement('div');
        this.selectionRect.className = 'selection-rectangle';
        this.selectionRect.style.left = this.selection.startX + 'px';
        this.selectionRect.style.top = this.selection.startY + 'px';
        this.selectionRect.style.width = '0px';
        this.selectionRect.style.height = '0px';

        canvas.appendChild(this.selectionRect);
    }

    updateSelection(e) {
        if (!this.selection.isActive) return;

        const canvas = document.getElementById('canvas');
        if (!canvas || !this.selectionRect) return;

        const currentX = e.clientX - canvas.getBoundingClientRect().left;
        const currentY = e.clientY - canvas.getBoundingClientRect().top;

        const left = Math.min(this.selection.startX, currentX);
        const top = Math.min(this.selection.startY, currentY);
        const width = Math.abs(currentX - this.selection.startX);
        const height = Math.abs(currentY - this.selection.startY);

        this.selectionRect.style.left = left + 'px';
        this.selectionRect.style.top = top + 'px';
        this.selectionRect.style.width = width + 'px';
        this.selectionRect.style.height = height + 'px';

        // Highlight components within selection
        this.updateSelectionHighlight(left, top, width, height);
    }

    updateSelectionHighlight(selectionLeft, selectionTop, selectionWidth, selectionHeight) {
        const canvas = document.getElementById('canvas');
        const selectionRect = {
            x: selectionLeft,
            y: selectionTop,
            width: selectionWidth,
            height: selectionHeight
        };

        // Clear all selection highlights
        canvas.querySelectorAll('.component-instance').forEach(el => {
            el.classList.remove('selection-highlight');
        });

        // Highlight components within selection
        this.dashboard.components.forEach(component => {
            const compRect = {
                x: component.x,
                y: component.y,
                width: component.width,
                height: component.height
            };

            if (window.GeneralUtils.rectanglesOverlap(selectionRect, compRect)) {
                const element = canvas.querySelector(`[data-id="${component.id}"]`);
                if (element) {
                    element.classList.add('selection-highlight');
                }
            }
        });
    }

    endSelection(e) {
        if (!this.selection.isActive) return;

        const canvas = document.getElementById('canvas');

        // Remove selection rectangle
        if (this.selectionRect && canvas) {
            canvas.removeChild(this.selectionRect);
            this.selectionRect = null;
        }

        // Select highlighted components
        if (!e.ctrlKey && !e.metaKey) {
            this.dashboard.clearSelection();
        }

        canvas?.querySelectorAll('.component-instance.selection-highlight').forEach(el => {
            const componentId = el.dataset.id;
            if (!this.dashboard.selectedComponents.includes(componentId)) {
                this.dashboard.selectComponent(componentId, true);
            }
            el.classList.remove('selection-highlight');
        });

        this.selection.isActive = false;
    }

    // Touch event handlers
    handleTouchStart(e) {
        if (e.touches.length === 1) {
            this.handleMouseDown(e.touches[0]);
        }
    }

    handleTouchMove(e) {
        if (e.touches.length === 1) {
            e.preventDefault(); // Prevent scrolling
            this.handleMouseMove(e.touches[0]);
        }
    }

    handleTouchEnd(e) {
        if (e.changedTouches.length === 1) {
            this.handleMouseUp(e.changedTouches[0]);
        }
    }

    // Context menu
    showContextMenu(e) {
        const canvas = e.currentTarget;
        const componentElement = e.target.closest('.component-instance');

        if (componentElement) {
            this.showComponentContextMenu(e, componentElement.dataset.id);
        } else {
            this.showCanvasContextMenu(e);
        }
    }

    showComponentContextMenu(e, componentId) {
        // Simple implementation - could be enhanced with a proper context menu
        const menu = document.createElement('div');
        menu.className = 'context-menu';
        menu.style.left = e.clientX + 'px';
        menu.style.top = e.clientY + 'px';

        menu.innerHTML = `
            <div class="context-menu-item" data-action="duplicate">Duplicate</div>
            <div class="context-menu-item" data-action="delete">Delete</div>
            <div class="context-menu-item" data-action="bring-to-front">Bring to Front</div>
            <div class="context-menu-item" data-action="send-to-back">Send to Back</div>
        `;

        document.body.appendChild(menu);

        // Handle menu item clicks
        menu.addEventListener('click', (e) => {
            const action = e.target.dataset.action;
            this.handleContextMenuAction(action, componentId);
            document.body.removeChild(menu);
        });

        // Remove menu on click outside
        setTimeout(() => {
            document.addEventListener('click', function removeMenu() {
                if (document.body.contains(menu)) {
                    document.body.removeChild(menu);
                }
                document.removeEventListener('click', removeMenu);
            });
        }, 100);
    }

    showCanvasContextMenu(e) {
        // Canvas context menu implementation
        console.log('Canvas context menu at', e.clientX, e.clientY);
    }

    handleContextMenuAction(action, componentId) {
        switch (action) {
            case 'duplicate':
                this.dashboard.duplicateSelected();
                break;
            case 'delete':
                this.dashboard.removeComponent(componentId);
                break;
            case 'bring-to-front':
                const component = this.dashboard.components.get(componentId);
                if (component) {
                    component.zIndex = this.dashboard.getNextZIndex();
                    this.dashboard.renderComponents();
                }
                break;
            case 'send-to-back':
                const comp = this.dashboard.components.get(componentId);
                if (comp) {
                    comp.zIndex = 1;
                    this.dashboard.renderComponents();
                }
                break;
        }
    }

    // Toggle snap to grid
    toggleSnapToGrid() {
        this.snapToGrid = !this.snapToGrid;
        return this.snapToGrid;
    }

    // Set grid size
    setGridSize(size) {
        this.gridSize = size;
    }

    // Get current drag state
    getDragState() {
        return {
            isDragging: this.isDragging,
            isResizing: this.isResizing,
            isSelecting: this.selection.isActive,
            draggedComponentId: this.draggedComponentId,
            resizeHandle: this.resizeHandle
        };
    }
}