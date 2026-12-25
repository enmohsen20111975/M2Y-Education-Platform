// AI Insights Module
// Provides intelligent suggestions and data analysis

class AIInsights {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.insights = [];
        this.recommendations = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Listen for data changes
        document.addEventListener('dataSource:updated', (e) => {
            this.analyzeDataSource(e.detail.sourceId);
        });

        // Listen for component additions
        document.addEventListener('component:added', (e) => {
            this.suggestImprovements(e.detail.componentId);
        });
    }

    // Analyze data source and generate insights
    analyzeDataSource(sourceId) {
        const dataManager = this.dashboard.dataManager;
        if (!dataManager) return;

        const source = dataManager.getDataSource(sourceId);
        if (!source || !source.data || source.data.length === 0) return;

        const insights = [];

        // Detect data types
        const fieldTypes = this.detectFieldTypes(source.data);

        // Suggest visualizations based on data
        const vizSuggestions = this.suggestVisualizations(source.data, fieldTypes);
        insights.push(...vizSuggestions);

        // Detect anomalies
        const anomalies = this.detectAnomalies(source.data, fieldTypes);
        if (anomalies.length > 0) {
            insights.push({
                type: 'anomaly',
                title: 'Anomalies Detected',
                description: `Found ${anomalies.length} unusual data points`,
                data: anomalies,
                severity: 'warning'
            });
        }

        // Detect trends
        const trends = this.detectTrends(source.data, fieldTypes);
        insights.push(...trends);

        // Store insights
        this.insights = insights;
        this.dispatchEvent('insights:generated', { sourceId, insights });

        return insights;
    }

    // Detect field types in data
    detectFieldTypes(data) {
        if (!data || data.length === 0) return {};

        const fields = Object.keys(data[0]);
        const types = {};

        fields.forEach(field => {
            const values = data.map(row => row[field]).filter(v => v != null);
            types[field] = this.inferFieldType(values);
        });

        return types;
    }

    // Infer field type from values
    inferFieldType(values) {
        if (values.length === 0) return 'unknown';

        // Check if all values are numbers
        const numericCount = values.filter(v => typeof v === 'number' || !isNaN(Number(v))).length;
        if (numericCount / values.length > 0.9) {
            return 'numeric';
        }

        // Check if all values are dates
        const dateCount = values.filter(v => {
            const date = new Date(v);
            return !isNaN(date.getTime());
        }).length;
        if (dateCount / values.length > 0.9) {
            return 'date';
        }

        // Check if categorical (limited unique values)
        const uniqueValues = new Set(values);
        if (uniqueValues.size < values.length * 0.1 && uniqueValues.size < 20) {
            return 'categorical';
        }

        return 'text';
    }

    // Suggest visualizations based on data
    suggestVisualizations(data, fieldTypes) {
        const suggestions = [];
        const fields = Object.keys(fieldTypes);

        // Count field types
        const numericFields = fields.filter(f => fieldTypes[f] === 'numeric');
        const dateFields = fields.filter(f => fieldTypes[f] === 'date');
        const categoricalFields = fields.filter(f => fieldTypes[f] === 'categorical');

        // Time series data
        if (dateFields.length > 0 && numericFields.length > 0) {
            suggestions.push({
                type: 'suggestion',
                title: 'Time Series Visualization',
                description: 'Your data contains dates and numeric values - perfect for a line chart',
                chartType: 'chart-line',
                config: {
                    xAxis: dateFields[0],
                    yAxis: numericFields[0]
                },
                confidence: 0.9
            });
        }

        // Categorical comparison
        if (categoricalFields.length > 0 && numericFields.length > 0) {
            suggestions.push({
                type: 'suggestion',
                title: 'Category Comparison',
                description: 'Compare values across categories with a bar chart',
                chartType: 'chart-bar',
                config: {
                    xAxis: categoricalFields[0],
                    yAxis: numericFields[0]
                },
                confidence: 0.85
            });
        }

        // Distribution analysis
        if (numericFields.length >= 1) {
            suggestions.push({
                type: 'suggestion',
                title: 'Distribution Analysis',
                description: 'Visualize data distribution with a histogram',
                chartType: 'chart-area',
                config: {
                    field: numericFields[0]
                },
                confidence: 0.75
            });
        }

        // Multi-dimensional data
        if (numericFields.length >= 3) {
            suggestions.push({
                type: 'suggestion',
                title: 'Multi-Dimensional View',
                description: 'Explore relationships with a bubble chart',
                chartType: 'chart-bubble',
                config: {
                    xAxis: numericFields[0],
                    yAxis: numericFields[1],
                    size: numericFields[2]
                },
                confidence: 0.8
            });
        }

        // Proportional data
        if (categoricalFields.length > 0 && numericFields.length > 0) {
            const uniqueCategories = new Set(data.map(row => row[categoricalFields[0]]));
            if (uniqueCategories.size <= 8) {
                suggestions.push({
                    type: 'suggestion',
                    title: 'Proportional View',
                    description: 'Show proportions with a pie or donut chart',
                    chartType: 'chart-donut',
                    config: {
                        category: categoricalFields[0],
                        value: numericFields[0]
                    },
                    confidence: 0.7
                });
            }
        }

        return suggestions;
    }

    // Detect anomalies in data
    detectAnomalies(data, fieldTypes) {
        const anomalies = [];
        const numericFields = Object.keys(fieldTypes).filter(f => fieldTypes[f] === 'numeric');

        numericFields.forEach(field => {
            const values = data.map(row => Number(row[field])).filter(v => !isNaN(v));
            if (values.length === 0) return;

            // Calculate statistics
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
            const stdDev = Math.sqrt(variance);

            // Find outliers (values beyond 2 standard deviations)
            data.forEach((row, index) => {
                const value = Number(row[field]);
                if (!isNaN(value)) {
                    const zScore = Math.abs((value - mean) / stdDev);
                    if (zScore > 2) {
                        anomalies.push({
                            field: field,
                            value: value,
                            rowIndex: index,
                            zScore: zScore.toFixed(2),
                            expected: mean.toFixed(2)
                        });
                    }
                }
            });
        });

        return anomalies;
    }

    // Detect trends in data
    detectTrends(data, fieldTypes) {
        const trends = [];
        const numericFields = Object.keys(fieldTypes).filter(f => fieldTypes[f] === 'numeric');
        const dateFields = Object.keys(fieldTypes).filter(f => fieldTypes[f] === 'date');

        // Time-based trends
        if (dateFields.length > 0 && numericFields.length > 0) {
            const dateField = dateFields[0];

            numericFields.forEach(numField => {
                // Sort by date
                const sorted = [...data].sort((a, b) => {
                    return new Date(a[dateField]) - new Date(b[dateField]);
                });

                const values = sorted.map(row => Number(row[numField])).filter(v => !isNaN(v));
                if (values.length < 2) return;

                // Calculate trend
                const firstHalf = values.slice(0, Math.floor(values.length / 2));
                const secondHalf = values.slice(Math.floor(values.length / 2));

                const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
                const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

                const change = ((secondAvg - firstAvg) / firstAvg) * 100;

                if (Math.abs(change) > 10) {
                    trends.push({
                        type: 'trend',
                        title: `${change > 0 ? 'Upward' : 'Downward'} Trend in ${numField}`,
                        description: `${numField} has ${change > 0 ? 'increased' : 'decreased'} by ${Math.abs(change).toFixed(1)}% over time`,
                        field: numField,
                        change: change,
                        severity: Math.abs(change) > 50 ? 'high' : 'medium'
                    });
                }
            });
        }

        return trends;
    }

    // Suggest improvements for a component
    suggestImprovements(componentId) {
        const component = this.dashboard.components.get(componentId);
        if (!component) return;

        const suggestions = [];

        // Chart-specific suggestions
        if (component.type.startsWith('chart-')) {
            // Suggest adding labels
            if (!component.props.showLabels) {
                suggestions.push({
                    type: 'improvement',
                    title: 'Add Data Labels',
                    description: 'Make your chart more readable by showing data labels',
                    action: () => {
                        component.props.showLabels = true;
                        this.dashboard.updateComponent(componentId);
                    }
                });
            }

            // Suggest adding legend
            if (!component.props.showLegend) {
                suggestions.push({
                    type: 'improvement',
                    title: 'Add Legend',
                    description: 'Help users understand your data with a legend',
                    action: () => {
                        component.props.showLegend = true;
                        this.dashboard.updateComponent(componentId);
                    }
                });
            }
        }

        // Layout suggestions
        if (component.width < 300 || component.height < 200) {
            suggestions.push({
                type: 'improvement',
                title: 'Increase Component Size',
                description: 'This component might be too small to display effectively',
                action: () => {
                    component.width = Math.max(component.width, 400);
                    component.height = Math.max(component.height, 300);
                    this.dashboard.updateComponent(componentId);
                }
            });
        }

        this.recommendations.push(...suggestions);
        return suggestions;
    }

    // Get natural language query results
    processNaturalLanguageQuery(query) {
        const lowerQuery = query.toLowerCase();
        const results = [];

        // Simple pattern matching for common queries
        if (lowerQuery.includes('trend') || lowerQuery.includes('over time')) {
            results.push({
                type: 'query-result',
                title: 'Trend Analysis',
                description: 'Use a line chart to visualize trends over time',
                suggestedChart: 'chart-line'
            });
        }

        if (lowerQuery.includes('compare') || lowerQuery.includes('comparison')) {
            results.push({
                type: 'query-result',
                title: 'Comparison View',
                description: 'Use a bar chart to compare values across categories',
                suggestedChart: 'chart-bar'
            });
        }

        if (lowerQuery.includes('distribution') || lowerQuery.includes('spread')) {
            results.push({
                type: 'query-result',
                title: 'Distribution Analysis',
                description: 'Use a histogram or box plot to show data distribution',
                suggestedChart: 'chart-area'
            });
        }

        if (lowerQuery.includes('proportion') || lowerQuery.includes('percentage')) {
            results.push({
                type: 'query-result',
                title: 'Proportional View',
                description: 'Use a pie or donut chart to show proportions',
                suggestedChart: 'chart-pie'
            });
        }

        return results;
    }

    // Get all insights
    getAllInsights() {
        return this.insights;
    }

    // Get all recommendations
    getAllRecommendations() {
        return this.recommendations;
    }

    // Clear insights
    clearInsights() {
        this.insights = [];
        this.recommendations = [];
    }

    // Dispatch custom event
    dispatchEvent(eventName, detail) {
        const event = new CustomEvent(eventName, { detail });
        document.dispatchEvent(event);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AIInsights;
}
