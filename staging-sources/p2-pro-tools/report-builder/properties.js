// Properties Panel Manager
class PropertiesPanel {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.currentComponent = null;
        this.activeTab = 'design';
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Listen for component selection
        this.dashboard.eventBus.on(EventTypes.COMPONENT_SELECTED, (data) => {
            if (data.selected) {
                this.showComponentProperties(data.componentId);
            }
        });
        
        // Tab switching
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });
    }
    
    switchTab(tab) {
        this.activeTab = tab;
        
        // Update button states
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
        
        // Refresh properties panel
        if (this.currentComponent) {
            this.showComponentProperties(this.currentComponent.id);
        }
    }
    
    showComponentProperties(componentId) {
        const component = this.dashboard.components.get(componentId);
        if (!component) {
            console.warn('Component not found:', componentId);
            return;
        }
        
        console.log('Showing properties for component:', componentId, component.type);
        this.currentComponent = component;
        
        const propsContainer = document.getElementById('component-props');
        const noSelection = document.querySelector('.no-selection');
        
        if (noSelection) noSelection.style.display = 'none';
        if (propsContainer) {
            // Make sure the panel is visible
            propsContainer.style.display = 'block';
            propsContainer.classList.add('active');
            
            // Generate and set HTML
            propsContainer.innerHTML = this.generatePropertiesHTML(component);
            
            // Attach event listeners
            this.attachPropertyEventListeners(component);
            
            console.log('Properties panel updated successfully');
        } else {
            console.error('Properties container not found!');
        }
    }
    
    generatePropertiesHTML(component) {
        let html = '';
        
        switch (this.activeTab) {
            case 'design':
                html = this.generateDesignTab(component);
                break;
            case 'data':
                html = this.generateDataTab(component);
                break;
            case 'advanced':
                html = this.generateAdvancedTab(component);
                break;
        }
        
        return html;
    }
    
    generateDesignTab(component) {
        return `
            <div class="property-group">
                <h4>Position & Size</h4>
                <div class="property-row">
                    <label>X:</label>
                    <input type="number" id="prop-x" value="${component.x}" min="0" step="1">
                </div>
                <div class="property-row">
                    <label>Y:</label>
                    <input type="number" id="prop-y" value="${component.y}" min="0" step="1">
                </div>
                <div class="property-row">
                    <label>Width:</label>
                    <input type="number" id="prop-width" value="${component.width}" min="50" step="10">
                </div>
                <div class="property-row">
                    <label>Height:</label>
                    <input type="number" id="prop-height" value="${component.height}" min="50" step="10">
                </div>
            </div>
            
            <div class="property-group">
                <h4>Appearance</h4>
                <div class="property-row">
                    <label>Title:</label>
                    <input type="text" id="prop-title" value="${component.title || ''}" placeholder="Component Title">
                </div>
                <div class="property-row">
                    <label>Background:</label>
                    <input type="color" id="prop-bgcolor" value="${component.backgroundColor || '#ffffff'}">
                </div>
                <div class="property-row">
                    <label>Border:</label>
                    <select id="prop-border">
                        <option value="none" ${!component.border || component.border === 'none' ? 'selected' : ''}>None</option>
                        <option value="1px solid #ddd" ${component.border === '1px solid #ddd' ? 'selected' : ''}>Thin</option>
                        <option value="2px solid #999" ${component.border === '2px solid #999' ? 'selected' : ''}>Medium</option>
                        <option value="3px solid #333" ${component.border === '3px solid #333' ? 'selected' : ''}>Thick</option>
                    </select>
                </div>
                <div class="property-row">
                    <label>Radius:</label>
                    <input type="number" id="prop-radius" value="${component.borderRadius || 0}" min="0" max="50" step="1">
                </div>
                <div class="property-row">
                    <label>Shadow:</label>
                    <select id="prop-shadow">
                        <option value="none" ${!component.boxShadow || component.boxShadow === 'none' ? 'selected' : ''}>None</option>
                        <option value="0 1px 3px rgba(0,0,0,0.1)" ${component.boxShadow === '0 1px 3px rgba(0,0,0,0.1)' ? 'selected' : ''}>Small</option>
                        <option value="0 4px 6px rgba(0,0,0,0.1)" ${component.boxShadow === '0 4px 6px rgba(0,0,0,0.1)' ? 'selected' : ''}>Medium</option>
                        <option value="0 10px 15px rgba(0,0,0,0.2)" ${component.boxShadow === '0 10px 15px rgba(0,0,0,0.2)' ? 'selected' : ''}>Large</option>
                    </select>
                </div>
                <div class="property-row">
                    <label>Opacity:</label>
                    <input type="range" id="prop-opacity" value="${(component.opacity || 1) * 100}" min="0" max="100" step="5">
                    <span id="opacity-value">${Math.round((component.opacity || 1) * 100)}%</span>
                </div>
                ${this.generateTypeSpecificDesignProps(component)}
            </div>
            
            <div class="property-group">
                <h4>Layer & Transform</h4>
                <div class="property-row">
                    <label>Z-Index:</label>
                    <input type="number" id="prop-zindex" value="${component.zIndex || 1}" min="1" max="1000">
                </div>
                <div class="property-row">
                    <label>Rotation:</label>
                    <input type="number" id="prop-rotation" value="${component.rotation || 0}" min="-360" max="360" step="15">
                </div>
            </div>
        `;
    }
    
    generateTypeSpecificDesignProps(component) {
        let html = '';
        
        switch (component.type) {
            case 'text-heading':
            case 'text-paragraph':
            case 'text-label':
                html = `
                    <div class="property-row">
                        <label>Text:</label>
                        <textarea id="prop-text" rows="3" style="width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 11px;">${component.text || ''}</textarea>
                    </div>
                    <div class="property-row">
                        <label>Color:</label>
                        <input type="color" id="prop-textcolor" value="${component.color || '#333333'}">
                    </div>
                    <div class="property-row">
                        <label>Font Size:</label>
                        <input type="number" id="prop-fontsize" value="${component.fontSize || 14}" min="8" max="72">
                    </div>
                    <div class="property-row">
                        <label>Font Weight:</label>
                        <select id="prop-fontweight">
                            <option value="300" ${component.fontWeight === 300 ? 'selected' : ''}>Light</option>
                            <option value="400" ${component.fontWeight === 400 ? 'selected' : ''}>Normal</option>
                            <option value="500" ${component.fontWeight === 500 ? 'selected' : ''}>Medium</option>
                            <option value="600" ${component.fontWeight === 600 ? 'selected' : ''}>Semi-Bold</option>
                            <option value="700" ${component.fontWeight === 700 ? 'selected' : ''}>Bold</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Align:</label>
                        <select id="prop-align">
                            <option value="left" ${component.alignment === 'left' ? 'selected' : ''}>Left</option>
                            <option value="center" ${component.alignment === 'center' ? 'selected' : ''}>Center</option>
                            <option value="right" ${component.alignment === 'right' ? 'selected' : ''}>Right</option>
                            <option value="justify" ${component.alignment === 'justify' ? 'selected' : ''}>Justify</option>
                        </select>
                    </div>
                `;
                break;
                
            case 'kpi-card':
            case 'stat-card':
                html = `
                    <div class="property-row">
                        <label>Value:</label>
                        <input type="number" id="prop-value" value="${component.value || 0}">
                    </div>
                    <div class="property-row">
                        <label>Format:</label>
                        <select id="prop-format">
                            <option value="number" ${component.format === 'number' ? 'selected' : ''}>Number</option>
                            <option value="currency" ${component.format === 'currency' ? 'selected' : ''}>Currency</option>
                            <option value="percentage" ${component.format === 'percentage' ? 'selected' : ''}>Percentage</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Prefix:</label>
                        <input type="text" id="prop-prefix" value="${component.prefix || ''}" placeholder="$">
                    </div>
                    <div class="property-row">
                        <label>Suffix:</label>
                        <input type="text" id="prop-suffix" value="${component.suffix || ''}" placeholder="K">
                    </div>
                    <div class="property-row">
                        <label>Change %:</label>
                        <input type="number" id="prop-change" value="${component.change || 0}" step="0.1">
                    </div>
                    <div class="property-row">
                        <label>Trend:</label>
                        <select id="prop-trend">
                            <option value="positive" ${component.changeType === 'positive' ? 'selected' : ''}>Positive ↑</option>
                            <option value="negative" ${component.changeType === 'negative' ? 'selected' : ''}>Negative ↓</option>
                            <option value="neutral" ${component.changeType === 'neutral' ? 'selected' : ''}>Neutral →</option>
                        </select>
                    </div>
                `;
                break;
                
            case 'gauge':
            case 'progress-bar':
                html = `
                    <div class="property-row">
                        <label>Value:</label>
                        <input type="number" id="prop-value" value="${component.value || 50}" min="0" max="100">
                    </div>
                    <div class="property-row">
                        <label>Min:</label>
                        <input type="number" id="prop-min" value="${component.min || 0}">
                    </div>
                    <div class="property-row">
                        <label>Max:</label>
                        <input type="number" id="prop-max" value="${component.max || 100}">
                    </div>
                    <div class="property-row">
                        <label>Color:</label>
                        <input type="color" id="prop-color" value="${component.color || '#3b82f6'}">
                    </div>
                    <div class="property-row">
                        <label>Show Value:</label>
                        <input type="checkbox" id="prop-showvalue" ${component.showValue !== false ? 'checked' : ''}>
                    </div>
                `;
                break;
                
            case 'button':
                html = `
                    <div class="property-row">
                        <label>Text:</label>
                        <input type="text" id="prop-text" value="${component.text || 'Button'}" placeholder="Button Text">
                    </div>
                    <div class="property-row">
                        <label>Button Color:</label>
                        <input type="color" id="prop-color" value="${component.color || '#3b82f6'}">
                    </div>
                    <div class="property-row">
                        <label>Text Color:</label>
                        <input type="color" id="prop-textcolor" value="${component.textColor || '#ffffff'}">
                    </div>
                    <div class="property-row">
                        <label>Size:</label>
                        <select id="prop-size">
                            <option value="small" ${component.size === 'small' ? 'selected' : ''}>Small</option>
                            <option value="medium" ${component.size === 'medium' ? 'selected' : ''}>Medium</option>
                            <option value="large" ${component.size === 'large' ? 'selected' : ''}>Large</option>
                        </select>
                    </div>
                `;
                break;
                
            case 'image':
                html = `
                    <div class="property-row">
                        <label>Image URL:</label>
                        <input type="text" id="prop-src" value="${component.src || ''}" placeholder="https://..." style="width: 100%;">
                    </div>
                    <div class="property-row">
                        <label>Alt Text:</label>
                        <input type="text" id="prop-alt" value="${component.alt || ''}" placeholder="Image description">
                    </div>
                    <div class="property-row">
                        <label>Fit:</label>
                        <select id="prop-fit">
                            <option value="cover" ${component.fit === 'cover' ? 'selected' : ''}>Cover</option>
                            <option value="contain" ${component.fit === 'contain' ? 'selected' : ''}>Contain</option>
                            <option value="fill" ${component.fit === 'fill' ? 'selected' : ''}>Fill</option>
                            <option value="none" ${component.fit === 'none' ? 'selected' : ''}>None</option>
                        </select>
                    </div>
                `;
                break;
                
            case 'icon':
                html = `
                    <div class="property-row">
                        <label>Icon Class:</label>
                        <input type="text" id="prop-icon" value="${component.iconName || 'fa-star'}" placeholder="fa-star" style="width: 100%;">
                    </div>
                    <div class="property-row">
                        <small style="color: #666; font-size: 10px;">Browse icons at <a href="https://fontawesome.com/icons" target="_blank">fontawesome.com</a></small>
                    </div>
                    <div class="property-row">
                        <label>Icon Color:</label>
                        <input type="color" id="prop-color" value="${component.color || '#3b82f6'}">
                    </div>
                    <div class="property-row">
                        <label>Icon Size:</label>
                        <input type="number" id="prop-iconsize" value="${component.size || 48}" min="12" max="200">
                    </div>
                    <div class="property-row">
                        <label>Background:</label>
                        <input type="checkbox" id="prop-iconbg" ${component.showBackground ? 'checked' : ''}>
                        <span style="font-size: 11px; margin-left: 5px;">Show background circle</span>
                    </div>
                    <div class="property-row">
                        <label>BG Color:</label>
                        <input type="color" id="prop-iconbgcolor" value="${component.bgColor || '#e5e7eb'}" ${!component.showBackground ? 'disabled' : ''}>
                    </div>
                `;
                break;
                
            case 'container':
                html = `
                    <div class="property-row">
                        <label>Padding:</label>
                        <input type="number" id="prop-padding" value="${component.padding || 15}" min="0" max="100" step="5">
                        <span style="font-size: 11px; margin-left: 5px;">px</span>
                    </div>
                    <div class="property-row">
                        <label>Layout:</label>
                        <select id="prop-layout">
                            <option value="none" ${!component.layout || component.layout === 'none' ? 'selected' : ''}>None</option>
                            <option value="flex-row" ${component.layout === 'flex-row' ? 'selected' : ''}>Flex Row</option>
                            <option value="flex-column" ${component.layout === 'flex-column' ? 'selected' : ''}>Flex Column</option>
                            <option value="grid" ${component.layout === 'grid' ? 'selected' : ''}>Grid</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Gap:</label>
                        <input type="number" id="prop-gap" value="${component.gap || 10}" min="0" max="50" step="5">
                        <span style="font-size: 11px; margin-left: 5px;">px</span>
                    </div>
                    <div class="property-row">
                        <label>Justify:</label>
                        <select id="prop-justify">
                            <option value="flex-start" ${component.justifyContent === 'flex-start' ? 'selected' : ''}>Start</option>
                            <option value="center" ${component.justifyContent === 'center' ? 'selected' : ''}>Center</option>
                            <option value="flex-end" ${component.justifyContent === 'flex-end' ? 'selected' : ''}>End</option>
                            <option value="space-between" ${component.justifyContent === 'space-between' ? 'selected' : ''}>Space Between</option>
                            <option value="space-around" ${component.justifyContent === 'space-around' ? 'selected' : ''}>Space Around</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Align:</label>
                        <select id="prop-alignitems">
                            <option value="flex-start" ${component.alignItems === 'flex-start' ? 'selected' : ''}>Start</option>
                            <option value="center" ${component.alignItems === 'center' ? 'selected' : ''}>Center</option>
                            <option value="flex-end" ${component.alignItems === 'flex-end' ? 'selected' : ''}>End</option>
                            <option value="stretch" ${component.alignItems === 'stretch' ? 'selected' : ''}>Stretch</option>
                        </select>
                    </div>
                `;
                break;
                
            case 'divider':
                html = `
                    <div class="property-row">
                        <label>Style:</label>
                        <select id="prop-dividerstyle">
                            <option value="solid" ${component.dividerStyle === 'solid' ? 'selected' : ''}>Solid</option>
                            <option value="dashed" ${component.dividerStyle === 'dashed' ? 'selected' : ''}>Dashed</option>
                            <option value="dotted" ${component.dividerStyle === 'dotted' ? 'selected' : ''}>Dotted</option>
                            <option value="double" ${component.dividerStyle === 'double' ? 'selected' : ''}>Double</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Thickness:</label>
                        <input type="number" id="prop-thickness" value="${component.thickness || 1}" min="1" max="10">
                        <span style="font-size: 11px; margin-left: 5px;">px</span>
                    </div>
                    <div class="property-row">
                        <label>Color:</label>
                        <input type="color" id="prop-dividercolor" value="${component.dividerColor || '#e5e7eb'}">
                    </div>
                    <div class="property-row">
                        <label>Width:</label>
                        <input type="number" id="prop-dividerwidth" value="${component.dividerWidth || 100}" min="10" max="100" step="5">
                        <span style="font-size: 11px; margin-left: 5px;">%</span>
                    </div>
                    <div class="property-row">
                        <label>Orientation:</label>
                        <select id="prop-orientation">
                            <option value="horizontal" ${component.orientation === 'horizontal' ? 'selected' : ''}>Horizontal</option>
                            <option value="vertical" ${component.orientation === 'vertical' ? 'selected' : ''}>Vertical</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Text:</label>
                        <input type="text" id="prop-dividertext" value="${component.dividerText || ''}" placeholder="Optional label">
                    </div>
                `;
                break;
                
            case 'spacer':
                html = `
                    <div class="property-row">
                        <label>Type:</label>
                        <select id="prop-spacertype">
                            <option value="empty" ${component.spacerType === 'empty' ? 'selected' : ''}>Empty Space</option>
                            <option value="visible" ${component.spacerType === 'visible' ? 'selected' : ''}>Visible (with border)</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Show Label:</label>
                        <input type="checkbox" id="prop-showlabel" ${component.showLabel ? 'checked' : ''}>
                    </div>
                    <div class="property-row">
                        <label>Label Text:</label>
                        <input type="text" id="prop-spacerlabel" value="${component.spacerLabel || 'Spacer'}" ${!component.showLabel ? 'disabled' : ''}>
                    </div>
                `;
                break;
                
            case 'image':
                html = `
                    <div class="property-row">
                        <label>Image URL:</label>
                        <input type="text" id="prop-src" value="${component.src || ''}" placeholder="https://..." style="width: 100%;">
                    </div>
                    <div class="property-row">
                        <button onclick="document.getElementById('prop-src').value='https://via.placeholder.com/400x300'" style="width: 100%; padding: 6px; font-size: 11px; background: #f3f4f6; border: 1px solid #ddd; border-radius: 4px; cursor: pointer;">
                            Use Placeholder Image
                        </button>
                    </div>
                    <div class="property-row">
                        <label>Alt Text:</label>
                        <input type="text" id="prop-alt" value="${component.alt || ''}" placeholder="Image description">
                    </div>
                    <div class="property-row">
                        <label>Object Fit:</label>
                        <select id="prop-fit">
                            <option value="cover" ${component.fit === 'cover' ? 'selected' : ''}>Cover (fill, crop if needed)</option>
                            <option value="contain" ${component.fit === 'contain' ? 'selected' : ''}>Contain (fit inside)</option>
                            <option value="fill" ${component.fit === 'fill' ? 'selected' : ''}>Fill (stretch)</option>
                            <option value="none" ${component.fit === 'none' ? 'selected' : ''}>None (original size)</option>
                            <option value="scale-down" ${component.fit === 'scale-down' ? 'selected' : ''}>Scale Down</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Position:</label>
                        <select id="prop-position">
                            <option value="center" ${component.position === 'center' ? 'selected' : ''}>Center</option>
                            <option value="top" ${component.position === 'top' ? 'selected' : ''}>Top</option>
                            <option value="bottom" ${component.position === 'bottom' ? 'selected' : ''}>Bottom</option>
                            <option value="left" ${component.position === 'left' ? 'selected' : ''}>Left</option>
                            <option value="right" ${component.position === 'right' ? 'selected' : ''}>Right</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>Filter:</label>
                        <select id="prop-filter">
                            <option value="none" ${!component.filter || component.filter === 'none' ? 'selected' : ''}>None</option>
                            <option value="grayscale(100%)" ${component.filter === 'grayscale(100%)' ? 'selected' : ''}>Grayscale</option>
                            <option value="sepia(100%)" ${component.filter === 'sepia(100%)' ? 'selected' : ''}>Sepia</option>
                            <option value="blur(5px)" ${component.filter === 'blur(5px)' ? 'selected' : ''}>Blur</option>
                            <option value="brightness(150%)" ${component.filter === 'brightness(150%)' ? 'selected' : ''}>Bright</option>
                            <option value="contrast(150%)" ${component.filter === 'contrast(150%)' ? 'selected' : ''}>High Contrast</option>
                        </select>
                    </div>
                `;
                break;
                
            case 'dropdown':
            case 'filter-panel':
                html = `
                    <div class="property-row">
                        <label>Placeholder:</label>
                        <input type="text" id="prop-placeholder" value="${component.placeholder || 'Select...'}" placeholder="Placeholder text">
                    </div>
                `;
                break;
                
            case 'pivot-table':
                html = `
                    <div class="property-group">
                        <h4>Pivot Configuration</h4>
                        <div class="property-row">
                            <label>Row Field:</label>
                            <input type="text" id="prop-rowfield" value="${(component.rowFields && component.rowFields[0]) || 'region'}" placeholder="e.g. region">
                        </div>
                        <div class="property-row">
                            <label>Column Field:</label>
                            <input type="text" id="prop-colfield" value="${(component.columnFields && component.columnFields[0]) || 'quarter'}" placeholder="e.g. quarter">
                        </div>
                        <div class="property-row">
                            <label>Value Field:</label>
                            <input type="text" id="prop-valuefield" value="${component.valueField || 'sales'}" placeholder="e.g. sales">
                        </div>
                        <div class="property-row">
                            <label>Aggregation:</label>
                            <select id="prop-aggregation">
                                <option value="sum" ${component.aggregation === 'sum' ? 'selected' : ''}>Sum</option>
                                <option value="avg" ${component.aggregation === 'avg' ? 'selected' : ''}>Average</option>
                                <option value="count" ${component.aggregation === 'count' ? 'selected' : ''}>Count</option>
                                <option value="min" ${component.aggregation === 'min' ? 'selected' : ''}>Min</option>
                                <option value="max" ${component.aggregation === 'max' ? 'selected' : ''}>Max</option>
                            </select>
                        </div>
                        <div class="property-row">
                            <label>Show Totals:</label>
                            <input type="checkbox" id="prop-showtotals" ${component.showTotals !== false ? 'checked' : ''}>
                        </div>
                        <div class="property-row">
                            <label>Grand Total:</label>
                            <input type="checkbox" id="prop-grandtotal" ${component.showGrandTotal !== false ? 'checked' : ''}>
                        </div>
                    </div>
                `;
                break;
                
            case 'slicer':
                html = `
                    <div class="property-group">
                        <h4>Slicer Settings</h4>
                        <div class="property-row">
                            <label>Field Name:</label>
                            <input type="text" id="prop-slicerfield" value="${component.slicerField || 'Category'}" placeholder="Field to filter">
                        </div>
                        <div class="property-row">
                            <label>Slicer Type:</label>
                            <select id="prop-slicertype">
                                <option value="list" ${component.slicerType === 'list' ? 'selected' : ''}>List</option>
                                <option value="dropdown" ${component.slicerType === 'dropdown' ? 'selected' : ''}>Dropdown</option>
                                <option value="buttons" ${component.slicerType === 'buttons' ? 'selected' : ''}>Buttons</option>
                            </select>
                        </div>
                        <div class="property-row">
                            <label>Multi-Select:</label>
                            <input type="checkbox" id="prop-multiselect" ${component.multiSelect !== false ? 'checked' : ''}>
                        </div>
                        <div class="property-row">
                            <label>Show Search:</label>
                            <input type="checkbox" id="prop-showsearch" ${component.showSearch !== false ? 'checked' : ''}>
                        </div>
                        <div class="property-row">
                            <label>Items:</label>
                            <textarea id="prop-sliceritems" rows="3" placeholder="One item per line">${(component.slicerItems || []).join('\\n')}</textarea>
                        </div>
                    </div>
                `;
                break;
                
            case 'data-table':
            case 'pivot-table':
                if (component.type === 'data-table' || component.type === 'pivot-table') {
                    html += `
                        <div class="property-group">
                            <h4>Conditional Formatting</h4>
                            <div class="property-row">
                                <label>Enable:</label>
                                <input type="checkbox" id="prop-conditionalformat" ${component.conditionalFormat ? 'checked' : ''}>
                            </div>
                            <div class="property-row">
                                <label>Rule Type:</label>
                                <select id="prop-formatrule">
                                    <option value="value" ${component.formatRule === 'value' ? 'selected' : ''}>Value Range</option>
                                    <option value="topbottom" ${component.formatRule === 'topbottom' ? 'selected' : ''}>Top/Bottom</option>
                                    <option value="databars" ${component.formatRule === 'databars' ? 'selected' : ''}>Data Bars</option>
                                    <option value="colorscale" ${component.formatRule === 'colorscale' ? 'selected' : ''}>Color Scale</option>
                                    <option value="icons" ${component.formatRule === 'icons' ? 'selected' : ''}>Icon Sets</option>
                                </select>
                            </div>
                            <div class="property-row">
                                <label>Min Color:</label>
                                <input type="color" id="prop-mincolor" value="${component.minColor || '#ef4444'}">
                            </div>
                            <div class="property-row">
                                <label>Max Color:</label>
                                <input type="color" id="prop-maxcolor" value="${component.maxColor || '#22c55e'}">
                            </div>
                            <div class="property-row">
                                <label>Threshold:</label>
                                <input type="number" id="prop-threshold" value="${component.threshold || 0}" placeholder="Value threshold">
                            </div>
                        </div>
                    `;
                }
                break;
                
            default:
                if (component.type.startsWith('chart-')) {
                    html = `
                        <div class="property-row">
                            <label>Chart Title:</label>
                            <input type="text" id="prop-charttitle" value="${component.chartTitle || ''}" placeholder="Chart Title">
                        </div>
                        <div class="property-row">
                            <label>Legend:</label>
                            <input type="checkbox" id="prop-legend" ${component.showLegend !== false ? 'checked' : ''}>
                        </div>
                        <div class="property-row">
                            <label>Grid Lines:</label>
                            <input type="checkbox" id="prop-gridlines" ${component.showGrid !== false ? 'checked' : ''}>
                        </div>
                        <div class="property-row">
                            <label>Animation:</label>
                            <input type="checkbox" id="prop-animation" ${component.animation !== false ? 'checked' : ''}>
                        </div>
                    `;
                }
                break;
        }
        
        return html;
    }
    
    generateDataTab(component) {
        console.log('=== GENERATING DATA TAB ===');
        console.log('Component:', component.id, component.type);
        
        // Ensure data manager is initialized
        if (!this.dashboard.dataManager) {
            console.error('DataManager not initialized!');
            return `
                <div class="property-group">
                    <div style="background: #fee2e2; padding: 12px; border-radius: 6px; border-left: 3px solid #dc2626;">
                        <p style="margin: 0; padding: 0; font-size: 11px; color: #7f1d1d;">
                            <i class="fas fa-exclamation-circle"></i> <strong>Error: Data manager not available</strong>
                        </p>
                    </div>
                </div>`;
        }
        
        // Check if data binding manager exists
        if (!this.dashboard.dataBindingManager) {
            console.error('DataBindingManager not initialized!');
            return `
                <div class="property-group">
                    <div style="background: #fee2e2; padding: 12px; border-radius: 6px; border-left: 3px solid #dc2626;">
                        <p style="margin: 0; padding: 0; font-size: 11px; color: #7f1d1d;">
                            <i class="fas fa-exclamation-circle"></i> <strong>Error: Data binding manager not available</strong>
                        </p>
                    </div>
                </div>`;
        }
        
        const dataSources = this.dashboard.dataBindingManager.getAvailableDataSources();
        console.log('Available data sources:', dataSources.length);
        dataSources.forEach((ds, idx) => {
            console.log(`  ${idx + 1}. ${ds.name} (${ds.id}) - ${ds.type} - ${ds.recordCount} records`);
        });
        
        const binding = this.dashboard.dataBindingManager.getComponentBinding(component.id);
        console.log('Current binding:', binding);
        
        // Get current data source if bound
        let currentSource = null;
        if (binding) {
            currentSource = this.dashboard.dataManager?.getDataSource(binding.sourceId);
            console.log('Current data source:', currentSource ? currentSource.name : 'not found');
        }
        
        console.log('=== END DATA TAB INFO ===');
        
        return `
            <div class="property-group">
                <h4>
                    Data Sources
                    <button class="btn btn-sm btn-outline" id="refresh-sources-btn" style="float: right; font-size: 11px; padding: 4px 10px;" title="Refresh data sources">
                        <i class="fas fa-sync-alt"></i>
                    </button>
                </h4>
                
                ${dataSources.length === 0 ? `
                    <div style="background: #fef3c7; padding: 12px; border-radius: 6px; border-left: 3px solid #f59e0b; margin-bottom: 12px;">
                        <p style="margin: 0; padding: 0; font-size: 11px; color: #92400e;">
                            <i class="fas fa-exclamation-triangle"></i> <strong>No data sources available</strong>
                        </p>
                        <p style="margin: 5px 0 0 0; padding: 0; font-size: 10px; color: #92400e;">
                            Data is still loading or there was an error. Check the console for details.
                        </p>
                        <button class="btn btn-sm btn-outline" id="force-refresh-btn" style="margin-top: 8px; width: 100%; font-size: 11px;">
                            <i class="fas fa-redo"></i> Force Reload Data Sources
                        </button>
                    </div>
                ` : ''}
                
                <div class="property-row">
                    <label>Source:</label>
                    <select id="prop-datasource">
                        <option value="">Select a data source...</option>
                        ${dataSources.map(ds => `
                            <option value="${ds.id}" ${binding?.sourceId === ds.id ? 'selected' : ''}>
                                ${ds.name} (${ds.type}) - ${ds.recordCount} records
                            </option>
                        `).join('')}
                    </select>
                </div>
                ${currentSource && currentSource.fields ? `
                    <div class="property-row">
                        <small style="color: #6b7280; display: block; margin-top: 4px;">
                            <strong>Available fields:</strong> ${currentSource.fields.slice(0, 5).join(', ')}${currentSource.fields.length > 5 ? '...' : ''}
                        </small>
                    </div>
                ` : ''}
                
                ${this.generateFieldMapping(component, currentSource, binding)}
                
                <div class="property-row">
                    <button class="btn btn-primary btn-sm" id="bind-data-btn" style="width: 100%;">
                        <i class="fas fa-link"></i> ${binding ? 'Update' : 'Bind'} Data Binding
                    </button>
                </div>
                ${binding ? `
                    <div class="property-row">
                        <button class="btn btn-outline btn-sm" id="unbind-data-btn" style="width: 100%; margin-top: 6px;">
                            <i class="fas fa-unlink"></i> Remove Binding
                        </button>
                    </div>
                ` : ''}
                ${binding ? `
                    <div class="property-row" style="background: #d1fae5; padding: 8px; border-radius: 4px; margin-top: 8px; border-left: 3px solid #10b981;">
                        <small style="color: #065f46; display: block;">
                            <i class="fas fa-check-circle"></i> <strong>Bound to:</strong> ${binding.sourceId}
                        </small>
                        <small style="color: #065f46; display: block; margin-top: 4px;">
                            Last updated: ${new Date(binding.lastUpdate).toLocaleTimeString()}
                        </small>
                    </div>
                ` : ''}
            </div>
            
            <div class="property-group">
                <h4>Import Data</h4>
                <div class="property-row">
                    <button class="btn btn-outline btn-sm" id="import-csv-btn" style="width: 100%;">
                        <i class="fas fa-file-csv"></i> Import CSV/Excel
                    </button>
                    <input type="file" id="csv-file-input" accept=".csv,.xlsx,.xls" style="display: none;">
                </div>
                <div class="property-row">
                    <button class="btn btn-outline btn-sm" id="import-json-btn" style="width: 100%;">
                        <i class="fas fa-file-code"></i> Import JSON
                    </button>
                    <input type="file" id="json-file-input" accept=".json" style="display: none;">
                </div>
            </div>
            
            ${binding ? `
                <div class="property-group">
                    <h4>Filters</h4>
                    <div class="property-row">
                        <label style="font-size: 11px;">Max Rows:</label>
                        <input type="number" id="filter-maxrows" value="${binding.mapping?.maxRows || 100}" min="1" max="10000" style="font-size: 11px;">
                    </div>
                    <div class="property-row">
                        <button class="btn btn-outline btn-sm" id="apply-filters-btn" style="width: 100%; font-size: 11px;">
                            <i class="fas fa-filter"></i> Apply Filters
                        </button>
                    </div>
                </div>
            ` : ''}
            
            ${binding ? `
                <div class="property-group">
                    <h4>Data Actions</h4>
                    <div class="property-row">
                        <button class="btn btn-secondary btn-sm" id="refresh-data-btn" style="width: 100%;">
                            <i class="fas fa-sync"></i> Refresh Data
                        </button>
                    </div>
                    <div class="property-row">
                        <button class="btn btn-outline btn-sm" id="preview-data-btn" style="width: 100%;">
                            <i class="fas fa-eye"></i> Preview Data
                        </button>
                    </div>
                </div>
            ` : ''}
            
            ${this.generateTypeSpecificDataProps(component)}
        `;
    }
    
    generateFieldMapping(component, dataSource, binding) {
        if (!dataSource || !dataSource.fields || dataSource.fields.length === 0) {
            return '';
        }
        
        const fields = dataSource.fields;
        const componentType = component.type;
        
        // Chart mapping
        if (componentType.startsWith('chart-')) {
            return `
                <div class="property-group" style="background: #f9fafb; padding: 10px; border-radius: 6px; margin-top: 10px;">
                    <h5 style="font-size: 12px; margin-bottom: 8px; color: #374151;">Field Mapping</h5>
                    <div class="property-row">
                        <label style="font-size: 11px;">Label Field:</label>
                        <select id="mapping-labelField" style="font-size: 11px;">
                            <option value="">Auto</option>
                            ${fields.map(f => `<option value="${f}" ${binding?.mapping?.labelField === f ? 'selected' : ''}>${f}</option>`).join('')}
                        </select>
                    </div>
                    <div class="property-row">
                        <label style="font-size: 11px;">Value Field:</label>
                        <select id="mapping-valueField" style="font-size: 11px;">
                            <option value="">Auto</option>
                            ${fields.map(f => `<option value="${f}" ${binding?.mapping?.valueField === f ? 'selected' : ''}>${f}</option>`).join('')}
                        </select>
                    </div>
                </div>
            `;
        }
        
        // KPI mapping
        if (componentType === 'kpi-card') {
            return `
                <div class="property-group" style="background: #f9fafb; padding: 10px; border-radius: 6px; margin-top: 10px;">
                    <h5 style="font-size: 12px; margin-bottom: 8px; color: #374151;">Field Mapping</h5>
                    <div class="property-row">
                        <label style="font-size: 11px;">Value Field:</label>
                        <select id="mapping-valueField" style="font-size: 11px;">
                            <option value="">Auto</option>
                            ${fields.map(f => `<option value="${f}" ${binding?.mapping?.valueField === f ? 'selected' : ''}>${f}</option>`).join('')}
                        </select>
                    </div>
                    <div class="property-row">
                        <label style="font-size: 11px;">Aggregation:</label>
                        <select id="mapping-aggregate" style="font-size: 11px;">
                            <option value="none" ${!binding?.mapping?.aggregate ? 'selected' : ''}>None (First Value)</option>
                            <option value="sum" ${binding?.mapping?.aggregate === 'sum' ? 'selected' : ''}>Sum</option>
                            <option value="avg" ${binding?.mapping?.aggregate === 'avg' ? 'selected' : ''}>Average</option>
                            <option value="count" ${binding?.mapping?.aggregate === 'count' ? 'selected' : ''}>Count</option>
                            <option value="max" ${binding?.mapping?.aggregate === 'max' ? 'selected' : ''}>Maximum</option>
                            <option value="min" ${binding?.mapping?.aggregate === 'min' ? 'selected' : ''}>Minimum</option>
                        </select>
                    </div>
                </div>
            `;
        }
        
        // Dropdown mapping
        if (componentType === 'dropdown') {
            return `
                <div class="property-group" style="background: #f9fafb; padding: 10px; border-radius: 6px; margin-top: 10px;">
                    <h5 style="font-size: 12px; margin-bottom: 8px; color: #374151;">Field Mapping</h5>
                    <div class="property-row">
                        <label style="font-size: 11px;">Options Field:</label>
                        <select id="mapping-optionsField" style="font-size: 11px;">
                            <option value="">Select field...</option>
                            ${fields.map(f => `<option value="${f}" ${binding?.mapping?.optionsField === f ? 'selected' : ''}>${f}</option>`).join('')}
                        </select>
                    </div>
                    <div class="property-row">
                        <small style="color: #6b7280; font-size: 10px;">Unique values from this field will populate dropdown options</small>
                    </div>
                </div>
            `;
        }
        
        // Filter Panel mapping
        if (componentType === 'filter-panel') {
            return `
                <div class="property-group" style="background: #f9fafb; padding: 10px; border-radius: 6px; margin-top: 10px;">
                    <h5 style="font-size: 12px; margin-bottom: 8px; color: #374151;">Filter Configuration</h5>
                    <div class="property-row">
                        <label style="font-size: 11px;">Filter Field:</label>
                        <select id="mapping-filterField" style="font-size: 11px;">
                            <option value="">Select field...</option>
                            ${fields.map(f => `<option value="${f}" ${binding?.mapping?.filterField === f ? 'selected' : ''}>${f}</option>`).join('')}
                        </select>
                    </div>
                    <div class="property-row">
                        <label style="font-size: 11px;">Filter Type:</label>
                        <select id="mapping-filterType" style="font-size: 11px;">
                            <option value="select" ${binding?.mapping?.filterType === 'select' ? 'selected' : ''}>Dropdown</option>
                            <option value="text" ${binding?.mapping?.filterType === 'text' ? 'selected' : ''}>Text Search</option>
                            <option value="range" ${binding?.mapping?.filterType === 'range' ? 'selected' : ''}>Range</option>
                            <option value="date" ${binding?.mapping?.filterType === 'date' ? 'selected' : ''}>Date Range</option>
                        </select>
                    </div>
                </div>
            `;
        }
        
        // Table mapping
        if (componentType === 'data-table' || componentType.startsWith('table-')) {
            return `
                <div class="property-group" style="background: #f9fafb; padding: 10px; border-radius: 6px; margin-top: 10px;">
                    <h5 style="font-size: 12px; margin-bottom: 8px; color: #374151;">Table Options</h5>
                    <div class="property-row">
                        <label style="font-size: 11px;">
                            <input type="checkbox" id="mapping-allFields" ${!binding?.mapping?.columns ? 'checked' : ''}>
                            Show all fields
                        </label>
                    </div>
                    <div class="property-row">
                        <label style="font-size: 11px;">Max Rows:</label>
                        <input type="number" id="mapping-maxRows" value="${binding?.mapping?.maxRows || 100}" min="1" max="1000" style="font-size: 11px;">
                    </div>
                </div>
            `;
        }
        
        return '';
    }
    
    generateTypeSpecificDataProps(component) {
        if (component.type === 'pivot-table') {
            return `
                <div class="property-group">
                    <h4>Pivot Table Configuration</h4>
                    <p style="font-size: 11px; color: #6b7280; margin-bottom: 12px;">
                        Configure pivot table by selecting:<br>
                        • Row fields (dimensions)<br>
                        • Column fields (dimensions)<br>
                        • Value field (metric)<br>
                        • Aggregation method
                    </p>
                    <div class="property-row">
                        <label>Row Fields:</label>
                        <input type="text" id="prop-rowfields" value="${(component.rowFields && component.rowFields.join(', ')) || 'region'}" placeholder="e.g. region, product">
                        <small style="display: block; color: #6b7280; font-size: 10px; margin-top: 2px;">Comma-separated field names</small>
                    </div>
                    <div class="property-row">
                        <label>Column Fields:</label>
                        <input type="text" id="prop-columnfields" value="${(component.columnFields && component.columnFields.join(', ')) || 'quarter'}" placeholder="e.g. quarter, year">
                        <small style="display: block; color: #6b7280; font-size: 10px; margin-top: 2px;">Comma-separated field names</small>
                    </div>
                    <div class="property-row">
                        <label>Value Field:</label>
                        <input type="text" id="prop-valuefield" value="${component.valueField || 'sales'}" placeholder="e.g. sales, revenue">
                        <small style="display: block; color: #6b7280; font-size: 10px; margin-top: 2px;">Numeric field to aggregate</small>
                    </div>
                    <div class="property-row">
                        <label>Aggregation Method:</label>
                        <select id="prop-aggregation">
                            <option value="sum" ${component.aggregation === 'sum' ? 'selected' : ''}>Sum</option>
                            <option value="avg" ${component.aggregation === 'avg' ? 'selected' : ''}>Average</option>
                            <option value="count" ${component.aggregation === 'count' ? 'selected' : ''}>Count</option>
                            <option value="min" ${component.aggregation === 'min' ? 'selected' : ''}>Minimum</option>
                            <option value="max" ${component.aggregation === 'max' ? 'selected' : ''}>Maximum</option>
                        </select>
                    </div>
                    <div class="property-row">
                        <label>
                            <input type="checkbox" id="prop-showtotals" ${component.showTotals !== false ? 'checked' : ''}>
                            Show Row/Column Totals
                        </label>
                    </div>
                    <div class="property-row">
                        <label>
                            <input type="checkbox" id="prop-grandtotal" ${component.showGrandTotal !== false ? 'checked' : ''}>
                            Show Grand Total
                        </label>
                    </div>
                    <div class="property-row">
                        <button class="btn btn-primary btn-sm" id="apply-pivot-btn" style="width: 100%; margin-top: 8px;">
                            <i class="fas fa-check"></i> Apply Pivot Configuration
                        </button>
                    </div>
                </div>
            `;
        }
        
        if (component.type.startsWith('chart-')) {
            return `
                <div class="property-group">
                    <h4>Chart Data</h4>
                    <div class="property-row">
                        <label>Labels:</label>
                        <textarea id="prop-labels" rows="2" placeholder="Q1, Q2, Q3, Q4">${component.data?.labels?.join(', ') || ''}</textarea>
                    </div>
                    <div class="property-row">
                        <label>Values:</label>
                        <textarea id="prop-values" rows="2" placeholder="100, 200, 300, 400">${component.data?.datasets?.[0]?.data?.join(', ') || ''}</textarea>
                    </div>
                </div>
            `;
        }
        
        if (component.type === 'table-basic') {
            return `
                <div class="property-group">
                    <h4>Table Data</h4>
                    <div class="property-row">
                        <label>Columns:</label>
                        <textarea id="prop-columns" rows="2" placeholder="Name, Age, City">${component.columns?.join(', ') || ''}</textarea>
                    </div>
                    <div class="property-row">
                        <button class="btn btn-secondary btn-sm">
                            <i class="fas fa-edit"></i> Edit Rows
                        </button>
                    </div>
                </div>
            `;
        }
        
        return '<p style="color: #666; font-size: 12px; padding: 20px;">No data options for this component type.</p>';
    }
    
    generateAdvancedTab(component) {
        return `
            <div class="property-group">
                <h4>Animation</h4>
                <div class="property-row">
                    <label>
                        <input type="checkbox" id="prop-animated" ${component.animated ? 'checked' : ''}>
                        Enable Animation
                    </label>
                </div>
                <div class="property-row">
                    <label>Duration:</label>
                    <input type="number" id="prop-duration" value="${component.duration || 300}" min="0" max="2000" step="100">
                    <span style="font-size: 11px; color: #666;">ms</span>
                </div>
            </div>
            
            <div class="property-group">
                <h4>Interactions</h4>
                <div class="property-row">
                    <label>
                        <input type="checkbox" id="prop-clickable" ${component.clickable ? 'checked' : ''}>
                        Clickable
                    </label>
                </div>
                <div class="property-row">
                    <label>
                        <input type="checkbox" id="prop-draggable" ${component.draggable !== false ? 'checked' : ''}>
                        Draggable
                    </label>
                </div>
            </div>
            
            <div class="property-group">
                <h4>Custom CSS</h4>
                <div class="property-row">
                    <textarea id="prop-customcss" rows="4" placeholder=".my-component { ... }" style="font-family: monospace; font-size: 11px;">${component.customCSS || ''}</textarea>
                </div>
            </div>
            
            <div class="property-group">
                <h4>Actions</h4>
                <div class="property-row">
                    <button class="btn btn-secondary btn-sm" id="duplicate-btn" style="width: 100%;">
                        <i class="fas fa-copy"></i> Duplicate Component
                    </button>
                </div>
                <div class="property-row">
                    <button class="btn btn-outline btn-sm" id="delete-btn" style="width: 100%; color: #dc2626; border-color: #dc2626;">
                        <i class="fas fa-trash"></i> Delete Component
                    </button>
                </div>
            </div>
        `;
    }
    
    attachPropertyEventListeners(component) {
        // Position & Size
        this.attachInputListener('prop-x', (value) => {
            component.x = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-y', (value) => {
            component.y = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-width', (value) => {
            component.width = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-height', (value) => {
            component.height = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-title', (value) => {
            component.title = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-zindex', (value) => {
            component.zIndex = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Appearance properties
        this.attachInputListener('prop-bgcolor', (value) => {
            component.backgroundColor = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-border', (value) => {
            component.border = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-radius', (value) => {
            component.borderRadius = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-shadow', (value) => {
            component.boxShadow = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-opacity', (value) => {
            component.opacity = parseFloat(value) / 100;
            const opacityValue = document.getElementById('opacity-value');
            if (opacityValue) opacityValue.textContent = value + '%';
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-rotation', (value) => {
            component.rotation = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Type-specific properties
        this.attachInputListener('prop-text', (value) => {
            component.text = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-textcolor', (value) => {
            component.color = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-color', (value) => {
            component.color = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-fontsize', (value) => {
            component.fontSize = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-fontweight', (value) => {
            component.fontWeight = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-align', (value) => {
            component.alignment = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-value', (value) => {
            component.value = parseFloat(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-min', (value) => {
            component.min = parseFloat(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-max', (value) => {
            component.max = parseFloat(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-format', (value) => {
            component.format = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-prefix', (value) => {
            component.prefix = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-suffix', (value) => {
            component.suffix = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-change', (value) => {
            component.change = parseFloat(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-trend', (value) => {
            component.changeType = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-showvalue', (value, element) => {
            component.showValue = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-src', (value) => {
            component.src = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-alt', (value) => {
            component.alt = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-fit', (value) => {
            component.fit = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-icon', (value) => {
            component.iconName = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-iconsize', (value) => {
            component.size = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-placeholder', (value) => {
            component.placeholder = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-size', (value) => {
            component.size = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Chart-specific
        this.attachInputListener('prop-charttitle', (value) => {
            component.chartTitle = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-legend', (value, element) => {
            component.showLegend = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-gridlines', (value, element) => {
            component.showGrid = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-animation', (value, element) => {
            component.animation = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Pivot table settings
        this.attachInputListener('prop-rowfield', (value) => {
            component.rowFields = [value];
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-colfield', (value) => {
            component.columnFields = [value];
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-valuefield', (value) => {
            component.valueField = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-aggregation', (value) => {
            component.aggregation = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-showtotals', (value, element) => {
            component.showTotals = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-grandtotal', (value, element) => {
            component.showGrandTotal = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Slicer settings
        this.attachInputListener('prop-slicerfield', (value) => {
            component.slicerField = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-slicertype', (value) => {
            component.slicerType = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-multiselect', (value, element) => {
            component.multiSelect = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-showsearch', (value, element) => {
            component.showSearch = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-sliceritems', (value) => {
            component.slicerItems = value.split('\\n').filter(item => item.trim());
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Conditional formatting
        this.attachInputListener('prop-conditionalformat', (value, element) => {
            component.conditionalFormat = element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-formatrule', (value) => {
            component.formatRule = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-mincolor', (value) => {
            component.minColor = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-maxcolor', (value) => {
            component.maxColor = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-threshold', (value) => {
            component.threshold = parseFloat(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Container settings
        this.attachInputListener('prop-padding', (value) => {
            component.padding = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-layout', (value) => {
            component.layout = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-gap', (value) => {
            component.gap = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-justify', (value) => {
            component.justifyContent = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-alignitems', (value) => {
            component.alignItems = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Divider settings
        this.attachInputListener('prop-dividerstyle', (value) => {
            component.dividerStyle = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-thickness', (value) => {
            component.thickness = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-dividercolor', (value) => {
            component.dividerColor = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-dividerwidth', (value) => {
            component.dividerWidth = parseInt(value);
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-orientation', (value) => {
            component.orientation = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-dividertext', (value) => {
            component.dividerText = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Spacer settings
        this.attachInputListener('prop-spacertype', (value) => {
            component.spacerType = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-showlabel', (value, element) => {
            component.showLabel = element.checked;
            const labelInput = document.getElementById('prop-spacerlabel');
            if (labelInput) labelInput.disabled = !element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-spacerlabel', (value) => {
            component.spacerLabel = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Image settings
        this.attachInputListener('prop-position', (value) => {
            component.position = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-filter', (value) => {
            component.filter = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Icon settings
        this.attachInputListener('prop-iconbg', (value, element) => {
            component.showBackground = element.checked;
            const bgColorInput = document.getElementById('prop-iconbgcolor');
            if (bgColorInput) bgColorInput.disabled = !element.checked;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        this.attachInputListener('prop-iconbgcolor', (value) => {
            component.bgColor = value;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        });
        
        // Action buttons
        const duplicateBtn = document.getElementById('duplicate-btn');
        if (duplicateBtn) {
            duplicateBtn.addEventListener('click', () => {
                this.dashboard.duplicateSelected();
            });
        }
        
        const deleteBtn = document.getElementById('delete-btn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                if (confirm('Are you sure you want to delete this component?')) {
                    this.dashboard.deleteSelected();
                    this.hideProperties();
                }
            });
        }
        
        // Data binding buttons
        const refreshSourcesBtn = document.getElementById('refresh-sources-btn');
        if (refreshSourcesBtn) {
            refreshSourcesBtn.addEventListener('click', async () => {
                const icon = refreshSourcesBtn.querySelector('i');
                icon.classList.add('fa-spin');
                await this.dashboard.dataManager?.refreshDatabaseSources();
                this.showComponentProperties(component.id); // Refresh panel
                setTimeout(() => icon.classList.remove('fa-spin'), 500);
            });
        }
        
        const forceRefreshBtn = document.getElementById('force-refresh-btn');
        if (forceRefreshBtn) {
            forceRefreshBtn.addEventListener('click', async () => {
                console.log('Force refreshing data sources...');
                const icon = forceRefreshBtn.querySelector('i');
                icon.classList.add('fa-spin');
                
                // Re-initialize data manager
                if (this.dashboard.dataManager) {
                    await this.dashboard.dataManager.init();
                    console.log('Data manager re-initialized');
                    console.log('Available sources:', this.dashboard.dataManager.getAllDataSources());
                }
                
                this.showComponentProperties(component.id); // Refresh panel
                setTimeout(() => icon.classList.remove('fa-spin'), 500);
            });
        }
        
        const bindDataBtn = document.getElementById('bind-data-btn');
        if (bindDataBtn) {
            bindDataBtn.addEventListener('click', () => {
                const sourceId = document.getElementById('prop-datasource').value;
                if (!sourceId) {
                    alert('Please select a data source');
                    return;
                }
                
                // Collect field mapping
                const mapping = {};
                const labelField = document.getElementById('mapping-labelField');
                const valueField = document.getElementById('mapping-valueField');
                const aggregate = document.getElementById('mapping-aggregate');
                const maxRows = document.getElementById('mapping-maxRows');
                
                if (labelField && labelField.value) mapping.labelField = labelField.value;
                if (valueField && valueField.value) mapping.valueField = valueField.value;
                if (aggregate && aggregate.value !== 'none') mapping.aggregate = aggregate.value;
                if (maxRows && maxRows.value) mapping.maxRows = parseInt(maxRows.value);
                
                const success = this.dashboard.dataBindingManager.bindComponentToData(component.id, sourceId, mapping);
                if (success) {
                    console.log('Data bound successfully with mapping:', mapping);
                    this.showComponentProperties(component.id); // Refresh
                } else {
                    alert('Failed to bind data');
                }
            });
        }
        
        const unbindDataBtn = document.getElementById('unbind-data-btn');
        if (unbindDataBtn) {
            unbindDataBtn.addEventListener('click', () => {
                if (confirm('Remove data binding from this component?')) {
                    this.dashboard.dataBindingManager.unbindComponent(component.id);
                    this.showComponentProperties(component.id); // Refresh
                }
            });
        }
        
        const refreshDataBtn = document.getElementById('refresh-data-btn');
        if (refreshDataBtn) {
            refreshDataBtn.addEventListener('click', () => {
                this.dashboard.dataBindingManager.updateComponentData(component.id);
                alert('Data refreshed!');
            });
        }
        
        const previewDataBtn = document.getElementById('preview-data-btn');
        if (previewDataBtn) {
            previewDataBtn.addEventListener('click', () => {
                const binding = this.dashboard.dataBindingManager.getComponentBinding(component.id);
                if (binding) {
                    const dataSource = this.dashboard.dataManager?.getDataSource(binding.sourceId);
                    if (dataSource) {
                        console.log('Data Source:', dataSource.name);
                        console.log('Type:', dataSource.type);
                        console.log('Records:', dataSource.data.length);
                        console.log('Sample:', dataSource.data.slice(0, 5));
                        alert(`Data Source: ${dataSource.name}\n\nType: ${dataSource.type}\nRecords: ${dataSource.data.length}\n\nCheck console for details`);
                    }
                }
            });
        }
        
        // Import CSV/Excel
        const importCsvBtn = document.getElementById('import-csv-btn');
        const csvFileInput = document.getElementById('csv-file-input');
        if (importCsvBtn && csvFileInput) {
            importCsvBtn.addEventListener('click', () => csvFileInput.click());
            csvFileInput.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (file) {
                    try {
                        const sourceId = await this.importDataFile(file, component);
                        alert(`Data imported successfully! Source: ${sourceId}`);
                        this.showComponentProperties(component.id);
                    } catch (error) {
                        alert('Failed to import file: ' + error.message);
                    }
                }
            });
        }
        
        // Import JSON
        const importJsonBtn = document.getElementById('import-json-btn');
        const jsonFileInput = document.getElementById('json-file-input');
        if (importJsonBtn && jsonFileInput) {
            importJsonBtn.addEventListener('click', () => jsonFileInput.click());
            jsonFileInput.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (file) {
                    try {
                        const sourceId = await this.importDataFile(file, component);
                        alert(`Data imported successfully! Source: ${sourceId}`);
                        this.showComponentProperties(component.id);
                    } catch (error) {
                        alert('Failed to import file: ' + error.message);
                    }
                }
            });
        }
        
        // Apply filters
        const applyFiltersBtn = document.getElementById('apply-filters-btn');
        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => {
                const binding = this.dashboard.dataBindingManager.getComponentBinding(component.id);
                if (binding) {
                    const maxRows = document.getElementById('filter-maxrows')?.value;
                    if (maxRows) {
                        binding.mapping.maxRows = parseInt(maxRows);
                        this.dashboard.dataBindingManager.updateComponentData(component.id);
                        alert('Filters applied!');
                    }
                }
            });
        }
        
        const uploadDataBtn = document.getElementById('upload-data-btn');
        const fileInput = document.getElementById('data-file-input');
        if (uploadDataBtn && fileInput) {
            uploadDataBtn.addEventListener('click', () => {
                fileInput.click();
            });
            
            fileInput.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (file) {
                    try {
                        const sourceId = await this.dashboard.dataBindingManager.createDataSourceFromFile(file);
                        this.dashboard.dataBindingManager.bindComponentToData(component.id, sourceId);
                        this.showComponentProperties(component.id); // Refresh
                        alert('Data file loaded successfully!');
                    } catch (error) {
                        alert('Failed to load data file: ' + error.message);
                    }
                }
            });
        }
        
        const fetchApiBtn = document.getElementById('fetch-api-btn');
        if (fetchApiBtn) {
            fetchApiBtn.addEventListener('click', async () => {
                const url = document.getElementById('prop-dataurl').value;
                if (url) {
                    try {
                        const data = await this.dashboard.dataBindingManager.loadDataFromURL(url);
                        const sourceId = 'api-' + Date.now();
                        this.dashboard.dataBindingManager.addDataSource(sourceId, {
                            type: 'api',
                            url: url,
                            data: data
                        });
                        this.dashboard.dataBindingManager.bindComponentToData(component.id, sourceId);
                        this.showComponentProperties(component.id); // Refresh
                        alert('Data fetched successfully!');
                    } catch (error) {
                        alert('Failed to fetch data: ' + error.message);
                    }
                }
            });
        }
        
        const simulateDataBtn = document.getElementById('simulate-data-btn');
        if (simulateDataBtn) {
            simulateDataBtn.addEventListener('click', () => {
                const binding = this.dashboard.dataBindingManager.getComponentBinding(component.id);
                if (binding) {
                    this.dashboard.dataBindingManager.simulateLiveData(binding.dataSourceId);
                    alert('Simulated data update applied!');
                }
            });
        }
        
        // Pivot table configuration
        const applyPivotBtn = document.getElementById('apply-pivot-btn');
        if (applyPivotBtn) {
            applyPivotBtn.addEventListener('click', () => {
                const rowFields = document.getElementById('prop-rowfields')?.value.split(',').map(f => f.trim()).filter(f => f);
                const columnFields = document.getElementById('prop-columnfields')?.value.split(',').map(f => f.trim()).filter(f => f);
                const valueField = document.getElementById('prop-valuefield')?.value.trim();
                const aggregation = document.getElementById('prop-aggregation')?.value;
                const showTotals = document.getElementById('prop-showtotals')?.checked;
                const showGrandTotal = document.getElementById('prop-grandtotal')?.checked;
                
                if (!valueField) {
                    alert('Please specify a value field');
                    return;
                }
                
                component.rowFields = rowFields;
                component.columnFields = columnFields;
                component.valueField = valueField;
                component.aggregation = aggregation || 'sum';
                component.showTotals = showTotals;
                component.showGrandTotal = showGrandTotal;
                
                this.dashboard.renderComponents();
                this.dashboard.markAsDirty();
                
                alert('Pivot table configuration applied!');
            });
        }
    }
    
    attachInputListener(id, callback) {
        const input = document.getElementById(id);
        if (input) {
            const eventType = input.tagName === 'SELECT' ? 'change' : 
                             input.type === 'checkbox' ? 'change' : 'input';
            
            input.addEventListener(eventType, (e) => {
                const value = input.type === 'checkbox' ? input.checked : input.value;
                callback(value);
            });
        }
    }
    
    hideProperties() {
        const propsContainer = document.getElementById('component-props');
        const noSelection = document.querySelector('.no-selection');

        if (propsContainer) {
            propsContainer.classList.remove('active');
            propsContainer.style.display = 'none';
        }
        if (noSelection) noSelection.style.display = 'flex';

        this.currentComponent = null;
        console.log('Properties panel hidden');
    }
    
    showDataSourceManager() {
        const modal = this.createDataSourceManagerModal();
        document.body.appendChild(modal);
        
        requestAnimationFrame(() => {
            modal.classList.add('active');
        });
    }
    
    createDataSourceManagerModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.id = 'datasource-modal';
        
        const dataSources = Array.from(this.dashboard.dataBindingManager.dataSources.values());
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 900px;">
                <div class="modal-header">
                    <h2><i class="fas fa-database"></i> Data Source Manager</h2>
                    <button class="modal-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="datasource-list">
                        ${dataSources.length > 0 ? dataSources.map(ds => this.renderDataSourceCard(ds)).join('') : '<p style="text-align: center; color: #9ca3af; padding: 40px;">No data sources yet. Upload a file or fetch from an API to get started.</p>'}
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary modal-cancel">Close</button>
                </div>
            </div>
        `;
        
        // Event listeners
        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal(modal));
        modal.querySelector('.modal-cancel').addEventListener('click', () => this.closeModal(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal(modal);
        });
        
        // Delete buttons
        modal.querySelectorAll('.delete-source-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const sourceId = btn.dataset.sourceId;
                if (confirm('Delete this data source? Components using it will be unbound.')) {
                    this.dashboard.dataBindingManager.dataSources.delete(sourceId);
                    this.closeModal(modal);
                    this.showDataSourceManager(); // Reopen with updated list
                }
            });
        });
        
        // Preview buttons
        modal.querySelectorAll('.preview-source-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const sourceId = btn.dataset.sourceId;
                const source = this.dashboard.dataBindingManager.dataSources.get(sourceId);
                if (source) {
                    this.showDataPreview(source);
                }
            });
        });
        
        return modal;
    }
    
    renderDataSourceCard(ds) {
        const typeIcons = {
            'static': 'fa-database',
            'file': 'fa-file',
            'api': 'fa-cloud',
            'live': 'fa-signal'
        };
        
        const typeColors = {
            'static': '#3b82f6',
            'file': '#10b981',
            'api': '#f59e0b',
            'live': '#ef4444'
        };
        
        return `
            <div class="datasource-card">
                <div class="datasource-header">
                    <div class="datasource-icon" style="background: ${typeColors[ds.type]};">
                        <i class="fas ${typeIcons[ds.type]}"></i>
                    </div>
                    <div class="datasource-info">
                        <h4>${ds.name}</h4>
                        <span class="datasource-type">${ds.type.toUpperCase()}</span>
                    </div>
                    <div class="datasource-actions">
                        <button class="btn btn-sm btn-outline preview-source-btn" data-source-id="${ds.id}">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-outline delete-source-btn" data-source-id="${ds.id}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
                <div class="datasource-details">
                    <div class="detail-item">
                        <span class="detail-label">ID:</span>
                        <span class="detail-value">${ds.id}</span>
                    </div>
                    ${ds.url ? `
                        <div class="detail-item">
                            <span class="detail-label">URL:</span>
                            <span class="detail-value">${ds.url}</span>
                        </div>
                    ` : ''}
                    ${ds.data ? `
                        <div class="detail-item">
                            <span class="detail-label">Records:</span>
                            <span class="detail-value">${Array.isArray(ds.data) ? ds.data.length : Object.keys(ds.data).length}</span>
                        </div>
                    ` : ''}
                </div>
            </div>
        `;
    }
    
    showDataPreview(source) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 800px;">
                <div class="modal-header">
                    <h2><i class="fas fa-eye"></i> Data Preview: ${source.name}</h2>
                    <button class="modal-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <pre style="background: #f3f4f6; padding: 20px; border-radius: 8px; max-height: 500px; overflow: auto; font-size: 12px;">${JSON.stringify(source.data, null, 2)}</pre>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-secondary modal-cancel">Close</button>
                </div>
            </div>
        `;
        
        modal.querySelector('.modal-close').addEventListener('click', () => this.closeModal(modal));
        modal.querySelector('.modal-cancel').addEventListener('click', () => this.closeModal(modal));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) this.closeModal(modal);
        });
        
        document.body.appendChild(modal);
        requestAnimationFrame(() => modal.classList.add('active'));
    }
    
    closeModal(modal) {
        modal.classList.remove('active');
        setTimeout(() => modal.remove(), 300);
    }
    
    async importDataFile(file, component) {
        const extension = file.name.split('.').pop().toLowerCase();
        let data, sourceId;
        
        if (extension === 'csv') {
            data = await this.parseCSV(file);
            sourceId = `csv-${Date.now()}`;
        } else if (extension === 'json') {
            data = await this.parseJSON(file);
            sourceId = `json-${Date.now()}`;
        } else if (extension === 'xlsx' || extension === 'xls') {
            alert('Excel files require a library. Please convert to CSV first or use JSON.');
            throw new Error('Excel not supported yet');
        } else {
            throw new Error('Unsupported file type');
        }
        
        // Add to data manager
        const fields = data.length > 0 ? Object.keys(data[0]) : [];
        this.dashboard.dataManager.addDataSource(sourceId, {
            name: file.name,
            type: 'file',
            data: data,
            fields: fields,
            lastUpdated: new Date()
        });
        
        // Auto-bind to component
        this.dashboard.dataBindingManager.bindComponentToData(component.id, sourceId, {
            labelField: fields[0],
            valueField: fields[1]
        });
        
        return sourceId;
    }
    
    async parseCSV(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const text = e.target.result;
                    const lines = text.split('\n').filter(line => line.trim());
                    if (lines.length === 0) {
                        reject(new Error('Empty file'));
                        return;
                    }
                    
                    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
                    const data = [];
                    
                    for (let i = 1; i < lines.length; i++) {
                        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
                        const row = {};
                        headers.forEach((header, index) => {
                            const value = values[index];
                            // Try to parse as number
                            row[header] = isNaN(value) ? value : parseFloat(value);
                        });
                        data.push(row);
                    }
                    
                    console.log('CSV parsed successfully:', data.length, 'rows');
                    resolve(data);
                } catch (error) {
                    console.error('CSV parse error:', error);
                    reject(error);
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }
    
    async parseJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    resolve(Array.isArray(data) ? data : [data]);
                } catch (error) {
                    reject(new Error('Invalid JSON file'));
                }
            };
            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsText(file);
        });
    }
}
