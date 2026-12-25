// Advanced Charts Module
// Provides advanced chart types and interactive features

class AdvancedCharts {
    constructor(dashboardBuilder) {
        this.dashboard = dashboardBuilder;
        this.chartInstances = new Map();
        this.chartTypes = this.getAdvancedChartTypes();
    }

    getAdvancedChartTypes() {
        return {
            'chart-heatmap': {
                name: 'Heatmap',
                icon: 'fa-th',
                category: 'Advanced Visualization',
                description: 'Display data density with color intensity',
                defaultData: this.getHeatmapData()
            },
            'chart-treemap': {
                name: 'Treemap',
                icon: 'fa-th-large',
                category: 'Advanced Visualization',
                description: 'Hierarchical data visualization',
                defaultData: this.getTreemapData()
            },
            'chart-sankey': {
                name: 'Sankey Diagram',
                icon: 'fa-project-diagram',
                category: 'Advanced Visualization',
                description: 'Flow and relationship visualization',
                defaultData: this.getSankeyData()
            },
            'chart-funnel': {
                name: 'Funnel Chart',
                icon: 'fa-filter',
                category: 'Advanced Visualization',
                description: 'Conversion and process flow',
                defaultData: this.getFunnelData()
            },
            'chart-waterfall': {
                name: 'Waterfall Chart',
                icon: 'fa-chart-bar',
                category: 'Advanced Visualization',
                description: 'Cumulative effect visualization',
                defaultData: this.getWaterfallData()
            },
            'chart-candlestick': {
                name: 'Candlestick Chart',
                icon: 'fa-chart-line',
                category: 'Financial',
                description: 'Financial data visualization',
                defaultData: this.getCandlestickData()
            },
            'chart-bubble': {
                name: 'Bubble Chart',
                icon: 'fa-circle',
                category: 'Advanced Visualization',
                description: 'Three-dimensional data points',
                defaultData: this.getBubbleData()
            },
            'chart-polar': {
                name: 'Polar Area Chart',
                icon: 'fa-circle-notch',
                category: 'Advanced Visualization',
                description: 'Circular statistical chart',
                defaultData: this.getPolarData()
            }
        };
    }

    // Sample data generators
    getHeatmapData() {
        return {
            labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            datasets: [{
                label: 'Activity Heatmap',
                data: [
                    [0, 0, 23], [0, 1, 45], [0, 2, 67], [0, 3, 89], [0, 4, 56], [0, 5, 34], [0, 6, 12],
                    [1, 0, 34], [1, 1, 56], [1, 2, 78], [1, 3, 90], [1, 4, 67], [1, 5, 45], [1, 6, 23],
                    [2, 0, 45], [2, 1, 67], [2, 2, 89], [2, 3, 100], [2, 4, 78], [2, 5, 56], [2, 6, 34],
                    [3, 0, 56], [3, 1, 78], [3, 2, 90], [3, 3, 95], [3, 4, 89], [3, 5, 67], [3, 6, 45],
                    [4, 0, 67], [4, 1, 89], [4, 2, 100], [4, 3, 90], [4, 4, 78], [4, 5, 56], [4, 6, 34],
                    [5, 0, 34], [5, 1, 45], [5, 2, 56], [5, 3, 67], [5, 4, 45], [5, 5, 34], [5, 6, 23],
                    [6, 0, 12], [6, 1, 23], [6, 2, 34], [6, 3, 45], [6, 4, 34], [6, 5, 23], [6, 6, 12]
                ],
                backgroundColor: 'rgba(102, 126, 234, 0.8)'
            }]
        };
    }

