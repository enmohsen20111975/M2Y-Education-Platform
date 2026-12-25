// Export Manager
class ExportManager {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.exportFormats = ['html', 'pdf', 'png', 'json'];
        this.isExporting = false;
        
        this.init();
    }
    
    init() {
        this.setupExportHandlers();
    }
    
    setupExportHandlers() {
        // Export button
        const exportBtn = document.getElementById('export-btn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.showExportModal());
        }
        
        // Export confirm button
        const confirmBtn = document.getElementById('export-confirm');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => this.handleExportConfirm());
        }
        
        // Modal close
        const modal = document.getElementById('modal-overlay');
        const closeBtn = modal?.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideExportModal());
        }
    }
    
    showExportModal() {
        const modal = document.getElementById('modal-overlay');
        const exportModal = document.getElementById('export-modal');
        
        if (modal && exportModal) {
            modal.classList.add('show');
            exportModal.style.display = 'block';
        }
    }
    
    hideExportModal() {
        const modal = document.getElementById('modal-overlay');
        const exportModal = document.getElementById('export-modal');
        
        if (modal && exportModal) {
            modal.classList.remove('show');
            exportModal.style.display = 'none';
        }
    }
    
    handleExportConfirm() {
        const selectedFormat = document.querySelector('input[name="export-format"]:checked')?.value;
        if (selectedFormat) {
            this.exportDashboard(selectedFormat);
            this.hideExportModal();
        }
    }
    
    async exportDashboard(format) {
        if (this.isExporting) return;
        
        this.isExporting = true;
        this.showProgress('Exporting dashboard...');
        
        try {
            this.dashboard.eventBus.emit(EventTypes.EXPORT_STARTED, { format });
            
            switch (format) {
                case 'html':
                    await this.exportAsHTML();
                    break;
                case 'pdf':
                    await this.exportAsPDF();
                    break;
                case 'png':
                    await this.exportAsPNG();
                    break;
                case 'json':
                    await this.exportAsJSON();
                    break;
                default:
                    throw new Error(`Unsupported export format: ${format}`);
            }
            
            this.dashboard.eventBus.emit(EventTypes.EXPORT_COMPLETED, { format });
            this.showSuccess(`Dashboard exported as ${format.toUpperCase()}`);
            
        } catch (error) {
            console.error('Export failed:', error);
            this.dashboard.eventBus.emit(EventTypes.EXPORT_FAILED, { format, error: error.message });
            this.showError(`Export failed: ${error.message}`);
        } finally {
            this.isExporting = false;
            this.hideProgress();
        }
    }
    
    async exportAsHTML() {
        const html = this.generateStandaloneHTML();
        const filename = `dashboard-${Date.now()}.html`;
        
        window.GeneralUtils.downloadFile(html, filename, 'text/html');
    }
    
    async exportAsPDF() {
        // This would typically use a library like jsPDF or html2pdf
        // For now, we'll create a basic PDF structure and rely on browser's print functionality
        
        const html = this.generatePrintableHTML();
        const printWindow = window.open('', '_blank');
        
        if (printWindow) {
            printWindow.document.write(html);
            printWindow.document.close();
            
            // Wait for content to load, then trigger print
            setTimeout(() => {
                printWindow.print();
                printWindow.close();
            }, 500);
        } else {
            throw new Error('Popup blocked. Please allow popups for PDF export.');
        }
    }
    
    async exportAsPNG() {
        // Create a canvas and render the dashboard to it
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calculate canvas size based on components
        const components = Array.from(this.dashboard.components.values());
        if (components.length === 0) {
            throw new Error('No components to export');
        }
        
        // Find bounds
        const bounds = window.CanvasUtils.getComponentsBounds(components);
        const padding = 20;
        
        canvas.width = bounds.width + padding * 2;
        canvas.height = bounds.height + padding * 2;
        
        // Set background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Render each component
        for (const component of components) {
            await this.renderComponentToCanvas(ctx, component, bounds, padding);
        }
        
        // Convert to blob and download
        canvas.toBlob((blob) => {
            if (blob) {
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `dashboard-${Date.now()}.png`;
                link.click();
                URL.revokeObjectURL(url);
            }
        }, 'image/png');
    }
    
    async exportAsJSON() {
        const projectData = this.dashboard.getProjectData();
        const json = JSON.stringify(projectData, null, 2);
        const filename = `dashboard-${Date.now()}.json`;
        
        window.GeneralUtils.downloadFile(json, filename, 'application/json');
    }
    
    generateStandaloneHTML() {
        const projectData = this.dashboard.getProjectData();
        const components = projectData.components || [];
        
        // Get current canvas size
        const canvas = document.getElementById('canvas');
        const canvasWidth = canvas ? canvas.offsetWidth : 2000;
        const canvasHeight = canvas ? canvas.offsetHeight : 2000;
        
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${projectData.name || 'Dashboard'} - Export</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Inter', 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #f0f7ff;
            padding: 20px;
            overflow: auto;
        }
        .dashboard-container {
            background: white;
            width: ${canvasWidth}px;
            height: ${canvasHeight}px;
            margin: 0 auto;
            position: relative;
            box-shadow: 0 4px 20px rgba(0,0,0,0.1);
            border-radius: 8px;
        }
        .component-instance {
            position: absolute;
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            overflow: hidden;
            background: white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.08);
        }
        .component-header {
            background: #f9fafb;
            padding: 10px 12px;
            border-bottom: 1px solid #e5e7eb;
            font-weight: 600;
            font-size: 13px;
            color: #1f2937;
        }
        .component-content {
            padding: 15px;
            height: calc(100% - 41px);
            overflow: auto;
        }
        canvas { max-width: 100%; max-height: 100%; }
        .kpi-card {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 100%;
            text-align: center;
        }
        .kpi-value {
            font-size: 2.5em;
            font-weight: 700;
            color: #1f2937;
            margin-bottom: 8px;
        }
        .kpi-label {
            color: #6b7280;
            font-size: 0.95em;
            font-weight: 500;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            font-size: 13px;
        }
        th, td {
            padding: 10px;
            text-align: left;
            border-bottom: 1px solid #e5e7eb;
        }
        th {
            background: #f9fafb;
            font-weight: 600;
            color: #374151;
        }
        tr:hover {
            background: #f9fafb;
        }
        .text-heading { line-height: 1.2; }
        .text-paragraph { line-height: 1.6; }
        .image-container {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .image-container img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
        }
        .divider-line {
            width: 100%;
            height: 2px;
            background: #e5e7eb;
        }
        .gauge-container, .progress-container {
            width: 100%;
            height: 100%;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }
        .progress-bar {
            width: 80%;
            height: 20px;
            background: #e5e7eb;
            border-radius: 10px;
            overflow: hidden;
        }
        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #3b82f6, #2563eb);
            transition: width 0.3s ease;
        }
    </style>
