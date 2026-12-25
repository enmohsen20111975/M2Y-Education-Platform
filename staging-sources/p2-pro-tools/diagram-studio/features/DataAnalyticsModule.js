/**
 * Data Analytics Module
 * Provides data visualization and chart generation capabilities
 * Allows users to create data-driven diagrams with charts, graphs, and statistical visualizations
 */

import { Utils } from '../core/Utils.js';

export class DataAnalyticsModule {
    constructor(canvas, state) {
        this.canvas = canvas;
        this.state = state;
        this.chartTypes = ['bar', 'line', 'pie', 'scatter', 'area', 'radar'];
        this.dataSets = new Map(); // Store multiple datasets
    }

    /**
     * Create a chart shape from data
     * @param {Object} options - Chart configuration
     * @returns {Object} Chart shape
     */
    createChart(options = {}) {
        const {
            type = 'bar',
            data = [],
            labels = [],
            title = 'Chart',
            x = 100,
            y = 100,
            width = 300,
            height = 200,
            colors = this.generateColorPalette(data.length),
            showLegend = true,
            showGrid = true,
            showValues = true
        } = options;

        const chartId = Utils.generateId();
        const chartData = {
            id: chartId,
            type: 'chart',
            chartType: type,
            x, y, width, height,
            title,
            data: this.normalizeData(data),
            labels,
            colors,
            showLegend,
            showGrid,
            showValues,
            metadata: {
                min: Math.min(...data),
                max: Math.max(...data),
                avg: data.reduce((a, b) => a + b, 0) / data.length,
                total: data.reduce((a, b) => a + b, 0)
            }
        };

        this.state.shapes.push(chartData);
        this.dataSets.set(chartId, chartData);
        
        Utils.notify(`${type.toUpperCase()} chart created`, 'success');
        return chartData;
    }

    /**
     * Generate automatic insights from diagram data
     */
    analyzeWorkflow() {
        const analysis = {
            totalShapes: this.state.shapes.length,
            totalConnections: this.state.connections.length,
            complexity: 0,
            bottlenecks: [],
            isolatedNodes: [],
            criticalPath: [],
            shapeTypes: {},
            connectionDensity: 0
        };

        // Count shape types
        this.state.shapes.forEach(shape => {
            analysis.shapeTypes[shape.type] = (analysis.shapeTypes[shape.type] || 0) + 1;
        });

        // Find isolated nodes (no connections)
        this.state.shapes.forEach(shape => {
            const hasConnection = this.state.connections.some(
                conn => conn.from === shape.id || conn.to === shape.id
            );
            if (!hasConnection && this.state.shapes.length > 1) {
                analysis.isolatedNodes.push(shape.id);
            }
        });

        // Find bottlenecks (nodes with many incoming/outgoing connections)
        const connectionCount = new Map();
        this.state.connections.forEach(conn => {
            connectionCount.set(conn.from, (connectionCount.get(conn.from) || 0) + 1);
            connectionCount.set(conn.to, (connectionCount.get(conn.to) || 0) + 1);
        });

        connectionCount.forEach((count, shapeId) => {
            if (count > 4) {
                analysis.bottlenecks.push({ shapeId, connections: count });
            }
        });

        // Calculate complexity score
        analysis.complexity = this.calculateComplexityScore();
        analysis.connectionDensity = this.state.connections.length / 
            (this.state.shapes.length || 1);

        return analysis;
    }

    /**
     * Calculate diagram complexity score (0-100)
     */
    calculateComplexityScore() {
        const shapeCount = this.state.shapes.length;
        const connCount = this.state.connections.length;
        
        // Weighted complexity formula
        const score = Math.min(100, 
            (shapeCount * 2) + 
            (connCount * 3) + 
            (this.findCycles().length * 10)
        );
        
        return Math.round(score);
    }