    getTreemapData() {
        return {
            datasets: [{
                tree: [
                    { value: 45, label: 'Sales' },
                    { value: 30, label: 'Marketing' },
                    { value: 25, label: 'Development' },
                    { value: 20, label: 'Support' },
                    { value: 15, label: 'HR' },
                    { value: 10, label: 'Finance' }
                ],
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(118, 75, 162, 0.8)',
                    'rgba(168, 85, 247, 0.8)',
                    'rgba(236, 72, 153, 0.8)',
                    'rgba(249, 115, 22, 0.8)',
                    'rgba(20, 184, 166, 0.8)'
                ]
            }]
        };
    }

    getSankeyData() {
        return {
            datasets: [{
                data: [
                    { from: 'Website', to: 'Product Page', flow: 1000 },
                    { from: 'Website', to: 'Blog', flow: 500 },
                    { from: 'Product Page', to: 'Cart', flow: 600 },
                    { from: 'Product Page', to: 'Exit', flow: 400 },
                    { from: 'Cart', to: 'Checkout', flow: 400 },
                    { from: 'Cart', to: 'Exit', flow: 200 },
                    { from: 'Checkout', to: 'Purchase', flow: 300 },
                    { from: 'Checkout', to: 'Exit', flow: 100 }
                ]
            }]
        };
    }

    getFunnelData() {
        return {
            labels: ['Visitors', 'Sign Ups', 'Active Users', 'Paying Customers', 'Advocates'],
            datasets: [{
                data: [10000, 5000, 3000, 1500, 500],
                backgroundColor: [
                    'rgba(102, 126, 234, 0.9)',
                    'rgba(118, 75, 162, 0.9)',
                    'rgba(168, 85, 247, 0.9)',
                    'rgba(236, 72, 153, 0.9)',
                    'rgba(249, 115, 22, 0.9)'
                ]
            }]
        };
    }

    getWaterfallData() {
        return {
            labels: ['Start', 'Revenue', 'Costs', 'Profit', 'Taxes', 'Net'],
            datasets: [{
                data: [100, 50, -30, 20, -10, 10],
                backgroundColor: function (context) {
                    const value = context.dataset.data[context.dataIndex];
                    return value >= 0 ? 'rgba(16, 185, 129, 0.8)' : 'rgba(239, 68, 68, 0.8)';
                }
            }]
        };
    }

    getCandlestickData() {
        return {
            datasets: [{
                data: [
                    { x: '2024-01', o: 100, h: 120, l: 95, c: 115 },
                    { x: '2024-02', o: 115, h: 130, l: 110, c: 125 },
                    { x: '2024-03', o: 125, h: 140, l: 120, c: 135 },
                    { x: '2024-04', o: 135, h: 145, l: 125, c: 130 },
                    { x: '2024-05', o: 130, h: 150, l: 128, c: 145 }
                ]
            }]
        };
    }

    getBubbleData() {
        return {
            datasets: [{
                label: 'Product Performance',
                data: [
                    { x: 20, y: 30, r: 15 },
                    { x: 40, y: 10, r: 10 },
                    { x: 60, y: 50, r: 20 },
                    { x: 80, y: 40, r: 25 },
                    { x: 30, y: 70, r: 12 }
                ],
                backgroundColor: 'rgba(102, 126, 234, 0.6)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2
            }]
        };
    }

    getPolarData() {
        return {
            labels: ['Q1', 'Q2', 'Q3', 'Q4'],
            datasets: [{
                data: [65, 75, 85, 95],
                backgroundColor: [
                    'rgba(102, 126, 234, 0.7)',
                    'rgba(118, 75, 162, 0.7)',
                    'rgba(168, 85, 247, 0.7)',
                    'rgba(236, 72, 153, 0.7)'
                ]
            }]
        };
    }

    // Render advanced chart
    renderAdvancedChart(component, container) {
        const chartType = component.type;
        const chartConfig = this.chartTypes[chartType];

        if (!chartConfig) {
            console.warn(`Unknown chart type: ${chartType}`);
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.id = `chart-${component.id}`;
        container.appendChild(canvas);

        // Create chart based on type
        let chart;
        switch (chartType) {
            case 'chart-bubble':
                chart = this.createBubbleChart(canvas, component);
                break;
            case 'chart-polar':
                chart = this.createPolarChart(canvas, component);
                break;
            case 'chart-funnel':
                chart = this.createFunnelChart(canvas, component);
                break;
            default:
                chart = this.createGenericChart(canvas, component, chartType);
        }

        if (chart) {
            this.chartInstances.set(component.id, chart);
        }
    }

    createBubbleChart(canvas, component) {
        const data = component.data || this.getBubbleData();
        return new Chart(canvas, {
            type: 'bubble',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                return `X: ${context.parsed.x}, Y: ${context.parsed.y}, Size: ${context.parsed._custom}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    y: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    }
                }
            }
        });
    }

    createPolarChart(canvas, component) {
        const data = component.data || this.getPolarData();
        return new Chart(canvas, {
            type: 'polarArea',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'right'
                    }
                }
            }
        });
    }

    createFunnelChart(canvas, component) {
        const data = component.data || this.getFunnelData();
        // Funnel chart using horizontal bar chart
        return new Chart(canvas, {
            type: 'bar',
            data: data,
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        callbacks: {
                            label: function (context) {
                                const value = context.parsed.x;
                                const total = data.datasets[0].data[0];
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${value.toLocaleString()} (${percentage}%)`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    y: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    createGenericChart(canvas, component, chartType) {
        // Fallback for other chart types
        const data = component.data || { labels: [], datasets: [] };
        return new Chart(canvas, {
            type: 'bar',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true
                    }
                }
            }
        });
    }

    // Update chart data
    updateChart(componentId, newData) {
        const chart = this.chartInstances.get(componentId);
        if (chart) {
            chart.data = newData;
            chart.update('active');
        }
    }

    // Destroy chart
    destroyChart(componentId) {
        const chart = this.chartInstances.get(componentId);
        if (chart) {
            chart.destroy();
            this.chartInstances.delete(componentId);
        }
    }

    // Export chart as image
    exportChartAsImage(componentId, format = 'png') {
        const chart = this.chartInstances.get(componentId);
        if (chart) {
            return chart.toBase64Image(format);
        }
        return null;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AdvancedCharts;
}
