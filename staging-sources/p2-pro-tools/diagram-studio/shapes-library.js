/**
 * Smart Diagram Studio - Shape Library
 * Comprehensive collection of standard shapes for all diagram types
 * Version: 1.0.0
 */

const ShapeLibrary = {
    
    // ===========================
    // FLOWCHART SHAPES
    // ===========================
    flowchart: {
        category: 'Flowchart',
        description: 'Process flows and decision trees',
        shapes: {
            process: {
                type: 'rect',
                label: 'Process',
                icon: 'fa-square',
                defaultSize: { w: 120, h: 60 },
                description: 'General processing step',
                draw: 'drawRect'
            },
            decision: {
                type: 'diamond',
                label: 'Decision',
                icon: 'fa-gem',
                defaultSize: { w: 120, h: 80 },
                description: 'Conditional branching point',
                draw: 'drawDiamond'
            },
            terminator: {
                type: 'terminator',
                label: 'Start/End',
                icon: 'fa-capsules',
                defaultSize: { w: 120, h: 60 },
                description: 'Process start or end point',
                draw: 'drawTerminator'
            },
            inputOutput: {
                type: 'parallelogram',
                label: 'Input/Output',
                icon: 'fa-vector-square',
                defaultSize: { w: 120, h: 60 },
                description: 'Data input or output operation',
                draw: 'drawParallelogram'
            },
            connector: {
                type: 'circle',
                label: 'Connector',
                icon: 'fa-circle',
                defaultSize: { w: 40, h: 40 },
                description: 'Flow connector point',
                draw: 'drawCircle'
            },
            document: {
                type: 'rect',
                label: 'Document',
                icon: 'fa-file',
                defaultSize: { w: 120, h: 80 },
                description: 'Document or report',
                draw: 'drawRect'
            }
        }
    },

    // ===========================
    // MIND MAP SHAPES
    // ===========================
    mindmap: {
        category: 'Mind Map',
        description: 'Brainstorming and idea organization',
        shapes: {
            centralIdea: {
                type: 'circle',
                label: 'Central Idea',
                icon: 'fa-circle',
                defaultSize: { w: 150, h: 150 },
                description: 'Main concept',
                draw: 'drawCircle',
                style: { stroke: '#6366f1', lineWidth: 4 }
            },
            mainBranch: {
                type: 'rect',
                label: 'Main Branch',
                icon: 'fa-square',
                defaultSize: { w: 120, h: 60 },
                description: 'Primary topic',
                draw: 'drawRect',
                style: { stroke: '#10b981', lineWidth: 3 }
            },
            subBranch: {
                type: 'rect',
                label: 'Sub Branch',
                icon: 'fa-square',
                defaultSize: { w: 100, h: 50 },
                description: 'Secondary topic',
                draw: 'drawRect',
                style: { stroke: '#f59e0b', lineWidth: 2 }
            }
        }
    },

    // ===========================
    // UML SHAPES
    // ===========================
    uml: {
        category: 'UML Diagram',
        description: 'Software architecture modeling',
        shapes: {
            class: {
                type: 'class',
                label: 'Class',
                icon: 'fa-table',
                defaultSize: { w: 150, h: 120 },
                description: 'Class with attributes and methods',
                draw: 'drawClassBox',
                sections: 3
            },
            interface: {
                type: 'class',
                label: 'Interface',
                icon: 'fa-plug',
                defaultSize: { w: 150, h: 100 },
                description: 'Interface definition',
                draw: 'drawClassBox',
                style: { stroke: '#8b5cf6', lineStyle: 'dashed' }
            },
            actor: {
                type: 'actor',
                label: 'Actor',
                icon: 'fa-user',
                defaultSize: { w: 50, h: 100 },
                description: 'System user or external entity',
                draw: 'drawActor'
            },
            useCase: {
                type: 'usecase',
                label: 'Use Case',
                icon: 'fa-circle',
                defaultSize: { w: 140, h: 80 },
                description: 'System functionality',
                draw: 'drawEllipse'
            },
            component: {
                type: 'rect',
                label: 'Component',
                icon: 'fa-cube',
                defaultSize: { w: 120, h: 80 },
                description: 'System component',
                draw: 'drawRect',
                style: { stroke: '#06b6d4', lineWidth: 2 }
            },
            package: {
                type: 'rect',
                label: 'Package',
                icon: 'fa-folder',
                defaultSize: { w: 150, h: 100 },
                description: 'Package/namespace',
                draw: 'drawRect',
                style: { stroke: '#84cc16', lineWidth: 2 }
            }
        }
    },

    // ===========================
    // NETWORK DIAGRAM SHAPES
    // ===========================
    network: {
        category: 'Network Diagram',
        description: 'IT infrastructure topology',
        shapes: {
            server: {
                type: 'server',
                label: 'Server',
                icon: 'fa-server',
                defaultSize: { w: 100, h: 120 },
                description: 'Physical or virtual server',
                draw: 'drawServer'
            },
            database: {
                type: 'database',
                label: 'Database',
                icon: 'fa-database',
                defaultSize: { w: 100, h: 120 },
                description: 'Database server',
                draw: 'drawDatabase'
            },
            cloud: {
                type: 'cloud',
                label: 'Cloud',
                icon: 'fa-cloud',
                defaultSize: { w: 140, h: 100 },
                description: 'Cloud service',
                draw: 'drawCloud'
            },
            router: {
                type: 'rect',
                label: 'Router',
                icon: 'fa-network-wired',
                defaultSize: { w: 100, h: 60 },
                description: 'Network router',
                draw: 'drawRect',
                style: { stroke: '#ef4444', lineWidth: 3 }
            },
            firewall: {
                type: 'rect',
                label: 'Firewall',
                icon: 'fa-shield-alt',
                defaultSize: { w: 100, h: 80 },
                description: 'Security firewall',
                draw: 'drawRect',
                style: { stroke: '#dc2626', lineWidth: 4 }
            },
            loadBalancer: {
                type: 'rect',
                label: 'Load Balancer',
                icon: 'fa-balance-scale',
                defaultSize: { w: 120, h: 60 },
                description: 'Traffic load balancer',
                draw: 'drawRect',
                style: { stroke: '#0ea5e9', lineWidth: 3 }
            },
            client: {
                type: 'rect',
                label: 'Client',
                icon: 'fa-desktop',
                defaultSize: { w: 80, h: 60 },
                description: 'Client workstation',
                draw: 'drawRect'
            },
            internet: {
                type: 'cloud',
                label: 'Internet',
                icon: 'fa-globe',
                defaultSize: { w: 120, h: 80 },
                description: 'Public internet',
                draw: 'drawCloud',
                style: { stroke: '#3b82f6', lineWidth: 3 }
            }
        }
    },

    // ===========================
    // ER DIAGRAM SHAPES
    // ===========================
    er: {
        category: 'ER Diagram',
        description: 'Entity-Relationship database modeling',
        shapes: {
            entity: {
                type: 'rect',
                label: 'Entity',
                icon: 'fa-table',
                defaultSize: { w: 120, h: 60 },
                description: 'Database entity/table',
                draw: 'drawRect',
                style: { stroke: '#6366f1', lineWidth: 2 }
            },
            weakEntity: {
                type: 'rect',
                label: 'Weak Entity',
                icon: 'fa-table',
                defaultSize: { w: 120, h: 60 },
                description: 'Dependent entity',
                draw: 'drawRect',
                style: { stroke: '#6366f1', lineWidth: 4 }
            },
            relationship: {
                type: 'diamond',
                label: 'Relationship',
                icon: 'fa-gem',
                defaultSize: { w: 100, h: 80 },
                description: 'Entity relationship',
                draw: 'drawDiamond',
                style: { stroke: '#10b981', lineWidth: 2 }
            },
            attribute: {
                type: 'circle',
                label: 'Attribute',
                icon: 'fa-circle',
                defaultSize: { w: 80, h: 80 },
                description: 'Entity attribute',
                draw: 'drawCircle',
                style: { stroke: '#f59e0b', lineWidth: 2 }
            },
            keyAttribute: {
                type: 'circle',
                label: 'Key Attribute',
                icon: 'fa-key',
                defaultSize: { w: 80, h: 80 },
                description: 'Primary key',
                draw: 'drawCircle',
                style: { stroke: '#ef4444', lineWidth: 3 }
            }
        }
    },

    // ===========================
    // ORGANIZATION CHART SHAPES
    // ===========================
    orgchart: {
        category: 'Organization Chart',
        description: 'Organizational hierarchy',
        shapes: {
            executive: {
                type: 'rect',
                label: 'Executive',
                icon: 'fa-user-tie',
                defaultSize: { w: 140, h: 60 },
                description: 'C-level position',
                draw: 'drawRect',
                style: { fill: '#6366f1', stroke: '#4f46e5', textColor: '#fff' }
            },
            manager: {
                type: 'rect',
                label: 'Manager',
                icon: 'fa-user',
                defaultSize: { w: 120, h: 60 },
                description: 'Management position',
                draw: 'drawRect',
                style: { fill: '#10b981', stroke: '#059669', textColor: '#fff' }
            },
            employee: {
                type: 'rect',
                label: 'Employee',
                icon: 'fa-user',
                defaultSize: { w: 100, h: 50 },
                description: 'Staff position',
                draw: 'drawRect',
                style: { fill: '#f59e0b', stroke: '#d97706', textColor: '#fff' }
            },
            department: {
                type: 'rect',
                label: 'Department',
                icon: 'fa-building',
                defaultSize: { w: 160, h: 80 },
                description: 'Department/division',
                draw: 'drawRect',
                style: { stroke: '#8b5cf6', lineWidth: 3, lineStyle: 'dashed' }
            },
            team: {
                type: 'rect',
                label: 'Team',
                icon: 'fa-users',
                defaultSize: { w: 120, h: 60 },
                description: 'Team/group',
                draw: 'drawRect',
                style: { stroke: '#06b6d4', lineWidth: 2 }
            }
        }
    },

    // ===========================
    // SEQUENCE DIAGRAM SHAPES
    // ===========================
    sequence: {
        category: 'Sequence Diagram',
        description: 'Time-based interaction flows',
        shapes: {
            actor: {
                type: 'actor',
                label: 'Actor',
                icon: 'fa-user',
                defaultSize: { w: 50, h: 100 },
                description: 'External actor',
                draw: 'drawActor'
            },
            object: {
                type: 'rect',
                label: 'Object',
                icon: 'fa-cube',
                defaultSize: { w: 100, h: 60 },
                description: 'System object',
                draw: 'drawRect'
            },
            lifeline: {
                type: 'rect',
                label: 'Lifeline',
                icon: 'fa-ellipsis-v',
                defaultSize: { w: 20, h: 200 },
                description: 'Object lifeline',
                draw: 'drawRect',
                style: { lineStyle: 'dashed' }
            },
            activation: {
                type: 'rect',
                label: 'Activation',
                icon: 'fa-square',
                defaultSize: { w: 20, h: 80 },
                description: 'Activation box',
                draw: 'drawRect',
                style: { fill: '#6366f1' }
            }
        }
    },

    // ===========================
    // GANTT CHART SHAPES
    // ===========================
    gantt: {
        category: 'Gantt Chart',
        description: 'Project timeline visualization',
        shapes: {
            task: {
                type: 'rect',
                label: 'Task',
                icon: 'fa-tasks',
                defaultSize: { w: 150, h: 40 },
                description: 'Project task',
                draw: 'drawRect',
                style: { fill: '#3b82f6', stroke: '#2563eb' }
            },
            milestone: {
                type: 'diamond',
                label: 'Milestone',
                icon: 'fa-flag',
                defaultSize: { w: 40, h: 40 },
                description: 'Project milestone',
                draw: 'drawDiamond',
                style: { fill: '#ef4444', stroke: '#dc2626' }
            },
            summary: {
                type: 'rect',
                label: 'Summary',
                icon: 'fa-bars',
                defaultSize: { w: 200, h: 30 },
                description: 'Summary bar',
                draw: 'drawRect',
                style: { fill: '#10b981', stroke: '#059669' }
            },
            dependency: {
                type: 'rect',
                label: 'Dependency',
                icon: 'fa-link',
                defaultSize: { w: 100, h: 20 },
                description: 'Task dependency',
                draw: 'drawRect',
                style: { lineStyle: 'dashed' }
            }
        }
    },

    // ===========================
    // BPMN SHAPES
    // ===========================
    bpmn: {
        category: 'BPMN',
        description: 'Business Process Model and Notation',
        shapes: {
            task: {
                type: 'rect',
                label: 'Task',
                icon: 'fa-tasks',
                defaultSize: { w: 120, h: 80 },
                description: 'Process task',
                draw: 'drawRect',
                style: { borderRadius: 10 }
            },
            event: {
                type: 'circle',
                label: 'Event',
                icon: 'fa-circle',
                defaultSize: { w: 50, h: 50 },
                description: 'Process event',
                draw: 'drawCircle',
                style: { lineWidth: 2 }
            },
            gateway: {
                type: 'diamond',
                label: 'Gateway',
                icon: 'fa-code-branch',
                defaultSize: { w: 60, h: 60 },
                description: 'Decision gateway',
                draw: 'drawDiamond',
                style: { lineWidth: 3 }
            },
            dataObject: {
                type: 'parallelogram',
                label: 'Data Object',
                icon: 'fa-file',
                defaultSize: { w: 80, h: 100 },
                description: 'Data object',
                draw: 'drawParallelogram'
            },
            pool: {
                type: 'rect',
                label: 'Pool',
                icon: 'fa-swimming-pool',
                defaultSize: { w: 600, h: 200 },
                description: 'Process pool',
                draw: 'drawRect',
                style: { stroke: '#6366f1', lineWidth: 3 }
            },
            lane: {
                type: 'rect',
                label: 'Lane',
                icon: 'fa-layer-group',
                defaultSize: { w: 600, h: 100 },
                description: 'Process lane',
                draw: 'drawRect',
                style: { stroke: '#8b5cf6', lineWidth: 2, lineStyle: 'dashed' }
            }
        }
    },

    // ===========================
    // DATA FLOW SHAPES
    // ===========================
    dataflow: {
        category: 'Data Flow Diagram',
        description: 'System data flow modeling',
        shapes: {
            process: {
                type: 'circle',
                label: 'Process',
                icon: 'fa-cog',
                defaultSize: { w: 100, h: 100 },
                description: 'Data process',
                draw: 'drawCircle'
            },
            dataStore: {
                type: 'database',
                label: 'Data Store',
                icon: 'fa-database',
                defaultSize: { w: 120, h: 80 },
                description: 'Data storage',
                draw: 'drawDatabase'
            },
            externalEntity: {
                type: 'rect',
                label: 'External Entity',
                icon: 'fa-user',
                defaultSize: { w: 100, h: 60 },
                description: 'External source/destination',
                draw: 'drawRect'
            },
            dataFlow: {
                type: 'rect',
                label: 'Data Flow',
                icon: 'fa-arrow-right',
                defaultSize: { w: 120, h: 40 },
                description: 'Data movement',
                draw: 'drawRect',
                style: { lineStyle: 'arrow' }
            }
        }
    },

    // ===========================
    // STATE DIAGRAM SHAPES
    // ===========================
    state: {
        category: 'State Diagram',
        description: 'State machine modeling',
        shapes: {
            state: {
                type: 'rect',
                label: 'State',
                icon: 'fa-square',
                defaultSize: { w: 120, h: 60 },
                description: 'System state',
                draw: 'drawRect',
                style: { borderRadius: 10 }
            },
            initialState: {
                type: 'circle',
                label: 'Initial',
                icon: 'fa-circle',
                defaultSize: { w: 30, h: 30 },
                description: 'Initial state',
                draw: 'drawCircle',
                style: { fill: '#000' }
            },
            finalState: {
                type: 'circle',
                label: 'Final',
                icon: 'fa-dot-circle',
                defaultSize: { w: 30, h: 30 },
                description: 'Final state',
                draw: 'drawCircle',
                style: { stroke: '#000', lineWidth: 4 }
            },
            compositeState: {
                type: 'rect',
                label: 'Composite State',
                icon: 'fa-th-large',
                defaultSize: { w: 200, h: 150 },
                description: 'Complex state',
                draw: 'drawRect',
                style: { stroke: '#6366f1', lineWidth: 3 }
            }
        }
    },

    // ===========================
    // WIREFRAME SHAPES
    // ===========================
    wireframe: {
        category: 'Wireframe',
        description: 'UI/UX mockup design',
        shapes: {
            screen: {
                type: 'rect',
                label: 'Screen',
                icon: 'fa-window-maximize',
                defaultSize: { w: 300, h: 400 },
                description: 'Screen container',
                draw: 'drawRect',
                style: { stroke: '#64748b', lineWidth: 2 }
            },
            button: {
                type: 'rect',
                label: 'Button',
                icon: 'fa-square',
                defaultSize: { w: 100, h: 40 },
                description: 'UI button',
                draw: 'drawRect',
                style: { fill: '#3b82f6', borderRadius: 5 }
            },
            textInput: {
                type: 'rect',
                label: 'Text Input',
                icon: 'fa-edit',
                defaultSize: { w: 200, h: 40 },
                description: 'Input field',
                draw: 'drawRect',
                style: { fill: '#fff', stroke: '#94a3b8' }
            },
            image: {
                type: 'rect',
                label: 'Image',
                icon: 'fa-image',
                defaultSize: { w: 200, h: 150 },
                description: 'Image placeholder',
                draw: 'drawRect',
                style: { fill: '#e2e8f0', stroke: '#94a3b8' }
            },
            text: {
                type: 'text',
                label: 'Text',
                icon: 'fa-font',
                defaultSize: { w: 150, h: 30 },
                description: 'Text block',
                draw: 'drawText'
            },
            checkbox: {
                type: 'rect',
                label: 'Checkbox',
                icon: 'fa-check-square',
                defaultSize: { w: 20, h: 20 },
                description: 'Checkbox control',
                draw: 'drawRect',
                style: { stroke: '#64748b', lineWidth: 2 }
            },
            dropdown: {
                type: 'rect',
                label: 'Dropdown',
                icon: 'fa-caret-down',
                defaultSize: { w: 150, h: 40 },
                description: 'Dropdown menu',
                draw: 'drawRect',
                style: { fill: '#fff', stroke: '#94a3b8' }
            }
        }
    },

    // ===========================
    // COMMON/UNIVERSAL SHAPES
    // ===========================
    common: {
        category: 'Common Shapes',
        description: 'Universal shapes for any diagram',
        shapes: {
            rectangle: {
                type: 'rect',
                label: 'Rectangle',
                icon: 'fa-square',
                defaultSize: { w: 120, h: 80 },
                description: 'Basic rectangle',
                draw: 'drawRect'
            },
            circle: {
                type: 'circle',
                label: 'Circle',
                icon: 'fa-circle',
                defaultSize: { w: 80, h: 80 },
                description: 'Basic circle',
                draw: 'drawCircle'
            },
            triangle: {
                type: 'triangle',
                label: 'Triangle',
                icon: 'fa-play',
                defaultSize: { w: 80, h: 80 },
                description: 'Triangle shape',
                draw: 'drawTriangle'
            },
            star: {
                type: 'star',
                label: 'Star',
                icon: 'fa-star',
                defaultSize: { w: 80, h: 80 },
                description: 'Star shape',
                draw: 'drawStar'
            },
            hexagon: {
                type: 'hexagon',
                label: 'Hexagon',
                icon: 'fa-hexagon',
                defaultSize: { w: 100, h: 100 },
                description: 'Hexagon shape',
                draw: 'drawHexagon'
            },
            note: {
                type: 'rect',
                label: 'Note',
                icon: 'fa-sticky-note',
                defaultSize: { w: 120, h: 100 },
                description: 'Annotation note',
                draw: 'drawRect',
                style: { fill: '#fef3c7', stroke: '#f59e0b' }
            },
            textLabel: {
                type: 'text',
                label: 'Text',
                icon: 'fa-font',
                defaultSize: { w: 100, h: 30 },
                description: 'Text label',
                draw: 'drawText'
            }
        }
    }
};

// Helper function to get shapes for a specific diagram type
ShapeLibrary.getShapesForType = function(diagramType) {
    return this[diagramType] || this.common;
};

// Helper function to get all available diagram types
ShapeLibrary.getAllTypes = function() {
    return Object.keys(this).filter(key => 
        typeof this[key] === 'object' && 
        this[key].hasOwnProperty('category')
    );
};

// Helper function to get shape by type and name
ShapeLibrary.getShape = function(diagramType, shapeName) {
    const category = this[diagramType];
    if (!category || !category.shapes) return null;
    return category.shapes[shapeName] || null;
};

// Export for use in main application
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShapeLibrary;
}
