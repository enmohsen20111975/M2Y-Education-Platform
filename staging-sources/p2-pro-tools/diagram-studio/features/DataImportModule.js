/**
 * Data Import Module
 * Import data from various formats (CSV, Excel, JSON, API) and convert to diagrams
 * Enables data-driven diagram creation for analysts
 */

import { Utils } from '../core/Utils.js';

export class DataImportModule {
    constructor(state) {
        this.state = state;
        this.supportedFormats = ['csv', 'json', 'excel', 'xml', 'yaml'];
    }

    /**
     * Import from CSV file
     */
    async importCSV(fileContent, options = {}) {
        const {
            delimiter = ',',
            hasHeader = true,
            diagramType = 'flowchart',
            nodeColumn = 0,
            connectionFromColumn = null,
            connectionToColumn = null
        } = options;

        try {
            const rows = this.parseCSV(fileContent, delimiter);
            
            if (rows.length === 0) {
                Utils.notify('Empty CSV file', 'error');
                return false;
            }

            const headers = hasHeader ? rows[0] : null;
            const dataRows = hasHeader ? rows.slice(1) : rows;

            // Create shapes from rows
            if (connectionFromColumn === null || connectionToColumn === null) {
                // Simple list to shapes
                this.createShapesFromList(dataRows, nodeColumn, diagramType);
            } else {
                // Relational data with connections
                this.createShapesWithConnections(
                    dataRows,
                    connectionFromColumn,
                    connectionToColumn,
                    diagramType
                );
            }

            Utils.notify(`Imported ${dataRows.length} items from CSV`, 'success');
            return true;
        } catch (e) {
            Utils.notify(`CSV import failed: ${e.message}`, 'error');
            return false;
        }
    }

    /**
     * Import from JSON data
     */
    async importJSON(jsonContent, options = {}) {
        const {
            nodeKey = 'name',
            childrenKey = 'children',
            diagramType = 'flowchart',
            hierarchical = false
        } = options;

        try {
            const data = typeof jsonContent === 'string' 
                ? JSON.parse(jsonContent) 
                : jsonContent;

            if (Array.isArray(data)) {
                // Flat array of objects
                this.createShapesFromArray(data, nodeKey, diagramType);
            } else if (hierarchical && data[childrenKey]) {
                // Hierarchical data
                this.createHierarchicalDiagram(data, nodeKey, childrenKey, diagramType);
            } else {
                // Single object
                this.createShapeFromObject(data, diagramType);
            }

            Utils.notify('JSON data imported successfully', 'success');
            return true;
        } catch (e) {
            Utils.notify(`JSON import failed: ${e.message}`, 'error');
            return false;
        }
    }

    /**
     * Import from Excel-like data (requires parsing library in production)
     */
    async importExcelData(worksheetData, options = {}) {
        const {
            sheetName = 'Sheet1',
            hasHeader = true,
            diagramType = 'flowchart'
        } = options;

        try {
            // Assume worksheetData is already parsed array of arrays
            if (!Array.isArray(worksheetData) || worksheetData.length === 0) {
                Utils.notify('Invalid Excel data', 'error');
                return false;
            }

            const headers = hasHeader ? worksheetData[0] : null;
            const dataRows = hasHeader ? worksheetData.slice(1) : worksheetData;

            this.createShapesFromList(dataRows, 0, diagramType);

            Utils.notify(`Imported ${dataRows.length} rows from Excel`, 'success');
            return true;
        } catch (e) {
            Utils.notify(`Excel import failed: ${e.message}`, 'error');
            return false;
        }
    }

    /**
     * Import from API endpoint
     */
    async importFromAPI(apiUrl, options = {}) {
        const {
            method = 'GET',
            headers = {},
            nodeKey = 'name',
            diagramType = 'flowchart'
        } = options;

        try {
            const response = await fetch(apiUrl, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...headers
                }
            });

            if (!response.ok) {
                throw new Error(`API request failed: ${response.statusText}`);
            }

            const data = await response.json();
            await this.importJSON(data, { nodeKey, diagramType });

