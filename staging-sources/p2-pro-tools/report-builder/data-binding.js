// Data Binding Manager - Real-time data updates
class DataBindingManager {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.dataSources = new Map();
        this.bindings = new Map();
        this.updateInterval = 30000; // 30 seconds
        this.timers = new Map();
        
        this.init();
    }
    
    init() {
        // Data sources are managed by DataManager, not here
        // This manager only handles bindings between components and data sources
        console.log('DataBindingManager initialized - using DataManager for data sources');
    }
    
    // Get available data sources from DataManager
    getAvailableDataSources() {
        if (!this.dashboard.dataManager) return [];
        const sources = this.dashboard.dataManager.getAllDataSources();
        return sources.map(source => ({
            id: source.id,
            name: source.name,
            type: source.type,
            fields: source.fields,
            recordCount: source.data ? source.data.length : 0
        }));
    }
    
    // Get component's current binding
    getComponentBinding(componentId) {
        return this.bindings.get(componentId);
    }
    
    bindComponentToData(componentId, dataSourceId, mapping = {}) {
        const component = this.dashboard.components.get(componentId);
        if (!component) {
            console.error('Component not found');
            return false;
        }
        
        // Get data source from DataManager
        const dataSource = this.dashboard.dataManager?.getDataSource(dataSourceId);
        if (!dataSource) {
            console.error('Data source not found:', dataSourceId);
            return false;
        }
        
        this.bindings.set(componentId, {
            sourceId: dataSourceId,
            mapping,
            lastUpdate: Date.now()
        });
        
        console.log(`Bound component ${componentId} to data source ${dataSourceId}`);
        
        // Apply data immediately
        this.updateComponentData(componentId);
        
        // Setup auto-refresh for database sources
        if (dataSource.type === 'database' || dataSource.type === 'api') {
            this.setupAutoRefresh(componentId);
        }
        
        return true;
    }
    
    unbindComponent(componentId) {
        if (this.bindings.has(componentId)) {
            this.bindings.delete(componentId);
            this.clearAutoRefresh(componentId);
            console.log(`Unbound component ${componentId}`);
            return true;
        }
        return false;
    }
    
    updateComponentData(componentId) {
        const component = this.dashboard.components.get(componentId);
        const binding = this.bindings.get(componentId);
        
        if (!component || !binding) {
            console.warn('Component or binding not found for', componentId);
            return;
        }
        
        // Get data source from DataManager
        const dataSource = this.dashboard.dataManager?.getDataSource(binding.sourceId);
        if (!dataSource) {
            console.error('Data source not found:', binding.sourceId);
            return;
        }
        
        console.log(`Updating component ${componentId} with data from ${binding.sourceId}`);
        console.log('Data source:', dataSource.name, 'Records:', dataSource.data?.length);
        
        // Apply data based on component type
        switch (component.type) {
            case 'chart-bar':
            case 'chart-line':
            case 'chart-pie':
            case 'chart-doughnut':
            case 'chart-area':
            case 'chart-scatter':
            case 'chart-radar':
            case 'chart-polar':
                this.applyChartData(component, dataSource.data, binding.mapping);
                break;
                
            case 'kpi-card':
            case 'gauge':
            case 'stat-card':
                this.applyKPIData(component, dataSource.data, binding.mapping);
                break;
                
            case 'table-basic':
            case 'table-advanced':
            case 'data-table':
                this.applyTableData(component, dataSource.data, binding.mapping);
                break;
                
            case 'text-heading':
            case 'text-paragraph':
            case 'text-label':
                this.applyTextData(component, dataSource.data, binding.mapping);
                break;
                
            case 'progress-bar':
                this.applyProgressData(component, dataSource.data, binding.mapping);
                break;
        }
        
        // Re-render component
        this.dashboard.renderComponents();
        
        // Update binding timestamp
        binding.lastUpdate = Date.now();
        
        console.log('Component data updated successfully');
    }
    
    applyChartData(component, data, mapping) {
        console.log('Applying chart data:', {
            componentId: component.id,
            dataLength: data?.length,
            mapping: mapping
        });
        
        // Apply maxRows filter
        if (mapping.maxRows && data.length > mapping.maxRows) {
            data = data.slice(0, mapping.maxRows);
            console.log('Applied maxRows filter:', mapping.maxRows);
        }
        
        if (!component.data) {
            component.data = {
                labels: [],
                datasets: [{ 
                    label: component.title || 'Data',
                    data: [],
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.8)'
                }]
            };
        }
        
        // Handle pre-formatted chart data
        if (data.labels && data.values) {
            component.data.labels = data.labels;
            component.data.datasets[0].data = data.values;
            console.log('Applied pre-formatted chart data');
            return;
        }
        
        // Handle full datasets
        if (data.datasets) {
            component.data.datasets = data.datasets;
            if (data.labels) component.data.labels = data.labels;
            console.log('Applied full dataset');
            return;
        }
        
        // Transform array of objects to chart data
        if (Array.isArray(data) && data.length > 0) {
            const labelField = mapping.labelField || Object.keys(data[0])[0];
            const valueField = mapping.valueField || Object.keys(data[0])[1];
            
            console.log('Transforming data with fields:', labelField, valueField);
            
            component.data.labels = data.map(item => item[labelField]);
            component.data.datasets[0].data = data.map(item => {
                const val = item[valueField];
                return typeof val === 'number' ? val : parseFloat(val) || 0;
            });
            component.data.datasets[0].label = valueField;
            
            console.log('Chart data transformed:', {
                labels: component.data.labels.length,
                values: component.data.datasets[0].data.length
            });
        }
    }
    
    applyKPIData(component, data, mapping) {
        // Handle array of data (take first record or aggregate)
        if (Array.isArray(data)) {
            if (data.length === 0) return;
            
            // If aggregation is specified
            if (mapping.aggregate && mapping.valueField) {
                const values = data.map(item => parseFloat(item[mapping.valueField]) || 0);
                switch (mapping.aggregate) {
                    case 'sum':
                        component.value = values.reduce((a, b) => a + b, 0);
                        break;
                    case 'avg':
                        component.value = values.reduce((a, b) => a + b, 0) / values.length;
                        break;
                    case 'max':
                        component.value = Math.max(...values);
                        break;
                    case 'min':
                        component.value = Math.min(...values);
                        break;
                    case 'count':
                        component.value = data.length;
                        break;
                }
            } else {
                // Use first record
                const record = data[0];
                const valueField = mapping.valueField || Object.values(record)[0];
                component.value = record[valueField] || record[Object.keys(record)[0]];
            }
        } 
        // Handle single object
        else if (typeof data === 'object') {
            if (data.current !== undefined) {
                component.value = data.current;
            } else if (mapping.valueField && data[mapping.valueField] !== undefined) {
                component.value = data[mapping.valueField];
            }
            
            if (data.change !== undefined) component.change = data.change;
            if (data.trend !== undefined) {
                component.changeType = data.trend === 'up' ? 'positive' : 'negative';
            }
        }
    }
    
    applyTableData(component, data, mapping) {
        // Handle array of objects (most common for database)
        if (Array.isArray(data) && data.length > 0) {
            // Extract column names from first object
            const firstItem = data[0];
            component.columns = mapping.columns || Object.keys(firstItem);
            
            // Convert objects to row arrays
            component.rows = data.map(item => 
                component.columns.map(col => item[col])
            );
        }
        // Handle pre-formatted table data
        else if (data.headers && data.rows) {
            component.columns = data.headers;
            component.rows = data.rows;
        }
        // Handle mapping
        else if (mapping.columnsField && data[mapping.columnsField]) {
            component.columns = data[mapping.columnsField];
            if (mapping.rowsField && data[mapping.rowsField]) {
                component.rows = data[mapping.rowsField];
            }
        }
    }
    
    applyTextData(component, data, mapping) {
        if (typeof data === 'string') {
            component.text = data;
        } else if (data.text) {
            component.text = data.text;
        }
        
        // Apply mapping
        if (mapping.textField && data[mapping.textField]) {
            component.text = data[mapping.textField];
        }
    }
    
    applyProgressData(component, data, mapping) {
        if (Array.isArray(data) && data.length > 0 && mapping.valueField) {
            const values = data.map(item => parseFloat(item[mapping.valueField]) || 0);
            component.value = values.reduce((a, b) => a + b, 0) / values.length;
        } else if (typeof data === 'number') {
            component.value = data;
        } else if (data.value !== undefined) {
            component.value = data.value;
        }
        if (data.max !== undefined) component.max = data.max;
    }
    
    setupAutoRefresh(componentId) {
        // Clear existing timer if any
        if (this.timers.has(componentId)) {
            clearInterval(this.timers.get(componentId));
        }
        
        // Setup new timer
        const timer = setInterval(() => {
            this.refreshComponentData(componentId);
        }, this.updateInterval);
        
        this.timers.set(componentId, timer);
    }
    
    async refreshComponentData(componentId) {
        const binding = this.bindings.get(componentId);
        if (!binding) return;
        
        const dataSource = this.dataSources.get(binding.dataSourceId);
        if (!dataSource) return;
        
        try {
            if (dataSource.type === 'api') {
                const response = await fetch(dataSource.url);
                const data = await response.json();
                
                // Update data source
                dataSource.data = data;
                dataSource.lastUpdate = Date.now();
                
                // Update component
                this.updateComponentData(componentId);
                
                console.log(`Data refreshed for component ${componentId}`);
            }
        } catch (error) {
            console.error(`Failed to refresh data for component ${componentId}:`, error);
        }
    }
    
    async loadDataFromURL(url, type = 'json') {
        try {
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            let data;
            switch (type) {
                case 'json':
                    data = await response.json();
                    break;
                case 'csv':
                    const text = await response.text();
                    data = this.parseCSV(text);
                    break;
                case 'xml':
                    const xmlText = await response.text();
                    data = this.parseXML(xmlText);
                    break;
                default:
                    data = await response.json();
            }
            
            return data;
        } catch (error) {
            console.error('Error loading data:', error);
            throw error;
        }
    }
    
    parseCSV(text) {
        const lines = text.split('\n').filter(line => line.trim());
        if (lines.length === 0) return { headers: [], rows: [] };
        
        const headers = lines[0].split(',').map(h => h.trim());
        const rows = lines.slice(1).map(line => 
            line.split(',').map(cell => cell.trim())
        );
        
        return { headers, rows };
    }
    
    parseXML(text) {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(text, 'text/xml');
        
        // Simple XML parsing - can be enhanced
        const items = xmlDoc.getElementsByTagName('item');
        const data = [];
        
        for (let item of items) {
            const obj = {};
            for (let child of item.children) {
                obj[child.tagName] = child.textContent;
            }
            data.push(obj);
        }
        
        return data;
    }
    
    createDataSourceFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    let data;
                    const fileName = file.name.toLowerCase();
                    
                    if (fileName.endsWith('.json')) {
                        data = JSON.parse(e.target.result);
                    } else if (fileName.endsWith('.csv')) {
                        data = this.parseCSV(e.target.result);
                    } else {
                        reject(new Error('Unsupported file type'));
                        return;
                    }
                    
                    const sourceId = 'file-' + Date.now();
                    this.addDataSource(sourceId, {
                        type: 'file',
                        fileName: file.name,
                        data: data
                    });
                    
                    resolve(sourceId);
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }
    
    unbindComponent(componentId) {
        // Clear timer if exists
        if (this.timers.has(componentId)) {
            clearInterval(this.timers.get(componentId));
            this.timers.delete(componentId);
        }
        
        // Remove binding
        this.bindings.delete(componentId);
    }
    
    getAvailableDataSources() {
        return Array.from(this.dataSources.entries()).map(([id, source]) => ({
            id,
            type: source.type,
            fileName: source.fileName,
            url: source.url,
            lastUpdate: source.lastUpdate
        }));
    }
    
    getComponentBinding(componentId) {
        return this.bindings.get(componentId);
    }
    
    // Simulate live data updates (for demo purposes)
    simulateLiveData(dataSourceId) {
        const dataSource = this.dataSources.get(dataSourceId);
        if (!dataSource) return;
        
        if (dataSource.data.values && Array.isArray(dataSource.data.values)) {
            // Randomly update values
            dataSource.data.values = dataSource.data.values.map(val => 
                val + (Math.random() * 20 - 10)
            );
            
            dataSource.lastUpdate = Date.now();
            
            // Update all components bound to this source
            this.bindings.forEach((binding, componentId) => {
                if (binding.dataSourceId === dataSourceId) {
                    this.updateComponentData(componentId);
                }
            });
        }
        
        if (dataSource.data.current !== undefined) {
            // Update KPI value
            const change = Math.random() * 10 - 5;
            dataSource.data.current += change;
            dataSource.data.change = (change / dataSource.data.current) * 100;
            dataSource.data.trend = change > 0 ? 'up' : 'down';
            
            dataSource.lastUpdate = Date.now();
            
            // Update all components bound to this source
            this.bindings.forEach((binding, componentId) => {
                if (binding.dataSourceId === dataSourceId) {
                    this.updateComponentData(componentId);
                }
            });
        }
    }
    
    cleanup() {
        // Clear all timers
        this.timers.forEach(timer => clearInterval(timer));
        this.timers.clear();
        this.bindings.clear();
    }
}