</head>
<body>
    <div class="dashboard-container">
        ${components.map(component => this.generateFullComponentHTML(component)).join('\n')}
    </div>
    
    <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js"></script>
    <script>
        // Initialize all charts
        document.addEventListener('DOMContentLoaded', function() {
            ${this.generateChartScripts(components)}
        });
    </script>
</body>
</html>`;
        
        return html;
    }
    
    generateFullComponentHTML(component) {
        const title = component.title || this.getDefaultTitle(component.type);
        const content = this.getFullComponentContent(component);
        
        return `<div class="component-instance ${component.type}" 
             style="left: ${component.x}px; top: ${component.y}px; width: ${component.width}px; height: ${component.height}px;">
            <div class="component-header">${title}</div>
            <div class="component-content">${content}</div>
        </div>`;
    }
    
    getFullComponentContent(component) {
        const id = `chart-${component.id}`;
        
        switch (component.type) {
            case 'chart-bar':
            case 'chart-line':
            case 'chart-pie':
            case 'chart-doughnut':
            case 'chart-area':
            case 'chart-scatter':
            case 'chart-radar':
            case 'chart-polar':
                return `<canvas id="${id}" style="width: 100%; height: 100%;"></canvas>`;
            
            case 'text-heading':
                const level = component.level || 2;
                return `<h${level} class="text-heading" style="color: ${component.color || '#333'}; font-size: ${component.fontSize || 24}px; font-weight: ${component.fontWeight || 'bold'}; text-align: ${component.alignment || 'left'};">${component.text || 'Heading'}</h${level}>`;
            
            case 'text-paragraph':
                return `<p class="text-paragraph" style="color: ${component.color || '#666'}; font-size: ${component.fontSize || 14}px; line-height: ${component.lineHeight || 1.6}; text-align: ${component.alignment || 'left'};">${component.text || 'This is a paragraph of text content.'}</p>`;
            
            case 'text-label':
                return `<span style="color: ${component.color || '#666'}; font-size: ${component.fontSize || 12}px; font-weight: ${component.fontWeight || 'normal'};">${component.text || 'Label'}</span>`;
            
            case 'kpi-card':
                return this.generateKPIHTML(component);
            
            case 'data-table':
                return this.generateTableHTML(component);
            
            case 'gauge':
                return `<div class="gauge-container"><div style="font-size: 3em; font-weight: bold; color: #3b82f6;">${component.value || 75}%</div><div style="margin-top: 10px; color: #6b7280;">${component.title || 'Gauge'}</div></div>`;
            
            case 'progress-bar':
                return `<div class="progress-container"><div class="progress-bar"><div class="progress-fill" style="width: ${component.value || 60}%;"></div></div><div style="margin-top: 10px; color: #6b7280; text-align: center;">${component.value || 60}%</div></div>`;
            
            case 'stat-card':
                return `<div class="kpi-card"><div class="kpi-value">${component.value || '1,234'}</div><div class="kpi-label">${component.label || 'Statistic'}</div></div>`;
            
            case 'image':
                return `<div class="image-container"><img src="${component.src || 'https://via.placeholder.com/300'}" alt="${component.alt || 'Image'}" style="object-fit: ${component.fit || 'contain'};"></div>`;
            
            case 'icon':
                return `<div style="text-align: center; font-size: ${component.size || 48}px; color: ${component.color || '#3b82f6'};"><i class="${component.icon || 'fas fa-star'}"></i></div>`;
            
            case 'divider':
                return `<div class="divider-line" style="background: ${component.color || '#e5e7eb'}; height: ${component.thickness || 2}px;"></div>`;
            
            case 'container':
                return `<div style="width: 100%; height: 100%; padding: ${component.padding || 10}px; background: ${component.background || 'transparent'}; border: ${component.border || 'none'}; border-radius: ${component.borderRadius || 0}px;"></div>`;
            
            case 'spacer':
                const showLabel = component.showLabel !== false;
                return showLabel ? `<div style="text-align: center; color: #cbd5e1; font-size: 11px;">${component.label || 'Spacer'}</div>` : '';
            
            case 'button':
                return `<button style="padding: 10px 20px; background: ${component.backgroundColor || '#3b82f6'}; color: ${component.color || 'white'}; border: none; border-radius: ${component.borderRadius || 6}px; font-size: ${component.fontSize || 14}px; cursor: pointer;">${component.text || 'Button'}</button>`;
            
            default:
                return `<div style="display: flex; align-items: center; justify-content: center; color: #9ca3af; font-size: 13px;">${component.type}</div>`;
        }
    }
    
    generateChartScripts(components) {
        const chartComponents = components.filter(c => c.type && c.type.startsWith('chart-'));
        
        return chartComponents.map(component => {
            const chartId = `chart-${component.id}`;
            const chartType = component.type.replace('chart-', '');
            const data = component.chartData || this.getDefaultChartData(chartType);
            
            return `
            try {
                const ctx${component.id} = document.getElementById('${chartId}');
                if (ctx${component.id}) {
                    new Chart(ctx${component.id}, {
                        type: '${chartType}',
                        data: ${JSON.stringify(data)},
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: {
                                    display: true,
                                    position: 'top'
                                },
                                title: {
                                    display: false
                                }
                            }
                        }
                    });
                }
            } catch(e) { console.error('Chart init error:', e); }`;
        }).join('\n');
    }
    
    getDefaultChartData(type) {
        const defaultData = {
            bar: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Sales',
                    data: [12, 19, 3, 5, 2, 3],
                    backgroundColor: 'rgba(59, 130, 246, 0.5)',
                    borderColor: 'rgb(59, 130, 246)',
                    borderWidth: 2
                }]
            },
            line: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Revenue',
                    data: [65, 59, 80, 81, 56, 55],
                    fill: false,
                    borderColor: 'rgb(59, 130, 246)',
                    tension: 0.1
                }]
            },
            pie: {
                labels: ['Red', 'Blue', 'Yellow'],
                datasets: [{
                    label: 'Distribution',
                    data: [300, 50, 100],
                    backgroundColor: [
                        'rgb(239, 68, 68)',
                        'rgb(59, 130, 246)',
                        'rgb(251, 191, 36)'
                    ]
                }]
            },
            doughnut: {
                labels: ['Red', 'Blue', 'Yellow'],
                datasets: [{
                    label: 'Distribution',
                    data: [300, 50, 100],
                    backgroundColor: [
                        'rgb(239, 68, 68)',
                        'rgb(59, 130, 246)',
                        'rgb(251, 191, 36)'
                    ]
                }]
            },
            area: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Data',
                    data: [65, 59, 80, 81, 56, 55],
                    fill: true,
                    backgroundColor: 'rgba(59, 130, 246, 0.3)',
                    borderColor: 'rgb(59, 130, 246)',
                    tension: 0.4
                }]
            },
            radar: {
                labels: ['Speed', 'Reliability', 'Comfort', 'Safety', 'Efficiency'],
                datasets: [{
                    label: 'Product A',
                    data: [65, 59, 90, 81, 56],
                    fill: true,
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: 'rgb(59, 130, 246)'
                }]
            },
            polar: {
                labels: ['Red', 'Green', 'Yellow', 'Grey', 'Blue'],
                datasets: [{
                    label: 'My Dataset',
                    data: [11, 16, 7, 3, 14],
                    backgroundColor: [
                        'rgb(239, 68, 68)',
                        'rgb(34, 197, 94)',
                        'rgb(251, 191, 36)',
                        'rgb(156, 163, 175)',
                        'rgb(59, 130, 246)'
                    ]
                }]
            },
            scatter: {
                datasets: [{
                    label: 'Scatter Dataset',
                    data: [{x: -10, y: 0}, {x: 0, y: 10}, {x: 10, y: 5}, {x: 0.5, y: 5.5}],
                    backgroundColor: 'rgb(59, 130, 246)'
                }]
            }
        };
        
        return defaultData[type] || defaultData.bar;
    }
    
    generatePrintableHTML() {
        const projectData = this.dashboard.getProjectData();
        const components = projectData.components;
        
        const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Dashboard Print</title>
    <style>
        @media print {
            body { margin: 0; }
            .dashboard-container { 
                margin: 0; 
                box-shadow: none; 
                border-radius: 0;
                page-break-inside: avoid;
            }
        }
        ${this.generateStandaloneHTML().match(/<style>[\s\S]*?<\/style>/)[0]}
    </style>
</head>
<body>
    <div class="dashboard-container">
        ${components.map(component => this.generateComponentHTML(component, true)).join('\n')}
    </div>
</body>
</html>`;
        
        return html;
    }
    
    generateComponentHTML(component, forPrint = false) {
        const title = component.title || this.getDefaultTitle(component.type);
        const content = this.getComponentExportContent(component);
        
        return `
        <div class="component-instance ${component.type}" 
             style="left: ${component.x}px; top: ${component.y}px; width: ${component.width}px; height: ${component.height}px;">
            <div class="component-header">${title}</div>
            <div class="component-content">${content}</div>
        </div>`;
    }
    
    getComponentExportContent(component) {
        switch (component.type) {
            case 'text-heading':
                const level = component.level || 2;
                return `<h${level} class="text-heading" style="color: ${component.color || '#333'}; font-size: ${component.fontSize || 24}px; font-weight: ${component.fontWeight || 'bold'}; text-align: ${component.alignment || 'left'};">${component.text || 'Heading'}</h${level}>`;
            
            case 'text-paragraph':
                return `<p class="text-paragraph" style="color: ${component.color || '#666'}; font-size: ${component.fontSize || 14}px; line-height: ${component.lineHeight || 1.5}; text-align: ${component.alignment || 'left'};">${component.text || 'This is a paragraph of text content.'}</p>`;
            
            case 'chart-bar':
            case 'chart-line':
            case 'chart-pie':
            case 'chart-area':
                return `<div class="chart-container"><div style="text-align: center;"><i class="fas fa-chart-line" style="font-size: 2em; opacity: 0.3;"></i><p style="margin: 10px 0 0 0;">${component.title || 'Chart'}</p></div></div>`;
            
            case 'data-table':
                return this.generateTableHTML(component);
            
            case 'kpi-card':
                return this.generateKPIHTML(component);
            
            case 'image':
                return `<div class="image-container"><img src="${component.src || ''}" alt="${component.alt || 'Image'}" /></div>`;
            
            case 'container':
                return `<div class="container">Container</div>`;
            
            case 'spacer':
                return `<div class="spacer">Spacer</div>`;
            
            case 'divider':
                return `<div class="divider"></div>`;
            
            default:
                return `<div style="display: flex; align-items: center; justify-content: center; color: #999; font-size: 12px;">${component.type}</div>`;
        }
    }
    
    generateTableHTML(component) {
        const columns = component.columns || ['Name', 'Value', 'Status'];
        const rows = component.rows || [
            ['Item 1', '100', 'Active'],
            ['Item 2', '200', 'Inactive'],
            ['Item 3', '300', 'Pending']
        ];
        
        const headerCells = columns.map(col => `<th>${col}</th>`).join('');
        const tableRows = rows.map(row => 
            `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`
        ).join('');
        
        return `
            <table>
                <thead>
                    <tr>${headerCells}</tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>`;
    }
    
    generateKPIHTML(component) {
        const value = component.value || 0;
        const title = component.title || 'KPI';
        const format = component.format || 'number';
        const change = component.change || 0;
        const changeType = change >= 0 ? 'positive' : 'negative';
        
        const formattedValue = this.formatValue(value, format);
        const changeIcon = changeType === 'positive' ? '↗️' : '↘️';
        
        return `
            <div class="kpi-card">
                <div class="kpi-value">${formattedValue}</div>
                <div class="kpi-label">${title}</div>
                <div class="kpi-change ${changeType}">
                    <span>${changeIcon}</span>
                    <span style="margin-left: 4px;">${Math.abs(change)}%</span>
                </div>
            </div>`;
    }
    
    async renderComponentToCanvas(ctx, component, bounds, padding) {
        const x = component.x - bounds.x + padding;
        const y = component.y - bounds.y + padding;
        const width = component.width;
        const height = component.height;
        
        // Draw component background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x, y, width, height);
        
        // Draw component border
        ctx.strokeStyle = '#dddddd';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, width, height);
        
        // Draw title
        ctx.fillStyle = '#333333';
        ctx.font = 'bold 12px Arial';
        ctx.fillText(component.title || this.getDefaultTitle(component.type), x + 8, y + 16);
        
        // Draw content based on type
        switch (component.type) {
            case 'text-heading':
                ctx.fillStyle = component.color || '#333333';
                ctx.font = `bold ${component.fontSize || 16}px Arial`;
                const lines = this.wrapText(ctx, component.text || 'Heading', width - 16);
                lines.forEach((line, index) => {
                    ctx.fillText(line, x + 8, y + 35 + (index * 16));
                });
                break;
            
            case 'text-paragraph':
                ctx.fillStyle = component.color || '#666666';
                ctx.font = `${component.fontSize || 12}px Arial`;
                const paraLines = this.wrapText(ctx, component.text || 'Paragraph text', width - 16);
                paraLines.forEach((line, index) => {
                    ctx.fillText(line, x + 8, y + 35 + (index * 14));
                });
                break;
            
            case 'chart-bar':
            case 'chart-line':
            case 'chart-pie':
            case 'chart-area':
                // Draw placeholder chart
                ctx.fillStyle = '#f0f0f0';
                ctx.fillRect(x + 8, y + 35, width - 16, height - 50);
                ctx.strokeStyle = '#cccccc';
                ctx.strokeRect(x + 8, y + 35, width - 16, height - 50);
                
                ctx.fillStyle = '#666666';
                ctx.font = '14px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(component.title || 'Chart', x + width / 2, y + height / 2);
                ctx.textAlign = 'left';
                break;
            
            case 'kpi-card':
                const value = component.value || 0;
                const format = component.format || 'number';
                const formattedValue = this.formatValue(value, format);
                
                ctx.font = 'bold 24px Arial';
                ctx.textAlign = 'center';
                ctx.fillStyle = '#333333';
                ctx.fillText(formattedValue, x + width / 2, y + height / 2 - 10);
                
                ctx.font = '12px Arial';
                ctx.fillStyle = '#666666';
                ctx.fillText(component.title || 'KPI', x + width / 2, y + height / 2 + 10);
                
                const change = component.change || 0;
                ctx.fillStyle = change >= 0 ? '#22c55e' : '#ef4444';
                ctx.font = '10px Arial';
                ctx.fillText(`${change >= 0 ? '↗' : '↘'} ${Math.abs(change)}%`, x + width / 2, y + height / 2 + 25);
                ctx.textAlign = 'left';
                break;
            
            default:
                ctx.fillStyle = '#999999';
                ctx.font = '12px Arial';
                ctx.textAlign = 'center';
                ctx.fillText(component.type, x + width / 2, y + height / 2);
                ctx.textAlign = 'left';
        }
    }
    
    wrapText(ctx, text, maxWidth) {
        const words = text.split(' ');
        const lines = [];
        let currentLine = words[0] || '';
        
        for (let i = 1; i < words.length; i++) {
            const word = words[i];
            const width = ctx.measureText(currentLine + ' ' + word).width;
            if (width < maxWidth) {
                currentLine += ' ' + word;
            } else {
                lines.push(currentLine);
                currentLine = word;
            }
        }
        lines.push(currentLine);
        
        return lines;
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
    
    getDefaultTitle(type) {
        const titles = {
            'text-heading': 'Heading',
            'text-paragraph': 'Text',
            'chart-bar': 'Bar Chart',
            'chart-line': 'Line Chart',
            'chart-pie': 'Pie Chart',
            'chart-area': 'Area Chart',
            'data-table': 'Data Table',
            'kpi-card': 'KPI Card',
            'image': 'Image',
            'video': 'Video',
            'iframe': 'Embedded Content',
            'container': 'Container',
            'spacer': 'Spacer',
            'divider': 'Divider',
            'calendar': 'Calendar',
            'clock': 'Clock',
            'weather': 'Weather',
            'counter': 'Counter'
        };
        
        return titles[type] || 'Component';
    }
    
    // Progress and notification helpers
    showProgress(message) {
        // Create or update progress indicator
        let progressEl = document.getElementById('export-progress');
        if (!progressEl) {
            progressEl = document.createElement('div');
            progressEl.id = 'export-progress';
            progressEl.className = 'export-progress';
            progressEl.innerHTML = `
                <div class="progress-content">
                    <div class="progress-spinner"></div>
                    <div class="progress-message">${message}</div>
                </div>
            `;
            document.body.appendChild(progressEl);
        }
        
        progressEl.querySelector('.progress-message').textContent = message;
        progressEl.style.display = 'flex';
    }
    
    hideProgress() {
        const progressEl = document.getElementById('export-progress');
        if (progressEl) {
            progressEl.style.display = 'none';
        }
    }
    
    showSuccess(message) {
        this.showNotification(message, 'success');
    }
    
    showError(message) {
        this.showNotification(message, 'error');
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <div class="notification-content">
                <div class="notification-icon">
                    <i class="fas fa-${type === 'success' ? 'check' : type === 'error' ? 'exclamation' : 'info'}-circle"></i>
                </div>
                <div class="notification-message">${message}</div>
            </div>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Show with animation
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        // Auto hide
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
    
    // Save/Load project
    saveProject() {
        const projectData = this.dashboard.getProjectData();
        const dataStr = JSON.stringify(projectData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `dashboard-project-${Date.now()}.json`;
        link.click();
        
        this.dashboard.markAsSaved();
        this.dashboard.eventBus.emit(EventTypes.CANVAS_SAVED, { project: projectData });
    }
    
    loadProject(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const projectData = JSON.parse(e.target.result);
                    this.dashboard.loadProject(projectData);
                    resolve(projectData);
                } catch (error) {
                    reject(new Error('Invalid project file'));
                }
            };
            
            reader.onerror = () => {
                reject(new Error('Failed to read file'));
            };
            
            reader.readAsText(file);
        });
    }
}