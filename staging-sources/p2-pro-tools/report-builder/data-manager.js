// Data Manager Module
// Handles data sources, transformations, and bindings

class DataManager {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.dataSources = new Map();
        this.transformations = new Map();
        this.activeConnections = new Map();
        this.dbManager = null;
        this.init();
    }

    async init() {
        this.setupSampleData();
        await this.loadTestDataCSVs();
        await this.initDatabase();
        this.setupEventListeners();
    }

    async initDatabase() {
        try {
            // Initialize database manager
            this.dbManager = new DatabaseManager();
            const success = await this.dbManager.init();

            if (success) {
                console.log('Database connected successfully');
                // Load database data sources
                await this.loadDatabaseDataSources();
            } else {
                console.warn('Database not available, using sample data only');
            }
        } catch (error) {
            console.error('Failed to initialize database:', error);
            console.warn('Falling back to sample data only');
        }
    }

    async loadDatabaseDataSources() {
        try {
            // Add courses data source
            const courses = this.dbManager.getCourses();
            this.addDataSource('db-courses', {
                name: 'Courses Database',
                type: 'database',
                data: courses,
                fields: Object.keys(courses[0] || {}),
                lastUpdated: new Date(),
                totalRecords: courses.length
            });

            // Add lessons data source
            const lessons = this.dbManager.getAllLessons(1000);
            this.addDataSource('db-lessons', {
                name: 'Lessons Database',
                type: 'database',
                data: lessons,
                fields: Object.keys(lessons[0] || {}),
                lastUpdated: new Date(),
                totalRecords: lessons.length
            });

            // Add aggregated data sources
            const aggregated = this.dbManager.getAggregatedData();

            this.addDataSource('db-courses-by-category', {
                name: 'Courses by Category',
                type: 'database',
                data: aggregated.coursesByCategory,
                fields: ['category', 'count', 'avg_duration', 'total_lessons'],
                lastUpdated: new Date()
            });

            this.addDataSource('db-courses-by-language', {
                name: 'Courses by Language',
                type: 'database',
                data: aggregated.coursesByLanguage,
                fields: ['language_name', 'count', 'avg_duration'],
                lastUpdated: new Date()
            });

            this.addDataSource('db-top-authors', {
                name: 'Top Authors',
                type: 'database',
                data: aggregated.topAuthors,
                fields: ['author_name', 'course_count', 'total_lessons', 'subscribers'],
                lastUpdated: new Date()
            });

            // Add chart data
            const chartData = this.dbManager.getChartData();
            this.addDataSource('db-chart-data', {
                name: 'Chart Data',
                type: 'database',
                data: chartData,
                fields: ['categoryData', 'languageData', 'durationData'],
                lastUpdated: new Date()
            });

            // Get statistics
            const stats = this.dbManager.getCourseStats();
            this.addDataSource('db-statistics', {
                name: 'Database Statistics',
                type: 'database',
                data: [stats],
                fields: ['total', 'byCategory', 'byLanguage', 'totalLessons'],
                lastUpdated: new Date()
            });

            console.log('Database data sources loaded:', this.dataSources.size);
        } catch (error) {
            console.error('Error loading database data sources:', error);
        }
    }

    setupEventListeners() {
        // Listen for data import events
        document.addEventListener('data:import', (e) => {
            this.handleDataImport(e.detail);
        });

        // Listen for data refresh events
        document.addEventListener('data:refresh', (e) => {
            this.refreshDataSource(e.detail.sourceId);
        });
    }

    // Load test data CSVs
    async loadTestDataCSVs() {
        const csvFiles = [
            'activeWO.csv',
            'books.csv',
            'historical_consumption.csv',
            'po.csv',
            'pr.csv',
            'stock.csv',
            'unified_workorders.csv'
        ];

        console.log('Loading test data CSVs...');

        for (const file of csvFiles) {
            try {
                const response = await fetch(`testdata/${file}`);
                if (!response.ok) {
                    console.warn(`Failed to fetch ${file}: ${response.statusText}`);
                    continue;
                }

                const text = await response.text();
                const data = this.parseCSV(text);
                const sourceId = `csv-${file.replace('.csv', '')}`;

                this.addDataSource(sourceId, {
                    name: file,
                    type: 'csv',
                    data: data.rows,
                    fields: data.headers,
                    lastUpdated: new Date()
                });
                console.log(`Loaded ${file} successfully`);
            } catch (error) {
                console.error(`Error loading ${file}:`, error);
            }
        }
    }

    // Setup sample data sources
    setupSampleData() {
        this.addDataSource('sample-sales', {
            name: 'Sample Sales Data',
            type: 'static',
            data: this.generateSalesData(),
            fields: ['date', 'product', 'revenue', 'quantity', 'region'],
            lastUpdated: new Date()
        });

        this.addDataSource('sample-analytics', {
            name: 'Sample Analytics Data',
            type: 'static',
            data: this.generateAnalyticsData(),
            fields: ['date', 'visitors', 'pageviews', 'bounceRate', 'avgDuration'],
            lastUpdated: new Date()
        });

        this.addDataSource('sample-financial', {
            name: 'Sample Financial Data',
            type: 'static',
            data: this.generateFinancialData(),
            fields: ['month', 'revenue', 'expenses', 'profit', 'growth'],
            lastUpdated: new Date()
        });
    }

    // Generate sample sales data
    generateSalesData() {
        const products = ['Product A', 'Product B', 'Product C', 'Product D'];
        const regions = ['North', 'South', 'East', 'West'];
        const data = [];

        for (let i = 0; i < 100; i++) {
            const date = new Date(2024, 0, 1 + i);
            data.push({
                date: date.toISOString().split('T')[0],
                product: products[Math.floor(Math.random() * products.length)],
                revenue: Math.floor(Math.random() * 10000) + 1000,
                quantity: Math.floor(Math.random() * 100) + 10,
                region: regions[Math.floor(Math.random() * regions.length)]
            });
        }

        return data;
    }

    // Generate sample analytics data
    generateAnalyticsData() {
        const data = [];

        for (let i = 0; i < 30; i++) {
            const date = new Date(2024, 0, 1 + i);
            data.push({
                date: date.toISOString().split('T')[0],
                visitors: Math.floor(Math.random() * 5000) + 1000,
                pageviews: Math.floor(Math.random() * 15000) + 3000,
                bounceRate: (Math.random() * 50 + 20).toFixed(2),
                avgDuration: Math.floor(Math.random() * 300) + 60
            });
        }

        return data;
    }

    // Generate sample financial data
    generateFinancialData() {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const data = [];

        for (let i = 0; i < 12; i++) {
            const revenue = Math.floor(Math.random() * 100000) + 50000;
            const expenses = Math.floor(Math.random() * 60000) + 30000;
            const profit = revenue - expenses;
            const growth = i > 0 ? ((profit - data[i - 1].profit) / data[i - 1].profit * 100).toFixed(2) : 0;

            data.push({
                month: months[i],
                revenue: revenue,
                expenses: expenses,
                profit: profit,
                growth: parseFloat(growth)
            });
        }

        return data;
    }

    // Add data source
    addDataSource(id, config) {
        this.dataSources.set(id, {
            id: id,
            ...config,
            createdAt: new Date()
        });

        this.dispatchEvent('dataSource:added', { sourceId: id });
        return id;
    }

    // Get data source
    getDataSource(id) {
        return this.dataSources.get(id);
    }

    // Get all data sources
    getAllDataSources() {
        return Array.from(this.dataSources.values());
    }

    // Remove data source
    removeDataSource(id) {
        const removed = this.dataSources.delete(id);
        if (removed) {
            this.dispatchEvent('dataSource:removed', { sourceId: id });
        }
        return removed;
    }

    // Import CSV data
    async importCSV(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const text = e.target.result;
                    const data = this.parseCSV(text);
                    const sourceId = `csv-${Date.now()}`;

                    this.addDataSource(sourceId, {
                        name: file.name,
                        type: 'csv',
                        data: data.rows,
                        fields: data.headers,
                        lastUpdated: new Date()
                    });

                    resolve({ sourceId, data: data.rows, fields: data.headers });
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }

    // Parse CSV text
    parseCSV(text) {
        const lines = text.split('\n').filter(line => line.trim());
        const headers = lines[0].split(',').map(h => h.trim());
        const rows = [];

        for (let i = 1; i < lines.length; i++) {
            const values = lines[i].split(',').map(v => v.trim());
            const row = {};

            headers.forEach((header, index) => {
                row[header] = this.inferType(values[index]);
            });

            rows.push(row);
        }

        return { headers, rows };
    }

    // Import JSON data
    async importJSON(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    const sourceId = `json-${Date.now()}`;
                    const fields = data.length > 0 ? Object.keys(data[0]) : [];

                    this.addDataSource(sourceId, {
                        name: file.name,
                        type: 'json',
                        data: Array.isArray(data) ? data : [data],
                        fields: fields,
                        lastUpdated: new Date()
                    });

                    resolve({ sourceId, data, fields });
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(reader.error);
            reader.readAsText(file);
        });
    }

    // Fetch data from API
    async fetchFromAPI(url, options = {}) {
        try {
            const response = await fetch(url, options);
            const data = await response.json();
            const sourceId = `api-${Date.now()}`;
            const fields = data.length > 0 ? Object.keys(data[0]) : [];

            this.addDataSource(sourceId, {
                name: `API: ${url}`,
                type: 'api',
                url: url,
                data: Array.isArray(data) ? data : [data],
                fields: fields,
                lastUpdated: new Date(),
                refreshInterval: options.refreshInterval || null
            });

            // Setup auto-refresh if specified
            if (options.refreshInterval) {
                this.setupAutoRefresh(sourceId, url, options);
            }

            return { sourceId, data, fields };
        } catch (error) {
            console.error('API fetch error:', error);
            throw error;
        }
    }

    // Setup auto-refresh for API data
    setupAutoRefresh(sourceId, url, options) {
        const interval = setInterval(async () => {
            try {
                const response = await fetch(url, options);
                const data = await response.json();

                const source = this.getDataSource(sourceId);
                if (source) {
                    source.data = Array.isArray(data) ? data : [data];
                    source.lastUpdated = new Date();
                    this.dispatchEvent('dataSource:updated', { sourceId });
                }
            } catch (error) {
                console.error('Auto-refresh error:', error);
            }
        }, options.refreshInterval);

        this.activeConnections.set(sourceId, interval);
    }

    // Refresh data from source
    async refreshDataSource(sourceId) {
        const source = this.getDataSource(sourceId);
        if (!source) return;

        if (source.type === 'database') {
            // Refresh database sources
            await this.loadDatabaseDataSources();
            this.dispatchEvent('dataSource:updated', { sourceId });
        } else if (source.type === 'api' && source.url) {
            try {
                const response = await fetch(source.url);
                const data = await response.json();
                source.data = Array.isArray(data) ? data : [data];
                source.lastUpdated = new Date();
                this.dispatchEvent('dataSource:updated', { sourceId });
            } catch (error) {
                console.error('Refresh error:', error);
            }
        }
    }

    // Refresh all database sources
    async refreshDatabaseSources() {
        if (this.dbManager && this.dbManager.isReady()) {
            await this.loadDatabaseDataSources();
            this.dispatchEvent('dataSource:refreshed', { type: 'database' });
            console.log('Database sources refreshed');
        }
    }

    // Query database directly
    queryDatabase(sql, params = []) {
        if (!this.dbManager || !this.dbManager.isReady()) {
            throw new Error('Database not available');
        }
        return this.dbManager.query(sql, params);
    }

    // Get database statistics
    getDatabaseStats() {
        if (!this.dbManager || !this.dbManager.isReady()) {
            return null;
        }
        return this.dbManager.getCourseStats();
    }

    // Data transformation methods
    filterData(sourceId, filterFn) {
        const source = this.getDataSource(sourceId);
        if (!source) return [];
        return source.data.filter(filterFn);
    }

    sortData(sourceId, field, order = 'asc') {
        const source = this.getDataSource(sourceId);
        if (!source) return [];

        return [...source.data].sort((a, b) => {
            const aVal = a[field];
            const bVal = b[field];

            if (order === 'asc') {
                return aVal > bVal ? 1 : -1;
            } else {
                return aVal < bVal ? 1 : -1;
            }
        });
    }

    aggregateData(sourceId, groupBy, aggregations) {
        const source = this.getDataSource(sourceId);
        if (!source) return [];

        const groups = {};

        source.data.forEach(row => {
            const key = row[groupBy];
            if (!groups[key]) {
                groups[key] = [];
            }
            groups[key].push(row);
        });

        return Object.keys(groups).map(key => {
            const result = { [groupBy]: key };

            Object.keys(aggregations).forEach(field => {
                const agg = aggregations[field];
                const values = groups[key].map(row => row[field]);

                switch (agg) {
                    case 'sum':
                        result[field] = values.reduce((a, b) => a + b, 0);
                        break;
                    case 'avg':
                        result[field] = values.reduce((a, b) => a + b, 0) / values.length;
                        break;
                    case 'min':
                        result[field] = Math.min(...values);
                        break;
                    case 'max':
                        result[field] = Math.max(...values);
                        break;
                    case 'count':
                        result[field] = values.length;
                        break;
                }
            });

            return result;
        });
    }

    // Infer data type
    inferType(value) {
        if (value === '' || value === null || value === undefined) {
            return null;
        }

        // Try number
        const num = Number(value);
        if (!isNaN(num)) {
            return num;
        }

        // Try boolean
        if (value.toLowerCase() === 'true') return true;
        if (value.toLowerCase() === 'false') return false;

        // Try date
        const date = new Date(value);
        if (!isNaN(date.getTime()) && value.match(/\d{4}-\d{2}-\d{2}/)) {
            return date;
        }

        // Default to string
        return value;
    }

    // Dispatch custom event
    dispatchEvent(eventName, detail) {
        const event = new CustomEvent(eventName, { detail });
        document.dispatchEvent(event);
    }

    // Handle data import
    handleDataImport(detail) {
        const { file, type } = detail;

        if (type === 'csv') {
            this.importCSV(file).then(result => {
                this.dispatchEvent('data:imported', result);
            }).catch(error => {
                console.error('CSV import error:', error);
            });
        } else if (type === 'json') {
            this.importJSON(file).then(result => {
                this.dispatchEvent('data:imported', result);
            }).catch(error => {
                console.error('JSON import error:', error);
            });
        }
    }

    // Cleanup
    destroy() {
        // Clear all auto-refresh intervals
        this.activeConnections.forEach(interval => clearInterval(interval));
        this.activeConnections.clear();
        this.dataSources.clear();
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataManager;
}