    /**
     * Find cycles in the diagram (for process analysis)
     */
    findCycles() {
        const cycles = [];
        const visited = new Set();
        const recursionStack = new Set();

        const dfs = (nodeId, path = []) => {
            if (recursionStack.has(nodeId)) {
                const cycleStart = path.indexOf(nodeId);
                if (cycleStart !== -1) {
                    cycles.push(path.slice(cycleStart));
                }
                return;
            }

            if (visited.has(nodeId)) return;

            visited.add(nodeId);
            recursionStack.add(nodeId);
            path.push(nodeId);

            const outgoing = this.state.connections.filter(c => c.from === nodeId);
            outgoing.forEach(conn => dfs(conn.to, [...path]));

            recursionStack.delete(nodeId);
        };

        this.state.shapes.forEach(shape => dfs(shape.id));
        return cycles;
    }

    /**
     * Generate statistical summary
     */
    generateStatistics() {
        const stats = {
            diagram: {
                shapes: this.state.shapes.length,
                connections: this.state.connections.length,
                avgConnectionsPerShape: (this.state.connections.length / this.state.shapes.length).toFixed(2)
            },
            shapeDistribution: {},
            connectionFlow: {
                maxIncoming: 0,
                maxOutgoing: 0,
                avgDegree: 0
            },
            spatialMetrics: this.calculateSpatialMetrics()
        };

        // Shape distribution
        this.state.shapes.forEach(shape => {
            const type = shape.type;
            stats.shapeDistribution[type] = (stats.shapeDistribution[type] || 0) + 1;
        });

        // Connection metrics
        const inDegree = new Map();
        const outDegree = new Map();
        
        this.state.connections.forEach(conn => {
            outDegree.set(conn.from, (outDegree.get(conn.from) || 0) + 1);
            inDegree.set(conn.to, (inDegree.get(conn.to) || 0) + 1);
        });

        stats.connectionFlow.maxIncoming = Math.max(...Array.from(inDegree.values()), 0);
        stats.connectionFlow.maxOutgoing = Math.max(...Array.from(outDegree.values()), 0);
        
        const totalDegree = Array.from(inDegree.values()).concat(Array.from(outDegree.values()));
        stats.connectionFlow.avgDegree = totalDegree.length > 0 
            ? (totalDegree.reduce((a, b) => a + b, 0) / totalDegree.length).toFixed(2)
            : 0;

        return stats;
    }

    /**
     * Calculate spatial distribution metrics
     */
    calculateSpatialMetrics() {
        if (this.state.shapes.length === 0) return null;

        let sumX = 0, sumY = 0;
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        this.state.shapes.forEach(shape => {
            sumX += shape.x;
            sumY += shape.y;
            minX = Math.min(minX, shape.x);
            maxX = Math.max(maxX, shape.x + (shape.width || 100));
            minY = Math.min(minY, shape.y);
            maxY = Math.max(maxY, shape.y + (shape.height || 60));
        });

        return {
            centroid: {
                x: Math.round(sumX / this.state.shapes.length),
                y: Math.round(sumY / this.state.shapes.length)
            },
            bounds: {
                width: Math.round(maxX - minX),
                height: Math.round(maxY - minY),
                area: Math.round((maxX - minX) * (maxY - minY))
            },
            density: (this.state.shapes.length / ((maxX - minX) * (maxY - minY))).toExponential(2)
        };
    }

    /**
     * Export analytics report
     */
    exportAnalyticsReport(format = 'json') {
        const report = {
            timestamp: new Date().toISOString(),
            diagram: {
                name: this.state.diagramName || 'Untitled',
                type: this.state.diagramType || 'flowchart'
            },
            analysis: this.analyzeWorkflow(),
            statistics: this.generateStatistics(),
            insights: this.generateInsights(),
            recommendations: this.generateRecommendations()
        };

        if (format === 'json') {
            Utils.downloadFile(
                JSON.stringify(report, null, 2),
                'analytics-report.json',
                'application/json'
            );
        } else if (format === 'csv') {
            const csv = this.convertToCSV(report);
            Utils.downloadFile(csv, 'analytics-report.csv', 'text/csv');
        } else if (format === 'html') {
            const html = this.generateHTMLReport(report);
            Utils.downloadFile(html, 'analytics-report.html', 'text/html');
        }

        Utils.notify('Analytics report exported', 'success');
        return report;
    }

