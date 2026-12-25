/**
 * Layers Module
 * Manages layers for organizing shapes
 * Based on draw.io's layer system
 */

export class Layers {
    constructor(state) {
        this.state = state;
        this.layers = [];
        this.currentLayerId = null;
        this.nextLayerId = 1;
        
        // Initialize with default layer
        this.createLayer('Layer 1', true);
    }
    
    /**
     * Create a new layer
     */
    createLayer(name = null, setActive = false) {
        const layer = {
            id: `layer-${this.nextLayerId++}`,
            name: name || `Layer ${this.nextLayerId - 1}`,
            visible: true,
            locked: false,
            opacity: 1,
            blendMode: 'source-over',
            zIndex: this.layers.length,
            createdAt: Date.now()
        };
        
        this.layers.push(layer);
        
        if (setActive || !this.currentLayerId) {
            this.currentLayerId = layer.id;
        }
        
        return layer;
    }
    
    /**
     * Delete a layer
     */
    deleteLayer(layerId) {
        const index = this.getLayerIndex(layerId);
        if (index === -1) return false;
        
        const layer = this.layers[index];
        
        // Don't allow deleting the last layer
        if (this.layers.length <= 1) {
            return false;
        }
        
        // Move shapes from deleted layer to the layer below
        const shapesInLayer = this.state.shapes.filter(s => s.layerId === layerId);
        const targetLayerId = this.layers[Math.max(0, index - 1)].id;
        
        shapesInLayer.forEach(shape => {
            shape.layerId = targetLayerId;
        });
        
        // Remove layer
        this.layers.splice(index, 1);
        
        // Update current layer if needed
        if (this.currentLayerId === layerId) {
            this.currentLayerId = this.layers[Math.max(0, index - 1)].id;
        }
        
        // Update z-indices
        this.updateLayerZIndices();
        
        return true;
    }
    
    /**
     * Get layer by ID
     */
    getLayer(layerId) {
        return this.layers.find(l => l.id === layerId) || null;
    }
    
    /**
     * Get layer index
     */
    getLayerIndex(layerId) {
        return this.layers.findIndex(l => l.id === layerId);
    }
    
    /**
     * Get current layer
     */
    getCurrentLayer() {
        return this.getLayer(this.currentLayerId);
    }
    
    /**
     * Set current layer
     */
    setCurrentLayer(layerId) {
        const layer = this.getLayer(layerId);
        if (layer) {
            this.currentLayerId = layerId;
            return true;
        }
        return false;
    }
    
    /**
     * Toggle layer visibility
     */
    toggleLayerVisibility(layerId) {
        const layer = this.getLayer(layerId);
        if (layer) {
            layer.visible = !layer.visible;
            return layer.visible;
        }
        return null;
    }
    
    /**
     * Set layer visibility
     */
    setLayerVisibility(layerId, visible) {
        const layer = this.getLayer(layerId);
        if (layer) {
            layer.visible = visible;
            return true;
        }
        return false;
    }
    
    /**
     * Toggle layer lock
     */
    toggleLayerLock(layerId) {
        const layer = this.getLayer(layerId);
        if (layer) {
            layer.locked = !layer.locked;
            return layer.locked;
        }
        return null;
    }
    
    /**
     * Set layer lock
     */
    setLayerLock(layerId, locked) {
        const layer = this.getLayer(layerId);
        if (layer) {
            layer.locked = locked;
            return true;
        }
        return false;
    }
    
    /**
     * Set layer opacity
     */
    setLayerOpacity(layerId, opacity) {
        const layer = this.getLayer(layerId);
        if (layer) {
            layer.opacity = Math.max(0, Math.min(1, opacity));
            return true;
        }
        return false;
    }
    
    /**
     * Set layer blend mode
     */
    setLayerBlendMode(layerId, blendMode) {
        const layer = this.getLayer(layerId);
        if (layer) {
            layer.blendMode = blendMode;
            return true;
        }
        return false;
    }
    
    /**
     * Rename layer
     */
    renameLayer(layerId, name) {
        const layer = this.getLayer(layerId);
        if (layer) {
            layer.name = name;
            return true;
        }
        return false;
    }
    
    /**
     * Move layer up
     */
    moveLayerUp(layerId) {
        const index = this.getLayerIndex(layerId);
        if (index === -1 || index === this.layers.length - 1) return false;
        
        // Swap layers
        [this.layers[index], this.layers[index + 1]] = [this.layers[index + 1], this.layers[index]];
        
        // Update z-indices
        this.updateLayerZIndices();
        
        return true;
    }
    
    /**
     * Move layer down
     */
    moveLayerDown(layerId) {
        const index = this.getLayerIndex(layerId);
        if (index === -1 || index === 0) return false;
        
        // Swap layers
        [this.layers[index], this.layers[index - 1]] = [this.layers[index - 1], this.layers[index]];
        
        // Update z-indices
        this.updateLayerZIndices();
        
        return true;
    }
    
    /**
     * Move layer to top
     */
    moveLayerToTop(layerId) {
        const index = this.getLayerIndex(layerId);
        if (index === -1 || index === this.layers.length - 1) return false;
        
        const layer = this.layers.splice(index, 1)[0];
        this.layers.push(layer);
        
        // Update z-indices
        this.updateLayerZIndices();
        
        return true;
    }
    
    /**
     * Move layer to bottom
     */
    moveLayerToBottom(layerId) {
        const index = this.getLayerIndex(layerId);
        if (index === -1 || index === 0) return false;
        
        const layer = this.layers.splice(index, 1)[0];
        this.layers.unshift(layer);
        
        // Update z-indices
        this.updateLayerZIndices();
        
        return true;
    }
    
