/**
 * Template Library Module
 * Provides pre-built templates and quick-start options for common diagram types
 * Helps users get started quickly with industry-standard patterns
 */

import { Utils } from '../core/Utils.js';

export class TemplateLibraryModule {
    constructor(state) {
        this.state = state;
        this.templates = this.initializeTemplates();
        this.userTemplates = new Map();
    }

    /**
     * Initialize built-in templates
     */
    initializeTemplates() {
        return {
            engineering: {
                softwareArchitecture: {
                    name: 'Software Architecture - Microservices',
                    description: 'Modern microservices architecture template',
                    category: 'engineering',
                    shapes: [
                        { type: 'rectangle', x: 100, y: 50, width: 120, height: 60, text: 'API Gateway', style: { fill: '#6366f1' } },
                        { type: 'rectangle', x: 50, y: 150, width: 100, height: 60, text: 'Auth Service', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 180, y: 150, width: 100, height: 60, text: 'User Service', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 310, y: 150, width: 100, height: 60, text: 'Order Service', style: { fill: '#8b5cf6' } },
                        { type: 'database', x: 50, y: 250, width: 100, height: 60, text: 'Auth DB', style: { fill: '#10b981' } },
                        { type: 'database', x: 180, y: 250, width: 100, height: 60, text: 'User DB', style: { fill: '#10b981' } },
                        { type: 'database', x: 310, y: 250, width: 100, height: 60, text: 'Order DB', style: { fill: '#10b981' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 0, to: 2 }, { from: 0, to: 3 },
                        { from: 1, to: 4 }, { from: 2, to: 5 }, { from: 3, to: 6 }
                    ]
                },
                cicdPipeline: {
                    name: 'CI/CD Pipeline',
                    description: 'Continuous integration and deployment workflow',
                    category: 'engineering',
                    shapes: [
                        { type: 'rectangle', x: 50, y: 100, width: 100, height: 50, text: 'Code Commit', style: { fill: '#3b82f6' } },
                        { type: 'rectangle', x: 180, y: 100, width: 100, height: 50, text: 'Build', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 310, y: 100, width: 100, height: 50, text: 'Test', style: { fill: '#ec4899' } },
                        { type: 'diamond', x: 440, y: 95, width: 80, height: 60, text: 'Pass?', style: { fill: '#f59e0b' } },
                        { type: 'rectangle', x: 550, y: 100, width: 100, height: 50, text: 'Deploy Stage', style: { fill: '#10b981' } },
                        { type: 'rectangle', x: 680, y: 100, width: 100, height: 50, text: 'Deploy Prod', style: { fill: '#059669' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
                        { from: 3, to: 4, label: 'Yes' }, { from: 4, to: 5 }
                    ]
                },
                dataEngineering: {
                    name: 'Data Engineering Pipeline',
                    description: 'ETL pipeline architecture',
                    category: 'engineering',
                    shapes: [
                        { type: 'cylinder', x: 50, y: 100, width: 100, height: 60, text: 'Data Sources', style: { fill: '#3b82f6' } },
                        { type: 'rectangle', x: 180, y: 100, width: 100, height: 60, text: 'Extract', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 310, y: 100, width: 100, height: 60, text: 'Transform', style: { fill: '#ec4899' } },
                        { type: 'rectangle', x: 440, y: 100, width: 100, height: 60, text: 'Load', style: { fill: '#f59e0b' } },
                        { type: 'database', x: 570, y: 100, width: 100, height: 60, text: 'Data Warehouse', style: { fill: '#10b981' } },
                        { type: 'rectangle', x: 700, y: 100, width: 100, height: 60, text: 'Analytics', style: { fill: '#06b6d4' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
                        { from: 3, to: 4 }, { from: 4, to: 5 }
                    ]
                }
            },
            dataAnalysis: {
                mlWorkflow: {
                    name: 'Machine Learning Workflow',
                    description: 'End-to-end ML pipeline',
                    category: 'data-analysis',
                    shapes: [
                        { type: 'rectangle', x: 50, y: 100, width: 100, height: 60, text: 'Data Collection', style: { fill: '#3b82f6' } },
                        { type: 'rectangle', x: 180, y: 100, width: 100, height: 60, text: 'Preprocessing', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 310, y: 100, width: 100, height: 60, text: 'Feature Eng.', style: { fill: '#ec4899' } },
                        { type: 'rectangle', x: 440, y: 100, width: 100, height: 60, text: 'Model Training', style: { fill: '#f59e0b' } },
                        { type: 'rectangle', x: 570, y: 100, width: 100, height: 60, text: 'Validation', style: { fill: '#10b981' } },
                        { type: 'rectangle', x: 700, y: 100, width: 100, height: 60, text: 'Deployment', style: { fill: '#06b6d4' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
                        { from: 3, to: 4 }, { from: 4, to: 5 }
                    ]
                },
                dataVisualization: {
                    name: 'Data Analysis Dashboard',
                    description: 'Dashboard layout template',
                    category: 'data-analysis',
                    shapes: [
                        { type: 'rectangle', x: 50, y: 50, width: 200, height: 100, text: 'KPI Summary', style: { fill: '#6366f1' } },
                        { type: 'rectangle', x: 280, y: 50, width: 200, height: 100, text: 'Trend Chart', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 50, y: 180, width: 200, height: 120, text: 'Distribution', style: { fill: '#ec4899' } },
                        { type: 'rectangle', x: 280, y: 180, width: 200, height: 120, text: 'Comparison', style: { fill: '#10b981' } },
                        { type: 'rectangle', x: 50, y: 330, width: 430, height: 80, text: 'Detailed Table', style: { fill: '#06b6d4' } }
                    ],
                    connections: []
                },
                abTest: {
                    name: 'A/B Testing Flow',
                    description: 'Experiment design template',
                    category: 'data-analysis',
                    shapes: [
                        { type: 'rectangle', x: 100, y: 50, width: 120, height: 60, text: 'User Traffic', style: { fill: '#3b82f6' } },
                        { type: 'diamond', x: 110, y: 140, width: 100, height: 60, text: 'Split 50/50', style: { fill: '#f59e0b' } },
                        { type: 'rectangle', x: 50, y: 230, width: 100, height: 60, text: 'Variant A', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 180, y: 230, width: 100, height: 60, text: 'Variant B', style: { fill: '#ec4899' } },
                        { type: 'rectangle', x: 50, y: 320, width: 100, height: 60, text: 'Metrics A', style: { fill: '#10b981' } },
                        { type: 'rectangle', x: 180, y: 320, width: 100, height: 60, text: 'Metrics B', style: { fill: '#10b981' } },
                        { type: 'rectangle', x: 100, y: 410, width: 120, height: 60, text: 'Analysis', style: { fill: '#06b6d4' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 1, to: 3 },
                        { from: 2, to: 4 }, { from: 3, to: 5 }, { from: 4, to: 6 }, { from: 5, to: 6 }
                    ]
                }
            },
            business: {
                agileScrum: {
                    name: 'Agile Scrum Process',
                    description: 'Scrum workflow template',
                    category: 'business',
                    shapes: [
                        { type: 'rectangle', x: 50, y: 100, width: 100, height: 60, text: 'Product Backlog', style: { fill: '#3b82f6' } },
                        { type: 'rectangle', x: 180, y: 100, width: 100, height: 60, text: 'Sprint Planning', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 310, y: 100, width: 100, height: 60, text: 'Daily Standup', style: { fill: '#ec4899' } },
                        { type: 'rectangle', x: 440, y: 100, width: 100, height: 60, text: 'Development', style: { fill: '#f59e0b' } },
                        { type: 'rectangle', x: 570, y: 100, width: 100, height: 60, text: 'Sprint Review', style: { fill: '#10b981' } },
                        { type: 'rectangle', x: 700, y: 100, width: 100, height: 60, text: 'Retrospective', style: { fill: '#06b6d4' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
                        { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 5, to: 0 }
                    ]
                },
                decisionTree: {
                    name: 'Decision Making Process',
                    description: 'Business decision framework',
                    category: 'business',
                    shapes: [
                        { type: 'rectangle', x: 150, y: 50, width: 120, height: 60, text: 'Problem Definition', style: { fill: '#3b82f6' } },
                        { type: 'diamond', x: 160, y: 140, width: 100, height: 60, text: 'Critical?', style: { fill: '#f59e0b' } },
                        { type: 'rectangle', x: 50, y: 230, width: 100, height: 60, text: 'Quick Decision', style: { fill: '#10b981' } },
                        { type: 'rectangle', x: 180, y: 230, width: 120, height: 60, text: 'Analyze Options', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 180, y: 320, width: 120, height: 60, text: 'Stakeholder Review', style: { fill: '#ec4899' } },
                        { type: 'rectangle', x: 150, y: 410, width: 120, height: 60, text: 'Implementation', style: { fill: '#10b981' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 1, to: 2, label: 'No' }, { from: 1, to: 3, label: 'Yes' },
                        { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 2, to: 5 }
                    ]
                },
                customerJourney: {
                    name: 'Customer Journey Map',
                    description: 'User experience flow',
                    category: 'business',
                    shapes: [
                        { type: 'circle', x: 50, y: 100, width: 80, height: 80, text: 'Awareness', style: { fill: '#3b82f6' } },
                        { type: 'circle', x: 160, y: 100, width: 80, height: 80, text: 'Interest', style: { fill: '#8b5cf6' } },
                        { type: 'circle', x: 270, y: 100, width: 80, height: 80, text: 'Consideration', style: { fill: '#ec4899' } },
                        { type: 'circle', x: 380, y: 100, width: 80, height: 80, text: 'Purchase', style: { fill: '#f59e0b' } },
                        { type: 'circle', x: 490, y: 100, width: 80, height: 80, text: 'Retention', style: { fill: '#10b981' } },
                        { type: 'circle', x: 600, y: 100, width: 80, height: 80, text: 'Advocacy', style: { fill: '#06b6d4' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 },
                        { from: 3, to: 4 }, { from: 4, to: 5 }
                    ]
                }
            },
            network: {
                cloudArchitecture: {
                    name: 'Cloud Infrastructure',
                    description: 'AWS/Azure cloud setup',
                    category: 'network',
                    shapes: [
                        { type: 'cloud', x: 150, y: 50, width: 120, height: 80, text: 'Internet', style: { fill: '#06b6d4' } },
                        { type: 'rectangle', x: 160, y: 160, width: 100, height: 60, text: 'Load Balancer', style: { fill: '#6366f1' } },
                        { type: 'rectangle', x: 50, y: 250, width: 100, height: 60, text: 'Web Server 1', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 180, y: 250, width: 100, height: 60, text: 'Web Server 2', style: { fill: '#8b5cf6' } },
                        { type: 'rectangle', x: 310, y: 250, width: 100, height: 60, text: 'App Server', style: { fill: '#ec4899' } },
                        { type: 'database', x: 180, y: 340, width: 100, height: 60, text: 'Database', style: { fill: '#10b981' } },
                        { type: 'cylinder', x: 310, y: 340, width: 100, height: 60, text: 'Cache', style: { fill: '#f59e0b' } }
                    ],
                    connections: [
                        { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 1, to: 3 },
                        { from: 2, to: 4 }, { from: 3, to: 4 }, { from: 4, to: 5 }, { from: 4, to: 6 }
                    ]
                }
            }
        };
    }

    /**
     * Apply template to current diagram
     */
    applyTemplate(category, templateName) {
        if (!this.templates[category] || !this.templates[category][templateName]) {
            Utils.notify('Template not found', 'error');
            return false;
        }

        const template = this.templates[category][templateName];
        
        // Clear current diagram
        this.state.shapes = [];
        this.state.connections = [];
        
        // Add shapes with unique IDs
        const idMapping = new Map();
        template.shapes.forEach((shape, index) => {
            const newShape = { ...shape, id: Utils.generateId() };
            idMapping.set(index, newShape.id);
            this.state.shapes.push(newShape);
        });
        
        // Add connections with mapped IDs
        template.connections.forEach(conn => {
            this.state.connections.push({
                id: Utils.generateId(),
                from: idMapping.get(conn.from),
                to: idMapping.get(conn.to),
                label: conn.label || ''
            });
        });
        
        Utils.notify(`Applied template: ${template.name}`, 'success');
        return true;
    }

    /**
     * Save current diagram as template
     */
    saveAsTemplate(name, description, category = 'custom') {
        const template = {
            name,
            description,
            category,
            shapes: JSON.parse(JSON.stringify(this.state.shapes)),
            connections: JSON.parse(JSON.stringify(this.state.connections)),
            createdAt: new Date().toISOString()
        };
        
        this.userTemplates.set(name, template);
        
        // Save to localStorage
        this.saveUserTemplates();
        
        Utils.notify(`Template "${name}" saved`, 'success');
        return template;
    }

    /**
     * Get all available templates
     */
    getAllTemplates() {
        const allTemplates = [];
        
        // Built-in templates
        Object.keys(this.templates).forEach(category => {
            Object.keys(this.templates[category]).forEach(key => {
                allTemplates.push({
                    ...this.templates[category][key],
                    category,
                    key,
                    isBuiltIn: true
                });
            });
        });
        
        // User templates
        this.userTemplates.forEach((template, key) => {
            allTemplates.push({
                ...template,
                key,
                isBuiltIn: false
            });
        });
        
        return allTemplates;
    }

    /**
     * Search templates
     */
    searchTemplates(query) {
        const allTemplates = this.getAllTemplates();
        const lowerQuery = query.toLowerCase();
        
        return allTemplates.filter(t => 
            t.name.toLowerCase().includes(lowerQuery) ||
            t.description.toLowerCase().includes(lowerQuery) ||
            t.category.toLowerCase().includes(lowerQuery)
        );
    }

    /**
     * Delete user template
     */
    deleteTemplate(name) {
        if (this.userTemplates.has(name)) {
            this.userTemplates.delete(name);
            this.saveUserTemplates();
            Utils.notify(`Template "${name}" deleted`, 'success');
            return true;
        }
        return false;
    }

    /**
     * Save user templates to localStorage
     */
    saveUserTemplates() {
        try {
            const templates = Array.from(this.userTemplates.entries());
            localStorage.setItem('diagramTemplates', JSON.stringify(templates));
        } catch (e) {
            console.error('Failed to save templates:', e);
        }
    }

    /**
     * Load user templates from localStorage
     */
    loadUserTemplates() {
        try {
            const saved = localStorage.getItem('diagramTemplates');
            if (saved) {
                const templates = JSON.parse(saved);
                this.userTemplates = new Map(templates);
            }
        } catch (e) {
            console.error('Failed to load templates:', e);
        }
    }

    /**
     * Export templates
     */
    exportTemplates() {
        const templates = Array.from(this.userTemplates.entries());
        Utils.downloadFile(
            JSON.stringify(templates, null, 2),
            'diagram-templates.json',
            'application/json'
        );
        Utils.notify('Templates exported', 'success');
    }

    /**
     * Import templates
     */
    importTemplates(jsonData) {
        try {
            const templates = JSON.parse(jsonData);
            templates.forEach(([name, template]) => {
                this.userTemplates.set(name, template);
            });
            this.saveUserTemplates();
            Utils.notify(`Imported ${templates.length} templates`, 'success');
            return true;
        } catch (e) {
            Utils.notify('Failed to import templates', 'error');
            return false;
        }
    }
}