    /**
     * Generate insights from analysis
     */
    generateInsights() {
        const analysis = this.analyzeWorkflow();
        const insights = [];

        if (analysis.isolatedNodes.length > 0) {
            insights.push({
                type: 'warning',
                message: `Found ${analysis.isolatedNodes.length} isolated node(s) with no connections`,
                impact: 'medium',
                suggestion: 'Consider connecting or removing isolated nodes'
            });
        }

        if (analysis.bottlenecks.length > 0) {
            insights.push({
                type: 'info',
                message: `Identified ${analysis.bottlenecks.length} bottleneck(s) in the workflow`,
                impact: 'high',
                suggestion: 'Consider distributing connections to improve flow'
            });
        }

        if (analysis.complexity > 70) {
            insights.push({
                type: 'warning',
                message: `High complexity score: ${analysis.complexity}/100`,
                impact: 'high',
                suggestion: 'Consider breaking down into smaller diagrams'
            });
        }

        if (analysis.connectionDensity < 0.5 && this.state.shapes.length > 5) {
            insights.push({
                type: 'info',
                message: 'Low connection density detected',
                impact: 'low',
                suggestion: 'Diagram may be missing relationships'
            });
        }

        return insights;
    }

    /**
     * Generate recommendations
     */
    generateRecommendations() {
        const stats = this.generateStatistics();
        const recommendations = [];

        if (stats.diagram.shapes > 20) {
            recommendations.push('Consider using sub-diagrams or grouping for better readability');
        }

        if (stats.connectionFlow.maxIncoming > 5) {
            recommendations.push('High incoming connections detected - consider using a gateway or router pattern');
        }

        if (this.findCycles().length > 0) {
            recommendations.push('Cyclic dependencies found - validate if loops are intentional');
        }

        return recommendations;
    }

    /**
     * Helper: Normalize data for charting
     */
    normalizeData(data) {
        if (!Array.isArray(data)) return [];
        return data.map(val => typeof val === 'number' ? val : parseFloat(val) || 0);
    }

    /**
     * Helper: Generate color palette
     */
    generateColorPalette(count) {
        const colors = [
            '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981',
            '#3b82f6', '#ef4444', '#06b6d4', '#84cc16', '#f97316'
        ];
        
        const palette = [];
        for (let i = 0; i < count; i++) {
            palette.push(colors[i % colors.length]);
        }
        return palette;
    }

    /**
     * Convert report to CSV
     */
    convertToCSV(report) {
        let csv = 'Metric,Value\n';
        csv += `Total Shapes,${report.statistics.diagram.shapes}\n`;
        csv += `Total Connections,${report.statistics.diagram.connections}\n`;
        csv += `Complexity Score,${report.analysis.complexity}\n`;
        csv += `Isolated Nodes,${report.analysis.isolatedNodes.length}\n`;
        csv += `Bottlenecks,${report.analysis.bottlenecks.length}\n`;
        return csv;
    }

    /**
     * Generate HTML report
     */
    generateHTMLReport(report) {
        return `<!DOCTYPE html>
<html>
<head>
    <title>Analytics Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        h1 { color: #6366f1; }
        .metric { background: #f3f4f6; padding: 15px; margin: 10px 0; border-radius: 8px; }
        .insight { padding: 10px; margin: 10px 0; border-left: 4px solid #f59e0b; background: #fef3c7; }
    </style>
</head>
<body>
    <h1>Diagram Analytics Report</h1>
    <div class="metric">
        <h3>Statistics</h3>
        <p>Shapes: ${report.statistics.diagram.shapes}</p>
        <p>Connections: ${report.statistics.diagram.connections}</p>
        <p>Complexity: ${report.analysis.complexity}/100</p>
    </div>
    <div>
        <h3>Insights</h3>
        ${report.insights.map(i => `<div class="insight">${i.message}</div>`).join('')}
    </div>
</body>
</html>`;
    }
}