    /**
     * Update layer z-indices
     */
    updateLayerZIndices() {
        this.layers.forEach((layer, index) => {
            layer.zIndex = index;
        });
    }
    
    /**
     * Get visible shapes
     */
    getVisibleShapes() {
        return this.state.shapes.filter(shape => {
            const layer = this.getLayer(shape.layerId);
            return layer && layer.visible;
        });
    }
    
    /**
     * Get editable shapes
     */
    getEditableShapes() {
        return this.state.shapes.filter(shape => {
            const layer = this.getLayer(shape.layerId);
            return layer && layer.visible && !layer.locked;
        });
    }
    
    /**
     * Get shapes in layer
     */
    getShapesInLayer(layerId) {
        return this.state.shapes.filter(s => s.layerId === layerId);
    }
    
    /**
     * Move shapes to layer
     */
    moveShapesToLayer(shapeIds, targetLayerId) {
        const targetLayer = this.getLayer(targetLayerId);
        if (!targetLayer || targetLayer.locked) return false;
        
        shapeIds.forEach(shapeId => {
            const shape = this.state.getShape(shapeId);
            if (shape) {
                shape.layerId = targetLayerId;
            }
        });
        
        return true;
    }
    
    /**
     * Duplicate layer
     */
    duplicateLayer(layerId) {
        const sourceLayer = this.getLayer(layerId);
        if (!sourceLayer) return null;
        
        const newLayer = this.createLayer(`${sourceLayer.name} Copy`);
        
        // Copy layer properties
        newLayer.visible = sourceLayer.visible;
        newLayer.locked = false;
        newLayer.opacity = sourceLayer.opacity;
        newLayer.blendMode = sourceLayer.blendMode;
        
        // Copy shapes
        const shapesInLayer = this.getShapesInLayer(layerId);
        shapesInLayer.forEach(shape => {
            const newShape = { ...shape };
            newShape.id = `${shape.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            newShape.layerId = newLayer.id;
            newShape.x += 20;
            newShape.y += 20;
            this.state.shapes.push(newShape);
        });
        
        return newLayer;
    }
    
    /**
     * Merge layer down
     */
    mergeLayerDown(layerId) {
        const index = this.getLayerIndex(layerId);
        if (index === -1 || index === 0) return false;
        
        const sourceLayer = this.layers[index];
        const targetLayer = this.layers[index - 1];
        
        // Move shapes from source to target
        const shapesInLayer = this.getShapesInLayer(layerId);
        shapesInLayer.forEach(shape => {
            shape.layerId = targetLayer.id;
        });
        
        // Delete source layer
        this.layers.splice(index, 1);
        
        // Update current layer if needed
        if (this.currentLayerId === layerId) {
            this.currentLayerId = targetLayer.id;
        }
        
        // Update z-indices
        this.updateLayerZIndices();
        
        return true;
    }
    
    /**
     * Flatten all layers
     */
    flattenLayers() {
        if (this.layers.length <= 1) return false;
        
        const targetLayer = this.layers[0];
        
        // Move all shapes to first layer
        for (let i = 1; i < this.layers.length; i++) {
            const shapesInLayer = this.getShapesInLayer(this.layers[i].id);
            shapesInLayer.forEach(shape => {
                shape.layerId = targetLayer.id;
            });
        }
        
        // Keep only first layer
        this.layers = [targetLayer];
        this.currentLayerId = targetLayer.id;
        targetLayer.zIndex = 0;
        
        return true;
    }
    
    /**
     * Get layer count
     */
    getLayerCount() {
        return this.layers.length;
    }
    
    /**
     * Get all layers
     */
    getAllLayers() {
        return [...this.layers];
    }
    
    /**
     * Get available blend modes
     */
    getBlendModes() {
        return [
            { name: 'Normal', value: 'source-over' },
            { name: 'Multiply', value: 'multiply' },
            { name: 'Screen', value: 'screen' },
            { name: 'Overlay', value: 'overlay' },
            { name: 'Darken', value: 'darken' },
            { name: 'Lighten', value: 'lighten' },
            { name: 'Color Dodge', value: 'color-dodge' },
            { name: 'Color Burn', value: 'color-burn' },
            { name: 'Hard Light', value: 'hard-light' },
            { name: 'Soft Light', value: 'soft-light' },
            { name: 'Difference', value: 'difference' },
            { name: 'Exclusion', value: 'exclusion' }
        ];
    }
    
    /**
     * Export layers to JSON
     */
    exportToJSON() {
        return {
            layers: this.layers,
            currentLayerId: this.currentLayerId,
            nextLayerId: this.nextLayerId
        };
    }
    
    /**
     * Import layers from JSON
     */
    importFromJSON(data) {
        if (!data || !data.layers) return false;
        
        this.layers = data.layers;
        this.currentLayerId = data.currentLayerId;
        this.nextLayerId = data.nextLayerId || this.layers.length + 1;
        
        return true;
    }
    
    /**
     * Clear all layers (except default)
     */
    clearLayers() {
        const defaultLayer = this.layers[0];
        
        // Move all shapes to default layer
        this.state.shapes.forEach(shape => {
            shape.layerId = defaultLayer.id;
        });
        
        // Keep only default layer
        this.layers = [defaultLayer];
        this.currentLayerId = defaultLayer.id;
        defaultLayer.zIndex = 0;
        defaultLayer.visible = true;
        defaultLayer.locked = false;
        defaultLayer.opacity = 1;
    }
    
    /**
     * Reset layers to default state
     */
    reset() {
        this.layers = [];
        this.currentLayerId = null;
        this.nextLayerId = 1;
        this.createLayer('Layer 1', true);
    }
}
