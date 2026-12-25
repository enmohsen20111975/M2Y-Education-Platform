/**
 * Import Module
 * Handles importing diagrams from various formats (Mermaid, JSON, etc.)
 */

import { Utils } from '../core/Utils.js';

export class ImportModule {
    constructor(state) {
        this.state = state;
    }

    // Import from JSON
    importJSON(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            this.state.importState(data);
            Utils.notify('Diagram imported successfully', 'success');
            return true;
        } catch (error) {
            Utils.notify('Invalid JSON format', 'error');
            console.error(error);
            return false;
        }
    }

    // Import from Mermaid syntax
    importMermaid(mermaidText) {
        try {
            this.state.clear();
            const lines = mermaidText.trim().split('\n').filter(line => line.trim());
            
            // Skip first line if it's a diagram type declaration
            let startIndex = 0;
            if (lines[0].includes('graph') || lines[0].includes('flowchart') || lines[0].includes('classDiagram')) {
                startIndex = 1;
            }

            const shapes = {};
            const connections = [];
            let yOffset = 100;
            let xOffset = 100;

            for (let i = startIndex; i < lines.length; i++) {
                const line = lines[i].trim();
                
                // Parse node definitions and connections
                const connectionMatch = line.match(/([A-Za-z0-9_]+)(\[([^\]]+)\])?\s*(-->|->|---|-)\s*([A-Za-z0-9_]+)(\[([^\]]+)\])?/);
                
                if (connectionMatch) {
                    const fromId = connectionMatch[1];
                    const fromLabel = connectionMatch[3] || fromId;
                    const connType = connectionMatch[4];
                    const toId = connectionMatch[5];
                    const toLabel = connectionMatch[7] || toId;

                    // Create shapes if they don't exist
                    if (!shapes[fromId]) {
                        shapes[fromId] = this.createShape(fromId, fromLabel, xOffset, yOffset);
                        xOffset += 200;
                    }
                    if (!shapes[toId]) {
                        shapes[toId] = this.createShape(toId, toLabel, xOffset, yOffset);
                        xOffset += 200;
                        if (xOffset > 800) {
                            xOffset = 100;
                            yOffset += 150;
                        }
                    }

                    // Create connection
                    connections.push({
                        from: shapes[fromId].id,
                        to: shapes[toId].id,
                        arrow: connType.includes('>'),
                        dashed: connType.includes('--')
                    });
                }
            }

            // Add shapes to state
            Object.values(shapes).forEach(shape => {
                this.state.addShape(shape);
            });

            // Add connections to state
            connections.forEach(conn => {
                this.state.addConnection({
                    id: this.state.generateId(),
                    from: conn.from,
                    to: conn.to,
                    stroke: '#000000',
                    lineWidth: 2,
                    style: 'straight',
                    arrow: conn.arrow,
                    dashed: conn.dashed,
                    label: ''
                });
            });

            Utils.notify('Mermaid diagram imported successfully', 'success');
            return true;
        } catch (error) {
            Utils.notify('Failed to parse Mermaid syntax', 'error');
            console.error(error);
            return false;
        }
    }

    // Import from file
    async importFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                const content = e.target.result;
                const extension = file.name.split('.').pop().toLowerCase();
                
                let success = false;
                if (extension === 'json') {
                    success = this.importJSON(content);
                } else if (extension === 'mmd' || extension === 'mermaid') {
                    success = this.importMermaid(content);
                } else {
                    Utils.notify('Unsupported file format', 'error');
                }
                
                resolve(success);
            };
            
            reader.onerror = () => {
                Utils.notify('Failed to read file', 'error');
                reject(reader.error);
            };
            
            reader.readAsText(file);
        });
    }

    // Import from URL
    async importFromURL(url) {
        try {
            const response = await fetch(url);
            if (!response.ok) throw new Error('Network error');
            
            const content = await response.text();
            const extension = url.split('.').pop().toLowerCase();
            
            if (extension === 'json') {
                return this.importJSON(content);
            } else if (extension === 'mmd' || extension === 'mermaid') {
                return this.importMermaid(content);
            } else {
                Utils.notify('Unsupported file format', 'error');
                return false;
            }
        } catch (error) {
            Utils.notify('Failed to load from URL', 'error');
            console.error(error);
            return false;
        }
    }

    // Import from clipboard
    async importFromClipboard() {
        try {
            const text = await navigator.clipboard.readText();
            
            // Try JSON first
            try {
                JSON.parse(text);
                return this.importJSON(text);
            } catch {}
            
            // Try Mermaid
            if (text.includes('-->') || text.includes('graph')) {
                return this.importMermaid(text);
            }
            
            Utils.notify('Clipboard content not recognized', 'error');
            return false;
        } catch (error) {
            Utils.notify('Failed to read clipboard', 'error');
            console.error(error);
            return false;
        }
    }

    // Helper: Create shape from Mermaid node
    createShape(id, label, x, y) {
        // Detect shape type from label syntax
        let type = 'rect';
        let text = label;

        if (label.startsWith('((') && label.endsWith('))')) {
            type = 'circle';
            text = label.slice(2, -2);
        } else if (label.startsWith('{') && label.endsWith('}')) {
            type = 'diamond';
            text = label.slice(1, -1);
        } else if (label.startsWith('[') && label.endsWith(']')) {
            type = 'rect';
            text = label.slice(1, -1);
        } else if (label.startsWith('(') && label.endsWith(')')) {
            type = 'terminator';
            text = label.slice(1, -1);
        }

        return {
            id: this.state.generateId(),
            type: type,
            x: x,
            y: y,
            w: 120,
            h: 60,
            fill: '#ffffff',
            stroke: '#000000',
            lineWidth: 2,
            text: text,
            textColor: '#000000',
            fontSize: 14,
            fontFamily: 'Arial',
            rotation: 0
        };
    }

    // Load example template
    loadExample(exampleName) {
        const examples = {
            'simple-flowchart': {
                shapes: [
                    { id: 's1', type: 'terminator', x: 350, y: 50, w: 120, h: 60, text: 'Start', fill: '#10b981', stroke: '#059669', textColor: '#fff' },
                    { id: 's2', type: 'rect', x: 350, y: 150, w: 120, h: 60, text: 'Process', fill: '#3b82f6', stroke: '#2563eb', textColor: '#fff' },
                    { id: 's3', type: 'diamond', x: 330, y: 250, w: 160, h: 100, text: 'Decision?', fill: '#f59e0b', stroke: '#d97706', textColor: '#fff' },
                    { id: 's4', type: 'rect', x: 200, y: 400, w: 120, h: 60, text: 'Process A', fill: '#3b82f6', stroke: '#2563eb', textColor: '#fff' },
                    { id: 's5', type: 'rect', x: 500, y: 400, w: 120, h: 60, text: 'Process B', fill: '#3b82f6', stroke: '#2563eb', textColor: '#fff' },
                    { id: 's6', type: 'terminator', x: 350, y: 550, w: 120, h: 60, text: 'End', fill: '#ef4444', stroke: '#dc2626', textColor: '#fff' }
                ],
                connections: [
                    { from: 's1', to: 's2' },
                    { from: 's2', to: 's3' },
                    { from: 's3', to: 's4', label: 'Yes' },
                    { from: 's3', to: 's5', label: 'No' },
                    { from: 's4', to: 's6' },
                    { from: 's5', to: 's6' }
                ]
            },
            'mind-map': {
                shapes: [
                    { id: 'm1', type: 'circle', x: 350, y: 250, w: 150, h: 150, text: 'Main Idea', fill: '#6366f1', stroke: '#4f46e5', textColor: '#fff' },
                    { id: 'm2', type: 'rect', x: 150, y: 100, w: 120, h: 60, text: 'Branch 1', fill: '#10b981', stroke: '#059669', textColor: '#fff' },
                    { id: 'm3', type: 'rect', x: 550, y: 100, w: 120, h: 60, text: 'Branch 2', fill: '#f59e0b', stroke: '#d97706', textColor: '#fff' },
                    { id: 'm4', type: 'rect', x: 150, y: 400, w: 120, h: 60, text: 'Branch 3', fill: '#ef4444', stroke: '#dc2626', textColor: '#fff' },
                    { id: 'm5', type: 'rect', x: 550, y: 400, w: 120, h: 60, text: 'Branch 4', fill: '#8b5cf6', stroke: '#7c3aed', textColor: '#fff' }
                ],
                connections: [
                    { from: 'm1', to: 'm2' },
                    { from: 'm1', to: 'm3' },
                    { from: 'm1', to: 'm4' },
                    { from: 'm1', to: 'm5' }
                ]
            }
        };

        const example = examples[exampleName];
        if (!example) {
            Utils.notify('Example not found', 'error');
            return false;
        }

        this.state.clear();
        
        example.shapes.forEach(shapeData => {
            this.state.addShape({
                ...shapeData,
                lineWidth: 2,
                fontSize: 14,
                fontFamily: 'Arial',
                rotation: 0
            });
        });

        example.connections.forEach(connData => {
            this.state.addConnection({
                id: this.state.generateId(),
                from: connData.from,
                to: connData.to,
                stroke: '#000000',
                lineWidth: 2,
                style: 'straight',
                arrow: true,
                dashed: false,
                label: connData.label || ''
            });
        });

        Utils.notify(`Example "${exampleName}" loaded`, 'success');
        return true;
    }
}
