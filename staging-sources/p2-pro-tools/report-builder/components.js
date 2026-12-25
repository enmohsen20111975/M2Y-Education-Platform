// Component Manager
class ComponentManager {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.renderQueue = new Set();
        this.isRendering = false;
        this.animations = new Map();
        
        this.init();
    }
    
    init() {
        this.setupComponentPalette();
        this.setupComponentTemplates();
    }
    
    setupComponentPalette() {
        this.renderComponentPalette();
    }
    
    renderComponentPalette() {
        const palette = document.querySelector('.palette-content');
        if (!palette) {
            console.error('Component palette not found');
            return;
        }
        
        console.log('Component palette found, items already in HTML');
        
        // Components are already in HTML, just notify drag-drop to set them up
        if (this.dashboard && this.dashboard.dragDropManager) {
            setTimeout(() => {
                this.dashboard.dragDropManager.setupComponentPaletteDragDrop();
            }, 100);
        }
    }
    
    getComponentCategories() {
        const categories = [
            {
                id: 'charts',
                name: 'Data Visualization',
                icon: '📊',
                components: window.ConfigUtils.getComponentsByCategory('charts')
            },
            {
                id: 'data',
                name: 'Data Tables',
                icon: '📋',
                components: window.ConfigUtils.getComponentsByCategory('data')
            },
            {
                id: 'text',
                name: 'Text & Typography',
                icon: '📝',
                components: window.ConfigUtils.getComponentsByCategory('text')
            },
            {
                id: 'media',
                name: 'Media',
                icon: '🖼️',
                components: window.ConfigUtils.getComponentsByCategory('media')
            },
            {
                id: 'layout',
                name: 'Layout',
                icon: '📐',
                components: window.ConfigUtils.getComponentsByCategory('layout')
            },
            {
                id: 'widgets',
                name: 'Widgets',
                icon: '📱',
                components: window.ConfigUtils.getComponentsByCategory('widgets')
            }
        ];
        
        return categories.filter(cat => cat.components.length > 0);
    }
    
    createComponentSection(category) {
        const section = document.createElement('div');
        section.className = 'component-section';
        
        section.innerHTML = `
            <div class="section-header" data-category="${category.id}">
                <div class="section-icon">${category.icon}</div>
                <div class="section-title">${category.name}</div>
                <div class="section-toggle">
                    <i class="fas fa-chevron-down"></i>
                </div>
            </div>
            <div class="section-content">
                <div class="components-grid">
                    ${category.components.map(comp => this.createComponentItem(comp)).join('')}
                </div>
            </div>
        `;
        
        return section;
    }
    
    createComponentItem(component) {
        const defaultSize = window.ConfigUtils.getDefaultSize(component.type);
        
        return `
            <div class="component-item" 
                 data-type="${component.type}"
                 data-category="${component.category}"
                 data-default-width="${defaultSize.width}"
                 data-default-height="${defaultSize.height}"
                 draggable="true">
                <div class="component-icon">${component.icon || '📦'}</div>
                <div class="component-info">
                    <div class="component-name">${component.name || component.title}</div>
                    <div class="component-description">${component.description || ''}</div>
                </div>
            </div>
        `;
    }
    
    setupComponentTemplates() {
        // Component templates are loaded from config.js
        this.templates = window.AppConfig.componentTemplates || {};
    }
    
    // Render components on canvas
    renderAllComponents() {
        const canvas = document.getElementById('canvas');
        if (!canvas) {
            console.error('❌ Canvas not found!');
            return;
        }
        
        console.log('🎨 Rendering all components, count:', this.dashboard.components.size);
        
        // Clear canvas but keep canvas wrapper structure
        const placeholder = canvas.querySelector('.canvas-placeholder');
        const existingComponents = canvas.querySelectorAll('.component-instance');
        
        console.log('🗑️ Removing existing components:', existingComponents.length);
        
        // Remove existing component instances
        existingComponents.forEach(el => el.remove());
        
        // Show/hide placeholder based on component count
        if (this.dashboard.components.size === 0) {
            console.log('📝 No components, showing placeholder');
            if (!placeholder) {
                canvas.appendChild(this.createPlaceholder());
            }
        } else {
            console.log('✅ Hiding placeholder, rendering', this.dashboard.components.size, 'components');
            if (placeholder) {
                placeholder.remove();
            }
            
            // Render each component
            this.dashboard.components.forEach(component => {
                console.log('🔨 Creating element for:', component.id, component.type, 'at', component.x, component.y);
                const element = this.createComponentElement(component);
                canvas.appendChild(element);
                console.log('✅ Rendered component:', component.id, 'Element:', element);
                console.log('   Position:', element.style.left, element.style.top);
                console.log('   Size:', element.style.width, element.style.height);
                console.log('   Display:', window.getComputedStyle(element).display);
                console.log('   Visibility:', window.getComputedStyle(element).visibility);
            });
            
            console.log('✅ All components rendered. Canvas children:', canvas.children.length);
        }
    }
    
    createPlaceholder() {
        const placeholder = document.createElement('div');
        placeholder.className = 'canvas-placeholder';
        placeholder.innerHTML = `
            <i class="fas fa-mouse-pointer"></i>
            <h3>Start Building Your Dashboard</h3>
            <p>Drag components from the left panel to get started</p>
        `;
        return placeholder;
    }
    
    createComponentElement(component) {
        const element = document.createElement('div');
        element.className = `component-instance ${component.type}`;
        element.dataset.id = component.id;
        element.dataset.type = component.type;
        
        // Set positioning
        element.style.left = component.x + 'px';
        element.style.top = component.y + 'px';
        element.style.width = component.width + 'px';
        element.style.height = component.height + 'px';
        element.style.zIndex = component.zIndex || 1;
        
        // Add classes for state
        if (component.selected) {
            element.classList.add('selected');
        }
        
        // Add content
        element.innerHTML = this.getComponentHTML(component);
        
        // Initialize Chart.js for chart components
        if (component.type.startsWith('chart-')) {
            setTimeout(() => this.initializeChart(element, component), 0);
        }
        
        // Add event listeners
        this.attachComponentEventListeners(element, component);
        
        return element;
    }
    
    getComponentHTML(component) {
        const template = window.ConfigUtils.getComponentTemplate(component.type);
        const title = component.title || template?.title || component.type;
        
        return `
            <div class="component-header">
                <span class="component-title">${title}</span>
                <div class="component-actions">
                    <button class="component-action" data-action="duplicate" title="Duplicate">
                        <i class="fas fa-copy"></i>
                    </button>
                    <button class="component-action" data-action="delete" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
            <div class="component-content">
                ${this.getComponentContentHTML(component)}
            </div>
            ${component.selected ? this.getResizeHandlesHTML() : ''}
        `;
    }
    
    getComponentContentHTML(component) {
        switch (component.type) {
            // Text Components
            case 'text-heading':
                return this.renderTextHeading(component);
            case 'text-paragraph':
                return this.renderTextParagraph(component);
            case 'text-label':
                return this.renderTextLabel(component);
                
            // Chart Components
            case 'chart-bar':
            case 'chart-line':
            case 'chart-pie':
            case 'chart-doughnut':
            case 'chart-area':
            case 'chart-scatter':
            case 'chart-radar':
            case 'chart-polar':
                return this.renderChart(component);
                
            // Data Components
            case 'data-table':
                return this.renderDataTable(component);
            case 'pivot-table':
                return this.renderPivotTable(component);
            case 'slicer':
                return this.renderSlicer(component);
            case 'kpi-card':
                return this.renderKPICard(component);
            case 'gauge':
                return this.renderGauge(component);
            case 'progress-bar':
                return this.renderProgressBar(component);
            case 'stat-card':
                return this.renderStatCard(component);
                
            // Interactive Components
            case 'button':
                return this.renderButton(component);
            case 'filter-panel':
                return this.renderFilterPanel(component);
            case 'date-picker':
                return this.renderDatePicker(component);
            case 'dropdown':
                return this.renderDropdown(component);
                
            // Media Components
            case 'image':
                return this.renderImage(component);
                
            // Layout Components
            case 'container':
                return this.renderContainer(component);
            case 'spacer':
                return this.renderSpacer(component);
            case 'divider':
                return this.renderDivider(component);
            case 'icon':
                return this.renderIcon(component);
                
            // Fallback
            default:
                return this.renderGenericComponent(component);
        }
    }
    
    renderTextHeading(component) {
        const level = component.level || 2;
        const color = component.color || '#333333';
        const fontSize = component.fontSize || 24;
        const fontWeight = component.fontWeight || 'bold';
        const alignment = component.alignment || 'left';
        
        return `<h${level} style="color: ${color}; font-size: ${fontSize}px; font-weight: ${fontWeight}; text-align: ${alignment}; margin: 0; line-height: 1.2;">${component.text || 'Heading'}</h${level}>`;
    }
    
    renderTextParagraph(component) {
        const color = component.color || '#666666';
        const fontSize = component.fontSize || 14;
        const lineHeight = component.lineHeight || 1.5;
        const alignment = component.alignment || 'left';
        
        return `<p style="color: ${color}; font-size: ${fontSize}px; line-height: ${lineHeight}; text-align: ${alignment}; margin: 0;">${component.text || 'This is a paragraph of text content.'}</p>`;
    }
    
    renderTextList(component) {
        const color = component.color || '#666666';
        const fontSize = component.fontSize || 14;
        const type = component.listType || 'ul';
        const items = component.items || ['Item 1', 'Item 2', 'Item 3'];
        
        const listItems = items.map(item => `<li>${item}</li>`).join('');
        return `<${type} style="color: ${color}; font-size: ${fontSize}px; margin: 0; padding-left: 20px;">${listItems}</${type}>`;
    }
    
    renderChart(component) {
        return `
            <div class="chart-container" style="width: 100%; height: 100%; padding: 10px;">
                <canvas class="chart-canvas" width="${component.width - 40}" height="${component.height - 80}"></canvas>
                <div class="chart-loading" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: #666;">
                    <i class="fas fa-chart-line" style="font-size: 2em; opacity: 0.3;"></i>
                    <p style="margin: 10px 0 0 0;">${component.title || 'Chart'}</p>
                </div>
            </div>
        `;
    }
    
    initializeChart(element, component) {
        const canvas = element.querySelector('.chart-canvas');
        const loading = element.querySelector('.chart-loading');
        
        if (!canvas || !window.Chart) {
            console.error('Canvas or Chart.js not available');
            return;
        }
        
        // Destroy existing chart if any
        if (component.chartInstance) {
            component.chartInstance.destroy();
        }
        
        // Prepare chart data
        const chartData = component.data || {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: component.title || 'Data',
                data: [12, 19, 3, 5, 2, 3],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                    'rgba(236, 72, 153, 0.8)'
                ],
                borderColor: 'rgba(59, 130, 246, 1)',
                borderWidth: 2,
                fill: component.type === 'chart-area'
            }]
        };
        
        // Determine chart type
        let chartType = 'bar';
        if (component.type === 'chart-line') chartType = 'line';
        else if (component.type === 'chart-pie') chartType = 'pie';
        else if (component.type === 'chart-doughnut') chartType = 'doughnut';
        else if (component.type === 'chart-area') chartType = 'line';
        else if (component.type === 'chart-scatter') chartType = 'scatter';
        else if (component.type === 'chart-radar') chartType = 'radar';
        else if (component.type === 'chart-polar') chartType = 'polarArea';
        
        // Chart options
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                },
                title: {
                    display: false
                },
                tooltip: {
                    enabled: true,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#3b82f6',
                    borderWidth: 1,
                    padding: 10,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed.y !== null) {
                                label += context.parsed.y.toLocaleString();
                            }
                            return label;
                        }
                    }
                }
            },
            ...(component.options || {})
        };
        
        try {
            // Create new chart
            component.chartInstance = new Chart(canvas, {
                type: chartType,
                data: chartData,
                options: chartOptions
            });
            
            // Hide loading indicator
            if (loading) loading.style.display = 'none';
            
            console.log('Chart initialized:', component.id, chartType);
        } catch (error) {
            console.error('Failed to create chart:', error);
        }
    }
    
    renderDataTable(component) {
        const columns = component.columns || ['Name', 'Value', 'Status'];
        const rows = component.rows || [
            ['Item 1', '100', 'Active'],
            ['Item 2', '200', 'Inactive'],
            ['Item 3', '300', 'Pending']
        ];
        
        const conditionalFormat = component.conditionalFormat || false;
        const formatRule = component.formatRule || 'value';
        
        const headerCells = columns.map(col => `<th>${col}</th>`).join('');
        
        let tableRows = '';
        if (conditionalFormat && formatRule === 'colorscale') {
            // Apply color scale to numeric columns
            const numericColIndex = 1; // Assume second column is numeric
            const values = rows.map(row => parseFloat(row[numericColIndex]) || 0);
            const minVal = Math.min(...values);
            const maxVal = Math.max(...values);
            
            tableRows = rows.map(row => {
                const value = parseFloat(row[numericColIndex]) || 0;
                const ratio = maxVal > minVal ? (value - minVal) / (maxVal - minVal) : 0.5;
                const minColor = component.minColor || '#ef4444';
                const maxColor = component.maxColor || '#22c55e';
                const bgColor = this.interpolateColor(minColor, maxColor, ratio);
                
                return `<tr>${row.map((cell, idx) => {
                    const style = idx === numericColIndex ? `background: ${bgColor}; color: white; font-weight: 600;` : '';
                    return `<td style="${style}">${cell}</td>`;
                }).join('')}</tr>`;
            }).join('');
        } else if (conditionalFormat && formatRule === 'databars') {
            const numericColIndex = 1;
            const values = rows.map(row => parseFloat(row[numericColIndex]) || 0);
            const maxVal = Math.max(...values);
            
            tableRows = rows.map(row => {
                const value = parseFloat(row[numericColIndex]) || 0;
                const percentage = maxVal > 0 ? (value / maxVal) * 100 : 0;
                
                return `<tr>${row.map((cell, idx) => {
                    if (idx === numericColIndex) {
                        return `<td style="position: relative;">
                            <div style="position: absolute; left: 0; top: 0; height: 100%; width: ${percentage}%; background: #3b82f6; opacity: 0.3; z-index: 0;"></div>
                            <span style="position: relative; z-index: 1; padding: 8px;">${cell}</span>
                        </td>`;
                    }
                    return `<td>${cell}</td>`;
                }).join('')}</tr>`;
            }).join('');
        } else {
            tableRows = rows.map(row => 
                `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`
            ).join('');
        }
        
        return `
            <div class="table-container" style="width: 100%; height: 100%; overflow: auto;">
                <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                    <thead>
                        <tr style="background: var(--bg-secondary, #f5f5f5);">
                            ${headerCells}
                        </tr>
                    </thead>
                    <tbody>
                        ${tableRows}
                    </tbody>
                </table>
            </div>
        `;
    }
    
    interpolateColor(color1, color2, ratio) {
        const hex = (x) => {
            const h = x.toString(16);
            return h.length === 1 ? '0' + h : h;
        };
        
        const r1 = parseInt(color1.substring(1, 3), 16);
        const g1 = parseInt(color1.substring(3, 5), 16);
        const b1 = parseInt(color1.substring(5, 7), 16);
        
        const r2 = parseInt(color2.substring(1, 3), 16);
        const g2 = parseInt(color2.substring(3, 5), 16);
        const b2 = parseInt(color2.substring(5, 7), 16);
        
        const r = Math.round(r1 + (r2 - r1) * ratio);
        const g = Math.round(g1 + (g2 - g1) * ratio);
        const b = Math.round(b1 + (b2 - b1) * ratio);
        
        return '#' + hex(r) + hex(g) + hex(b);
    }
    
    renderPivotTable(component) {
        // Get pivot configuration
        const rowFields = component.rowFields || [];
        const columnFields = component.columnFields || [];
        const valueField = component.valueField || '';
        const aggregation = component.aggregation || 'sum';
        const showTotals = component.showTotals !== false;
        const showGrandTotal = component.showGrandTotal !== false;
        
        // Check if data is bound
        const binding = this.dashboard?.dataBindingManager?.getComponentBinding(component.id);
        const hasData = binding && component.pivotData && component.pivotData.length > 0;
        
        // If no configuration, show instruction
        if (!rowFields.length || !columnFields.length || !valueField) {
            return `
                <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; text-align: center;">
                    <i class="fas fa-th" style="font-size: 3em; color: #cbd5e1; margin-bottom: 15px;"></i>
                    <div style="font-size: 14px; color: #64748b; margin-bottom: 8px; font-weight: 500;">Pivot Table</div>
                    <div style="font-size: 12px; color: #94a3b8; max-width: 300px; line-height: 1.6;">
                        Configure pivot table by selecting:<br>
                        • Row fields (dimensions)<br>
                        • Column fields (dimensions)<br>
                        • Value field (metric)<br>
                        • Aggregation method<br><br>
                        Go to <strong>Data</strong> tab to configure.
                    </div>
                </div>
            `;
        }
        
        // If configured but no data bound
        if (!hasData) {
            return `
                <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; text-align: center;">
                    <i class="fas fa-database" style="font-size: 3em; color: #fbbf24; margin-bottom: 15px;"></i>
                    <div style="font-size: 14px; color: #64748b; margin-bottom: 8px; font-weight: 500;">No Data Bound</div>
                    <div style="font-size: 12px; color: #94a3b8; max-width: 300px; line-height: 1.6;">
                        This pivot table is configured but has no data source.<br><br>
                        Go to <strong>Data</strong> tab and bind a data source.
                    </div>
                </div>
            `;
        }
        
        // Build pivot table from real data
        const pivotData = this.buildPivotData(component);
        
        return `
            <div class="pivot-table-container" style="width: 100%; height: 100%; overflow: auto; font-size: 11px;">
                <table style="width: 100%; border-collapse: collapse; border: 1px solid #e2e8f0;">
                    ${pivotData}
                </table>
            </div>
        `;
    }
    
    buildPivotData(component) {
        const rowFields = component.rowFields || [];
        const columnFields = component.columnFields || [];
        const valueField = component.valueField || '';
        const aggregation = component.aggregation || 'sum';
        const showTotals = component.showTotals !== false;
        
        // Use only real bound data
        const data = component.pivotData || [];
        
        if (!data || data.length === 0) {
            return '<tbody><tr><td style="padding: 20px; text-align: center; color: #94a3b8;">No data available</td></tr></tbody>';
        }
        
        // For demo: use first row field and first column field
        const rowField = rowFields[0] || 'region';
        const colField = columnFields[0] || 'quarter';
        const valField = valueField || 'sales';
        
        // Get unique values
        const rowValues = [...new Set(data.map(d => d[rowField]))];
        const colValues = [...new Set(data.map(d => d[colField]))];
        
        // Build header
        let html = '<thead><tr style="background: #f1f5f9; font-weight: 600;">';
        html += `<th style="padding: 8px; border: 1px solid #e2e8f0; position: sticky; left: 0; background: #f1f5f9;">${rowField}</th>`;
        colValues.forEach(col => {
            html += `<th style="padding: 8px; border: 1px solid #e2e8f0; text-align: right;">${col}</th>`;
        });
        if (showTotals) {
            html += '<th style="padding: 8px; border: 1px solid #e2e8f0; text-align: right; background: #e0e7ff;">Total</th>';
        }
        html += '</tr></thead>';
        
        // Build body
        html += '<tbody>';
        rowValues.forEach(row => {
            html += '<tr>';
            html += `<td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: 500; position: sticky; left: 0; background: white;">${row}</td>`;
            
            let rowTotal = 0;
            colValues.forEach(col => {
                const cellData = data.filter(d => d[rowField] === row && d[colField] === col);
                let value = 0;
                
                if (cellData.length > 0) {
                    if (aggregation === 'sum') {
                        value = cellData.reduce((sum, d) => sum + (d[valField] || 0), 0);
                    } else if (aggregation === 'avg') {
                        value = cellData.reduce((sum, d) => sum + (d[valField] || 0), 0) / cellData.length;
                    } else if (aggregation === 'count') {
                        value = cellData.length;
                    } else if (aggregation === 'min') {
                        value = Math.min(...cellData.map(d => d[valField] || 0));
                    } else if (aggregation === 'max') {
                        value = Math.max(...cellData.map(d => d[valField] || 0));
                    }
                }
                
                rowTotal += value;
                html += `<td style="padding: 8px; border: 1px solid #e2e8f0; text-align: right;">${value > 0 ? value.toLocaleString() : '-'}</td>`;
            });
            
            if (showTotals) {
                html += `<td style="padding: 8px; border: 1px solid #e2e8f0; text-align: right; background: #f0f7ff; font-weight: 600;">${rowTotal.toLocaleString()}</td>`;
            }
            html += '</tr>';
        });
        
        // Grand totals
        if (showTotals) {
            html += '<tr style="background: #e0e7ff; font-weight: 600;">';
            html += `<td style="padding: 8px; border: 1px solid #e2e8f0; position: sticky; left: 0; background: #e0e7ff;">Total</td>`;
            
            let grandTotal = 0;
            colValues.forEach(col => {
                const cellData = data.filter(d => d[colField] === col);
                let value = 0;
                
                if (cellData.length > 0) {
                    if (aggregation === 'sum') {
                        value = cellData.reduce((sum, d) => sum + (d[valField] || 0), 0);
                    } else if (aggregation === 'avg') {
                        value = cellData.reduce((sum, d) => sum + (d[valField] || 0), 0) / cellData.length;
                    } else if (aggregation === 'count') {
                        value = cellData.length;
                    }
                }
                
                grandTotal += value;
                html += `<td style="padding: 8px; border: 1px solid #e2e8f0; text-align: right;">${value.toLocaleString()}</td>`;
            });
            
            html += `<td style="padding: 8px; border: 1px solid #e2e8f0; text-align: right; background: #dbeafe;">${grandTotal.toLocaleString()}</td>`;
            html += '</tr>';
        }
        
        html += '</tbody>';
        return html;
    }
    
    renderSlicer(component) {
        const slicerField = component.slicerField || 'Category';
        const slicerType = component.slicerType || 'list';
        const multiSelect = component.multiSelect !== false;
        const showSearch = component.showSearch !== false;
        const selectedValues = component.selectedValues || [];
        
        // Check if data is bound
        const binding = this.dashboard?.dataBindingManager?.getComponentBinding(component.id);
        const items = component.slicerItems || [];
        
        // If no items, show placeholder
        if (!items || items.length === 0) {
            return `
                <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; text-align: center;">
                    <i class="fas fa-filter" style="font-size: 3em; color: #cbd5e1; margin-bottom: 15px;"></i>
                    <div style="font-size: 14px; color: #64748b; margin-bottom: 8px; font-weight: 500;">Slicer</div>
                    <div style="font-size: 12px; color: #94a3b8; max-width: 300px; line-height: 1.6;">
                        No data source bound.<br><br>
                        Go to <strong>Data</strong> tab to:
                        <div style="text-align: left; margin-top: 8px; padding-left: 20px;">
                        • Bind a data source<br>
                        • Select a field to filter<br>
                        • Configure slicer type
                        </div>
                    </div>
                </div>
            `;
        }
        
        const sampleItems = items;
        
        let html = `
            <div style="width: 100%; height: 100%; display: flex; flex-direction: column; background: white; border: 1px solid #e2e8f0;">
                <div style="padding: 12px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; font-weight: 600; font-size: 13px; color: #1e293b;">
                    <i class="fas fa-filter" style="margin-right: 6px; color: #3b82f6;"></i>${slicerField}
                </div>
        `;
        
        if (showSearch) {
            html += `
                <div style="padding: 8px; border-bottom: 1px solid #e2e8f0;">
                    <input type="text" placeholder="Search..." 
                           style="width: 100%; padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 12px;"
                           onkeyup="this.nextElementSibling.querySelectorAll('.slicer-item').forEach(item => {
                               item.style.display = item.textContent.toLowerCase().includes(this.value.toLowerCase()) ? 'flex' : 'none';
                           })">
                </div>
            `;
        }
        
        html += '<div style="flex: 1; overflow-y: auto; padding: 4px;">';
        
        if (slicerType === 'list') {
            sampleItems.forEach((item, index) => {
                const isSelected = selectedValues.includes(item);
                const checkIcon = multiSelect ? (isSelected ? 'fa-check-square' : 'fa-square') : (isSelected ? 'fa-dot-circle' : 'fa-circle');
                
                html += `
                    <div class="slicer-item" style="display: flex; align-items: center; padding: 8px; cursor: pointer; border-radius: 4px; transition: background 0.2s;"
                         onmouseover="this.style.background='#f1f5f9'" 
                         onmouseout="this.style.background='${isSelected ? '#e0f2fe' : 'white'}'"
                         style="background: ${isSelected ? '#e0f2fe' : 'white'};">
                        <i class="fas ${checkIcon}" style="color: ${isSelected ? '#3b82f6' : '#94a3b8'}; margin-right: 8px; font-size: 14px;"></i>
                        <span style="font-size: 12px; color: #334155;">${item}</span>
                    </div>
                `;
            });
        } else if (slicerType === 'dropdown') {
            html += `
                <select ${multiSelect ? 'multiple' : ''} style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 12px;">
                    ${sampleItems.map(item => `<option value="${item}" ${selectedValues.includes(item) ? 'selected' : ''}>${item}</option>`).join('')}
                </select>
            `;
        } else if (slicerType === 'buttons') {
            html += '<div style="display: flex; flex-wrap: wrap; gap: 6px; padding: 8px;">';
            sampleItems.forEach(item => {
                const isSelected = selectedValues.includes(item);
                html += `
                    <button style="padding: 6px 12px; border: 1px solid ${isSelected ? '#3b82f6' : '#cbd5e1'}; 
                                   background: ${isSelected ? '#3b82f6' : 'white'}; color: ${isSelected ? 'white' : '#64748b'}; 
                                   border-radius: 4px; font-size: 11px; cursor: pointer; transition: all 0.2s;"
                            onmouseover="if(!this.dataset.selected) { this.style.background='#f1f5f9'; }"
                            onmouseout="if(!this.dataset.selected) { this.style.background='white'; }"
                            data-selected="${isSelected}">
                        ${item}
                    </button>
                `;
            });
            html += '</div>';
        }
        
        html += '</div>';
        
        // Clear button
        html += `
            <div style="padding: 8px; border-top: 1px solid #e2e8f0; text-align: center;">
                <button style="padding: 6px 12px; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 4px; 
                               font-size: 11px; cursor: pointer; color: #64748b;"
                        onmouseover="this.style.background='#e2e8f0'"
                        onmouseout="this.style.background='#f1f5f9'">
                    <i class="fas fa-times" style="margin-right: 4px;"></i>Clear All
                </button>
            </div>
        `;
        
        html += '</div>';
        return html;
    }
    
    renderKPICard(component) {
        const value = component.value || 0;
        const title = component.title || 'KPI Title';
        const format = component.format || 'number';
        const change = component.change || 0;
        const changeType = change >= 0 ? 'positive' : 'negative';
        const icon = component.icon || '📊';
        
        const formattedValue = this.formatValue(value, format);
        const changeIcon = changeType === 'positive' ? '↗️' : '↘️';
        
        return `
            <div class="kpi-card" style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 15px;">
                <div style="font-size: 2em; margin-bottom: 10px;">${icon}</div>
                <div style="font-size: 2em; font-weight: bold; color: var(--text-primary); margin-bottom: 5px;">
                    ${formattedValue}
                </div>
                <div style="font-size: 0.9em; color: var(--text-muted); margin-bottom: 10px;">
                    ${title}
                </div>
                <div style="display: flex; align-items: center; color: ${changeType === 'positive' ? '#22c55e' : '#ef4444'}; font-size: 0.8em;">
                    <span>${changeIcon}</span>
                    <span style="margin-left: 4px;">${Math.abs(change)}%</span>
                </div>
            </div>
        `;
    }
    
    renderImage(component) {
        const src = component.src || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZGRkIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzk5OSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlPC90ZXh0Pjwvc3ZnPg==';
        const alt = component.alt || 'Image';
        const fit = component.fit || 'contain';
        const position = component.position || 'center';
        const filter = component.filter || 'none';
        
        let filterStyle = '';
        switch(filter) {
            case 'grayscale': filterStyle = 'filter: grayscale(100%);'; break;
            case 'sepia': filterStyle = 'filter: sepia(100%);'; break;
            case 'blur': filterStyle = 'filter: blur(3px);'; break;
            case 'brightness': filterStyle = 'filter: brightness(150%);'; break;
            case 'contrast': filterStyle = 'filter: contrast(150%);'; break;
        }
        
        return `
            <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: var(--bg-secondary, #f5f5f5);">
                <img src="${src}" alt="${alt}" style="max-width: 100%; max-height: 100%; object-fit: ${fit}; object-position: ${position}; ${filterStyle}" />
            </div>
        `;
    }
    
    renderVideo(component) {
        return `
            <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: #000; color: white; position: relative;">
                <div style="text-align: center;">
                    <i class="fas fa-play-circle" style="font-size: 3em; margin-bottom: 10px; opacity: 0.7;"></i>
                    <p>${component.title || 'Video Player'}</p>
                </div>
            </div>
        `;
    }
    
    renderIFrame(component) {
        const src = component.src || 'about:blank';
        const title = component.title || 'Embedded Content';
        
        return `
            <div style="width: 100%; height: 100%; position: relative;">
                <iframe src="${src}" title="${title}" style="width: 100%; height: 100%; border: none;"></iframe>
                <div style="position: absolute; top: 5px; left: 5px; background: rgba(0,0,0,0.7); color: white; padding: 2px 6px; font-size: 10px; border-radius: 3px;">
                    ${title}
                </div>
            </div>
        `;
    }
    
    renderContainer(component) {
        const backgroundColor = component.backgroundColor || 'transparent';
        const border = component.border || '1px solid #ddd';
        const borderRadius = component.borderRadius || '4px';
        const padding = component.padding || 15;
        const layout = component.layout || 'none';
        const gap = component.gap || 10;
        const justifyContent = component.justifyContent || 'flex-start';
        const alignItems = component.alignItems || 'flex-start';
        
        let layoutStyle = '';
        if (layout === 'flex-row') {
            layoutStyle = `display: flex; flex-direction: row; gap: ${gap}px; justify-content: ${justifyContent}; align-items: ${alignItems};`;
        } else if (layout === 'flex-column') {
            layoutStyle = `display: flex; flex-direction: column; gap: ${gap}px; justify-content: ${justifyContent}; align-items: ${alignItems};`;
        } else if (layout === 'grid') {
            layoutStyle = `display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: ${gap}px;`;
        }
        
        return `
            <div style="width: 100%; height: 100%; background: ${backgroundColor}; border: ${border}; border-radius: ${borderRadius}; padding: ${padding}px; ${layoutStyle}">
                <div style="color: #999; font-size: 12px; text-align: center;">Container</div>
            </div>
        `;
    }
    
    renderSpacer(component) {
        const spacerType = component.spacerType || 'empty';
        const showLabel = component.showLabel || false;
        const spacerLabel = component.spacerLabel || 'Spacer';
        
        const borderStyle = spacerType === 'visible' ? 'border: 1px dashed #ccc;' : '';
        const labelHTML = showLabel ? `<span style="color: #ccc; font-size: 12px;">${spacerLabel}</span>` : '';
        
        return `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; ${borderStyle}">${labelHTML}</div>`;
    }
    
    renderDivider(component) {
        const dividerStyle = component.dividerStyle || 'solid';
        const thickness = component.thickness || 1;
        const dividerColor = component.dividerColor || '#ddd';
        const dividerWidth = component.dividerWidth || 80;
        const orientation = component.orientation || 'horizontal';
        const dividerText = component.dividerText || '';
        
        if (orientation === 'vertical') {
            return `
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                    <div style="border-left: ${thickness}px ${dividerStyle} ${dividerColor}; height: ${dividerWidth}%;"></div>
                </div>
            `;
        }
        
        if (dividerText) {
            return `
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; gap: 10px;">
                    <div style="border-top: ${thickness}px ${dividerStyle} ${dividerColor}; flex: 1;"></div>
                    <span style="color: #666; font-size: 12px; white-space: nowrap;">${dividerText}</span>
                    <div style="border-top: ${thickness}px ${dividerStyle} ${dividerColor}; flex: 1;"></div>
                </div>
            `;
        }
        
        return `
            <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                <div style="border-top: ${thickness}px ${dividerStyle} ${dividerColor}; width: ${dividerWidth}%;"></div>
            </div>
        `;
    }
    
    renderCalendar(component) {
        return `
            <div style="width: 100%; height: 100%; padding: 10px;">
                <div style="text-align: center; font-weight: bold; margin-bottom: 10px;">December 2024</div>
                <div style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 2px; font-size: 10px;">
                    ${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(day => 
                        `<div style="text-align: center; font-weight: bold; padding: 2px;">${day}</div>`
                    ).join('')}
                    ${Array.from({length: 31}, (_, i) => 
                        `<div style="text-align: center; padding: 2px; ${i === 2 ? 'background: #007bff; color: white; border-radius: 50%;' : ''}">${i + 1}</div>`
                    ).join('')}
                </div>
            </div>
        `;
    }
    
    renderClock(component) {
        return `
            <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <div style="font-size: 2em; font-weight: bold; margin-bottom: 5px;">${new Date().toLocaleTimeString()}</div>
                <div style="font-size: 0.9em; color: #666;">${new Date().toLocaleDateString()}</div>
            </div>
        `;
    }
    
    renderWeather(component) {
        const location = component.location || 'New York';
        const temperature = component.temperature || '72°F';
        const condition = component.condition || 'Sunny';
        const icon = component.icon || '☀️';
        
        return `
            <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;">
                <div style="font-size: 3em; margin-bottom: 10px;">${icon}</div>
                <div style="font-size: 1.5em; font-weight: bold; margin-bottom: 5px;">${temperature}</div>
                <div style="font-size: 0.9em; margin-bottom: 5px;">${condition}</div>
                <div style="font-size: 0.8em; color: #666;">${location}</div>
            </div>
        `;
    }
    
    renderCounter(component) {
        const start = component.start || 0;
        const end = component.end || 1000;
        const duration = component.duration || 2000;
        
        return `
            <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center;">
                <div style="font-size: 2em; font-weight: bold; color: #007bff;" data-counter="${component.id}">0</div>
                <div style="font-size: 0.9em; color: #666; text-align: center;">${component.title || 'Counter'}</div>
            </div>
        `;
    }
    
    renderGenericComponent(component) {
        return `
            <div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #f8f9fa; color: #6c757d;">
                <i class="fas fa-cube" style="font-size: 2em; margin-bottom: 10px; opacity: 0.5;"></i>
                <div style="font-size: 0.9em; font-weight: bold; margin-bottom: 5px;">${component.type}</div>
                <div style="font-size: 0.8em; text-align: center;">${component.title || 'Component'}</div>
            </div>
        `;
    }
    
    getResizeHandlesHTML() {
        const handles = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
        return handles.map(handle => 
            `<div class="resize-handle ${handle}" data-handle="${handle}"></div>`
        ).join('');
    }
    
    attachComponentEventListeners(element, component) {
        // Component actions
        element.querySelectorAll('.component-action').forEach(action => {
            action.addEventListener('click', (e) => {
                e.stopPropagation();
                const actionType = action.dataset.action;
                this.handleComponentAction(actionType, component.id);
            });
        });
        
        // Component selection
        element.addEventListener('click', (e) => {
            e.stopPropagation();
            const addToSelection = e.ctrlKey || e.metaKey;
            this.dashboard.selectComponent(component.id, addToSelection);
        });
        
        // Double click to edit
        element.addEventListener('dblclick', (e) => {
            e.stopPropagation();
            this.editComponent(component.id);
        });
    }
    
    handleComponentAction(action, componentId) {
        switch (action) {
            case 'duplicate':
                this.duplicateComponent(componentId);
                break;
            case 'delete':
                this.dashboard.removeComponent(componentId);
                break;
        }
    }
    
    duplicateComponent(componentId) {
        const original = this.dashboard.components.get(componentId);
        if (!original) return;
        
        const duplicate = {
            ...original,
            id: this.dashboard.generateId(),
            x: original.x + 20,
            y: original.y + 20,
            selected: false
        };
        
        this.dashboard.components.set(duplicate.id, duplicate);
        this.dashboard.selectedComponents = [duplicate.id];
        this.dashboard.renderComponents();
        this.dashboard.markAsDirty();
        
        // Add to history
        this.dashboard.history.addAction({
            type: 'add',
            component: { ...duplicate }
        });
    }
    
    editComponent(componentId) {
        // Simple implementation - could be enhanced with a proper editor
        const component = this.dashboard.components.get(componentId);
        if (!component) return;
        
        const newTitle = prompt('Enter component title:', component.title || '');
        if (newTitle !== null) {
            component.title = newTitle;
            this.dashboard.renderComponents();
            this.dashboard.markAsDirty();
        }
    }
    
    formatValue(value, format) {
        switch (format) {
            case 'currency':
                return window.GeneralUtils.formatCurrency(value);
            case 'percentage':
                return `${value}%`;
            case 'compact':
                return window.GeneralUtils.formatNumber(value, {
                    notation: 'compact',
                    compactDisplay: 'short'
                });
            default:
                return window.GeneralUtils.formatNumber(value);
        }
    }
    
    // Component property updates
    updateComponentProperty(componentId, property, value) {
        const component = this.dashboard.components.get(componentId);
        if (!component) return;
        
        const oldValue = component[property];
        component[property] = value;
        
        // Re-render just this component
        this.updateComponentElement(component);
        
        // Add to history
        this.dashboard.history.addAction({
            type: 'update',
            componentId: componentId,
            oldProps: { [property]: oldValue },
            newProps: { [property]: value }
        });
        
        this.dashboard.markAsDirty();
    }
    
    updateComponentElement(component) {
        const canvas = document.getElementById('canvas');
        const element = canvas?.querySelector(`[data-id="${component.id}"]`);
        
        if (element) {
            // Update positioning
            element.style.left = component.x + 'px';
            element.style.top = component.y + 'px';
            element.style.width = component.width + 'px';
            element.style.height = component.height + 'px';
            element.style.zIndex = component.zIndex || 1;
            
            // Update content
            element.innerHTML = this.getComponentHTML(component);
            
            // Re-attach event listeners
            this.attachComponentEventListeners(element, component);
        }
    }
    
    // Batch operations
    updateMultipleComponents(updates) {
        updates.forEach(update => {
            this.updateComponentProperty(update.componentId, update.property, update.value);
        });
    }
    
    // Animation helpers
    animateComponent(componentId, animation) {
        const element = document.querySelector(`[data-id="${componentId}"]`);
        if (!element) return;
        
        // Store original styles
        const originalTransform = element.style.transform;
        const originalOpacity = element.style.opacity;
        
        // Apply animation
        element.style.transition = `all ${animation.duration || 300}ms ease`;
        element.style.transform = animation.transform || 'scale(1.05)';
        element.style.opacity = animation.opacity || '0.8';
        
        // Restore after animation
        setTimeout(() => {
            element.style.transform = originalTransform;
            element.style.opacity = originalOpacity;
        }, animation.duration || 300);
    }
    
    // Component validation
    validateComponent(component) {
        const errors = [];
        
        // Check required properties
        if (!component.id) errors.push('Component ID is required');
        if (!component.type) errors.push('Component type is required');
        if (component.width <= 0) errors.push('Component width must be positive');
        if (component.height <= 0) errors.push('Component height must be positive');
        
        // Type-specific validation
        switch (component.type) {
            case 'text-heading':
                if (!component.text || component.text.trim() === '') {
                    errors.push('Heading text is required');
                }
                break;
            case 'image':
                if (!component.src) {
                    errors.push('Image source is required');
                }
                break;
        }
        
        return {
            valid: errors.length === 0,
            errors: errors
        };
    }
    
    // Export helpers
    getComponentExportData(component) {
        return {
            id: component.id,
            type: component.type,
            title: component.title,
            x: component.x,
            y: component.y,
            width: component.width,
            height: component.height,
            properties: component
        };
    }
    
    // Import helpers
    importComponent(componentData) {
        // Validate component data
        const validation = this.validateComponent(componentData);
        if (!validation.valid) {
            throw new Error(`Invalid component data: ${validation.errors.join(', ')}`);
        }
        
        // Create component
        const component = {
            ...componentData,
            id: componentData.id || this.dashboard.generateId(),
            selected: false
        };
        
        this.dashboard.components.set(component.id, component);
        return component;
    }
    
    // New component renderers
    renderTextLabel(component) {
        const color = component.color || '#666666';
        const fontSize = component.fontSize || 12;
        const fontWeight = component.fontWeight || 'normal';
        return `<div style="color: ${color}; font-size: ${fontSize}px; font-weight: ${fontWeight};">${component.text || 'Label'}</div>`;
    }
    
    renderGauge(component) {
        const value = component.value || 50;
        const max = component.max || 100;
        const percentage = (value / max) * 100;
        const color = percentage > 80 ? '#10b981' : percentage > 50 ? '#f59e0b' : '#ef4444';
        return `
            <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 20px;">
                <div style="position: relative; width: 120px; height: 60px; overflow: hidden;">
                    <div style="width: 120px; height: 120px; border: 10px solid #e5e7eb; border-radius: 50%; clip-path: polygon(0 50%, 100% 50%, 100% 100%, 0 100%);"></div>
                    <div style="position: absolute; top: 0; left: 0; width: 120px; height: 120px; border: 10px solid ${color}; border-radius: 50%; clip-path: polygon(0 50%, 100% 50%, 100% 100%, 0 100%); transform: rotate(${percentage * 1.8}deg); transform-origin: center;"></div>
                </div>
                <div style="font-size: 24px; font-weight: bold; margin-top: 10px;">${value}</div>
                <div style="font-size: 12px; color: #666;">${component.title || 'Gauge'}</div>
            </div>
        `;
    }
    
    renderProgressBar(component) {
        const value = component.value || 50;
        const max = component.max || 100;
        const percentage = (value / max) * 100;
        const color = component.color || '#3b82f6';
        return `
            <div style="padding: 20px;">
                <div style="font-size: 12px; color: #666; margin-bottom: 8px;">${component.title || 'Progress'}</div>
                <div style="width: 100%; height: 20px; background: #e5e7eb; border-radius: 10px; overflow: hidden;">
                    <div style="width: ${percentage}%; height: 100%; background: ${color}; transition: width 0.3s;"></div>
                </div>
                <div style="font-size: 12px; color: #666; margin-top: 8px; text-align: right;">${value} / ${max}</div>
            </div>
        `;
    }
    
    renderStatCard(component) {
        const value = component.value || 0;
        const label = component.title || 'Statistic';
        const icon = component.icon || '📊';
        const trend = component.trend || 0;
        const trendIcon = trend > 0 ? '↑' : trend < 0 ? '↓' : '→';
        const trendColor = trend > 0 ? '#10b981' : trend < 0 ? '#ef4444' : '#6b7280';
        return `
            <div style="padding: 20px; height: 100%; display: flex; flex-direction: column; justify-content: center;">
                <div style="font-size: 14px; color: #666; margin-bottom: 8px;">${icon} ${label}</div>
                <div style="font-size: 32px; font-weight: bold; margin-bottom: 8px;">${value.toLocaleString()}</div>
                <div style="font-size: 12px; color: ${trendColor};">
                    <span style="font-size: 16px;">${trendIcon}</span> ${Math.abs(trend)}%
                </div>
            </div>
        `;
    }
    
    renderButton(component) {
        const label = component.label || 'Button';
        const color = component.color || '#3b82f6';
        return `
            <div style="display: flex; align-items: center; justify-content: center; height: 100%;">
                <button style="padding: 12px 24px; background: ${color}; color: white; border: none; border-radius: 6px; font-size: 14px; cursor: pointer;">
                    ${label}
                </button>
            </div>
        `;
    }
    
    renderFilterPanel(component) {
        return `
            <div style="padding: 15px; background: #f9fafb; border-radius: 6px; height: 100%;">
                <div style="font-size: 14px; font-weight: bold; margin-bottom: 10px;">
                    <i class="fas fa-filter"></i> Filters
                </div>
                <div style="margin-bottom: 10px;">
                    <label style="font-size: 12px; color: #666;">Category</label>
                    <select style="width: 100%; padding: 6px; border: 1px solid #ddd; border-radius: 4px; margin-top: 4px;">
                        <option>All</option>
                        <option>Option 1</option>
                        <option>Option 2</option>
                    </select>
                </div>
                <div style="margin-bottom: 10px;">
                    <label style="font-size: 12px; color: #666;">Date Range</label>
                    <input type="text" placeholder="Select dates" style="width: 100%; padding: 6px; border: 1px solid #ddd; border-radius: 4px; margin-top: 4px;">
                </div>
                <button style="width: 100%; padding: 8px; background: #3b82f6; color: white; border: none; border-radius: 4px; font-size: 12px; cursor: pointer;">
                    Apply Filters
                </button>
            </div>
        `;
    }
    
    renderDatePicker(component) {
        const date = component.value || new Date().toISOString().split('T')[0];
        return `
            <div style="padding: 15px; display: flex; align-items: center; height: 100%;">
                <i class="fas fa-calendar" style="color: #3b82f6; margin-right: 10px;"></i>
                <input type="date" value="${date}" style="flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px;">
            </div>
        `;
    }
    
    renderDropdown(component) {
        const options = component.options || ['Option 1', 'Option 2', 'Option 3'];
        const selected = component.value || options[0];
        return `
            <div style="padding: 15px; display: flex; align-items: center; height: 100%;">
                <select style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-size: 14px;">
                    ${options.map(opt => `<option ${opt === selected ? 'selected' : ''}>${opt}</option>`).join('')}
                </select>
            </div>
        `;
    }
    
    renderIcon(component) {
        const icon = component.icon || 'fa-star';
        const color = component.color || '#3b82f6';
        const size = component.size || 48;
        const showBackground = component.showBackground || false;
        const bgColor = component.bgColor || '#e5e7eb';
        
        const backgroundStyle = showBackground ? 
            `background: ${bgColor}; border-radius: 50%; width: ${size * 2}px; height: ${size * 2}px; display: flex; align-items: center; justify-content: center;` : '';
        
        return `
            <div style="display: flex; align-items: center; justify-content: center; height: 100%;">
                <div style="${backgroundStyle}">
                    <i class="fas ${icon}" style="color: ${color}; font-size: ${size}px;"></i>
                </div>
            </div>
        `;
    }
}