            Utils.notify('Data imported from API', 'success');
            return true;
        } catch (e) {
            Utils.notify(`API import failed: ${e.message}`, 'error');
            return false;
        }
    }

    /**
     * Import database schema visualization
     */
    importDatabaseSchema(schemaData, options = {}) {
        const { showRelationships = true } = options;

        try {
            this.state.shapes = [];
            this.state.connections = [];

            const tableMap = new Map();
            let yOffset = 50;

            // Create table shapes
            schemaData.tables.forEach((table, index) => {
                const shape = {
                    id: Utils.generateId(),
                    type: 'database',
                    x: 50 + (index % 3) * 250,
                    y: yOffset + Math.floor(index / 3) * 200,
                    width: 200,
                    height: 60 + (table.columns?.length || 0) * 20,
                    text: table.name,
                    metadata: {
                        columns: table.columns || [],
                        primaryKey: table.primaryKey || 'id'
                    },
                    style: { fill: '#10b981' }
                };

                this.state.shapes.push(shape);
                tableMap.set(table.name, shape.id);
            });

            // Create relationships
            if (showRelationships && schemaData.relationships) {
                schemaData.relationships.forEach(rel => {
                    const fromId = tableMap.get(rel.from);
                    const toId = tableMap.get(rel.to);

                    if (fromId && toId) {
                        this.state.connections.push({
                            id: Utils.generateId(),
                            from: fromId,
                            to: toId,
                            label: rel.type || 'FK',
                            style: { strokeStyle: '#6366f1' }
                        });
                    }
                });
            }

            Utils.notify(`Imported ${schemaData.tables.length} tables`, 'success');
            return true;
        } catch (e) {
            Utils.notify(`Schema import failed: ${e.message}`, 'error');
            return false;
        }
    }

    /**
     * Import process mining data (event logs)
     */
    importProcessMining(eventLog, options = {}) {
        const {
            caseIdField = 'caseId',
            activityField = 'activity',
            timestampField = 'timestamp'
        } = options;

        try {
            // Group events by case
            const cases = new Map();
            
            eventLog.forEach(event => {
                const caseId = event[caseIdField];
                if (!cases.has(caseId)) {
                    cases.set(caseId, []);
                }
                cases.get(caseId).push(event);
            });

            // Extract process flow
            const activities = new Set();
            const transitions = new Map();

            cases.forEach(events => {
                events.sort((a, b) => 
                    new Date(a[timestampField]) - new Date(b[timestampField])
                );

                events.forEach((event, index) => {
                    const activity = event[activityField];
                    activities.add(activity);

                    if (index < events.length - 1) {
                        const nextActivity = events[index + 1][activityField];
                        const key = `${activity}->${nextActivity}`;
                        transitions.set(key, (transitions.get(key) || 0) + 1);
                    }
                });
            });

            // Create diagram
            this.createProcessDiagram(Array.from(activities), transitions);

            Utils.notify('Process mining data imported', 'success');
            return true;
        } catch (e) {
            Utils.notify(`Process mining import failed: ${e.message}`, 'error');
            return false;
        }
    }

    /**
     * Create shapes from simple list
     */
    createShapesFromList(dataRows, columnIndex, diagramType) {
        this.state.shapes = [];
        
        dataRows.forEach((row, index) => {
            const text = Array.isArray(row) ? row[columnIndex] : row;
            
            this.state.shapes.push({
                id: Utils.generateId(),
                type: this.getShapeType(diagramType),
                x: 100 + (index % 5) * 150,
                y: 100 + Math.floor(index / 5) * 100,
                width: 120,
                height: 60,
                text: String(text || `Item ${index + 1}`),
                style: { fill: this.getColorByIndex(index) }
            });
        });
    }

    /**
     * Create shapes with connections from relational data
     */
    createShapesWithConnections(dataRows, fromCol, toCol, diagramType) {
        this.state.shapes = [];
        this.state.connections = [];
        
        const nodeMap = new Map();
        const nodes = new Set();

        // Collect all unique nodes
        dataRows.forEach(row => {
            nodes.add(row[fromCol]);
            nodes.add(row[toCol]);
        });

        // Create shapes
        Array.from(nodes).forEach((nodeName, index) => {
            const shapeId = Utils.generateId();
            
            this.state.shapes.push({
                id: shapeId,
                type: this.getShapeType(diagramType),
                x: 100 + (index % 4) * 200,
                y: 100 + Math.floor(index / 4) * 150,
                width: 120,
                height: 60,
                text: String(nodeName),
                style: { fill: this.getColorByIndex(index) }
            });

            nodeMap.set(nodeName, shapeId);
        });

        // Create connections
        dataRows.forEach(row => {
            const fromId = nodeMap.get(row[fromCol]);
            const toId = nodeMap.get(row[toCol]);

            if (fromId && toId && fromId !== toId) {
                this.state.connections.push({
                    id: Utils.generateId(),
                    from: fromId,
                    to: toId,
                    label: row[2] || ''
                });
            }
        });
    }

    /**
     * Create shapes from array of objects
     */
    createShapesFromArray(dataArray, nodeKey, diagramType) {
        this.state.shapes = [];

        dataArray.forEach((obj, index) => {
            const text = obj[nodeKey] || `Item ${index + 1}`;
            
            this.state.shapes.push({
                id: Utils.generateId(),
                type: this.getShapeType(diagramType),
                x: 100 + (index % 5) * 150,
                y: 100 + Math.floor(index / 5) * 100,
                width: 120,
                height: 60,
                text: String(text),
                metadata: obj,
                style: { fill: this.getColorByIndex(index) }
            });
        });
    }

    /**
     * Create hierarchical diagram from nested data
     */
    createHierarchicalDiagram(data, nodeKey, childrenKey, diagramType, level = 0, xOffset = 100, yOffset = 50) {
        const shapeId = Utils.generateId();
        
        const shape = {
            id: shapeId,
            type: this.getShapeType(diagramType),
            x: xOffset + level * 50,
            y: yOffset,
            width: 120,
            height: 60,
            text: String(data[nodeKey] || 'Node'),
            style: { fill: this.getColorByIndex(level) }
        };

        this.state.shapes.push(shape);

        if (data[childrenKey] && Array.isArray(data[childrenKey])) {
            data[childrenKey].forEach((child, index) => {
                const childId = this.createHierarchicalDiagram(
                    child,
                    nodeKey,
                    childrenKey,
                    diagramType,
                    level + 1,
                    xOffset + index * 150,
                    yOffset + 120
                );

                this.state.connections.push({
                    id: Utils.generateId(),
                    from: shapeId,
                    to: childId
                });
            });
        }

        return shapeId;
    }

    /**
     * Create single shape from object
     */
    createShapeFromObject(obj, diagramType) {
        const text = obj.name || obj.title || obj.label || 'Object';
        
        this.state.shapes.push({
            id: Utils.generateId(),
            type: this.getShapeType(diagramType),
            x: 200,
            y: 150,
            width: 150,
            height: 80,
            text: String(text),
            metadata: obj,
            style: { fill: '#6366f1' }
        });
    }

    /**
     * Create process diagram from activities and transitions
     */
    createProcessDiagram(activities, transitions) {
        this.state.shapes = [];
        this.state.connections = [];
        
        const nodeMap = new Map();

        activities.forEach((activity, index) => {
            const shapeId = Utils.generateId();
            
            this.state.shapes.push({
                id: shapeId,
                type: 'rectangle',
                x: 100 + (index % 4) * 200,
                y: 100 + Math.floor(index / 4) * 150,
                width: 140,
                height: 60,
                text: activity,
                style: { fill: this.getColorByIndex(index) }
            });

            nodeMap.set(activity, shapeId);
        });

        transitions.forEach((count, key) => {
            const [from, to] = key.split('->');
            const fromId = nodeMap.get(from);
            const toId = nodeMap.get(to);

            if (fromId && toId) {
                this.state.connections.push({
                    id: Utils.generateId(),
                    from: fromId,
                    to: toId,
                    label: `${count}x`,
                    metadata: { frequency: count }
                });
            }
        });
    }

    /**
     * Parse CSV content
     */
    parseCSV(content, delimiter = ',') {
        const lines = content.split('\n').filter(line => line.trim());
        return lines.map(line => {
            // Simple CSV parsing (for production, use proper CSV library)
            return line.split(delimiter).map(cell => cell.trim().replace(/^["']|["']$/g, ''));
        });
    }

    /**
     * Get shape type based on diagram type
     */
    getShapeType(diagramType) {
        const typeMap = {
            flowchart: 'rectangle',
            mindmap: 'ellipse',
            uml: 'class',
            network: 'cloud',
            er: 'database',
            orgchart: 'rectangle',
            bpmn: 'rectangle'
        };
        return typeMap[diagramType] || 'rectangle';
    }

    /**
     * Get color by index
     */
    getColorByIndex(index) {
        const colors = [
            '#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981',
            '#3b82f6', '#06b6d4', '#84cc16', '#f97316', '#ef4444'
        ];
        return colors[index % colors.length];
    }

    /**
     * Export mapping configuration
     */
    exportMappingConfig(config) {
        Utils.downloadFile(
            JSON.stringify(config, null, 2),
            'import-config.json',
            'application/json'
        );
        Utils.notify('Import configuration exported', 'success');
    }

    /**
     * Generate sample CSV template
     */
    generateSampleCSV(type = 'simple') {
        let csv = '';
        
        if (type === 'simple') {
            csv = 'Name\nTask 1\nTask 2\nTask 3\n';
        } else if (type === 'relational') {
            csv = 'From,To,Label\nStart,Process,\nProcess,Decision,\nDecision,End,Yes\n';
        } else if (type === 'hierarchical') {
            csv = 'Parent,Child,Level\nRoot,Child1,1\nRoot,Child2,1\nChild1,GrandChild1,2\n';
        }

        Utils.downloadFile(csv, `sample-${type}.csv`, 'text/csv');
        Utils.notify('Sample CSV downloaded', 'success');
    }

    /**
     * Generate sample JSON template
     */
    generateSampleJSON(type = 'flat') {
        let json = {};
        
        if (type === 'flat') {
            json = [
                { name: 'Item 1', type: 'A' },
                { name: 'Item 2', type: 'B' },
                { name: 'Item 3', type: 'A' }
            ];
        } else if (type === 'hierarchical') {
            json = {
                name: 'Root',
                children: [
                    {
                        name: 'Child 1',
                        children: [
                            { name: 'Grandchild 1' }
                        ]
                    },
                    { name: 'Child 2' }
                ]
            };
        } else if (type === 'database') {
            json = {
                tables: [
                    {
                        name: 'users',
                        columns: ['id', 'name', 'email'],
                        primaryKey: 'id'
                    },
                    {
                        name: 'orders',
                        columns: ['id', 'user_id', 'total'],
                        primaryKey: 'id'
                    }
                ],
                relationships: [
                    { from: 'orders', to: 'users', type: 'FK' }
                ]
            };
        }

        Utils.downloadFile(
            JSON.stringify(json, null, 2),
            `sample-${type}.json`,
            'application/json'
        );
        Utils.notify('Sample JSON downloaded', 'success');
    }
}
