/**
 * Layout Module
 * Automatic layout algorithms for organizing diagrams
 */

export class LayoutModule {
    constructor(state) {
        this.state = state;
    }

    // Auto-detect and apply best layout
    autoLayout() {
        if (this.state.shapes.length === 0) return;

        // Detect diagram structure
        const hasCentralNode = this.detectCentralNode();
        
        if (hasCentralNode) {
            this.layoutRadial();
        } else {
            this.layoutForceDirected();
        }
    }

    // Radial layout (for mind maps, org charts)
    layoutRadial() {
        if (this.state.shapes.length === 0) return;

        // Find central node (first shape or most connected)
        const centralShape = this.findCentralNode();
        if (!centralShape) return;

        // Position central node
        centralShape.x = 400;
        centralShape.y = 300;

        // Get connected shapes
        const connections = this.state.connections;
        const levels = this.buildHierarchy(centralShape.id, connections);

        // Position shapes in levels
        const angleStep = (Math.PI * 2) / Math.max(levels[1]?.length || 1, 1);
        const radiusStep = 200;

        levels.forEach((levelShapes, level) => {
            if (level === 0) return; // Skip central node

            const radius = level * radiusStep;
            const angleOffset = level % 2 === 0 ? angleStep / 2 : 0;

            levelShapes.forEach((shapeId, index) => {
                const shape = this.state.getShape(shapeId);
                if (!shape) return;

                const angle = index * angleStep + angleOffset;
                shape.x = centralShape.x + radius * Math.cos(angle) - shape.w / 2;
                shape.y = centralShape.y + radius * Math.sin(angle) - shape.h / 2;
            });
        });

        this.state.saveState();
    }

    // Force-directed layout (for flowcharts, network diagrams)
    layoutForceDirected(iterations = 100) {
        if (this.state.shapes.length < 2) return;

        const shapes = this.state.shapes;
        const connections = this.state.connections;

        // Physics parameters
        const repulsion = 5000;
        const attraction = 0.1;
        const damping = 0.8;

        // Initialize velocities
        shapes.forEach(shape => {
            shape.vx = 0;
            shape.vy = 0;
        });

        // Run simulation
        for (let iter = 0; iter < iterations; iter++) {
            // Calculate repulsive forces between all shapes
            for (let i = 0; i < shapes.length; i++) {
                for (let j = i + 1; j < shapes.length; j++) {
                    const s1 = shapes[i];
                    const s2 = shapes[j];

                    const dx = (s2.x + s2.w / 2) - (s1.x + s1.w / 2);
                    const dy = (s2.y + s2.h / 2) - (s1.y + s1.h / 2);
                    const distSq = dx * dx + dy * dy;
                    const dist = Math.sqrt(distSq) || 1;

                    const force = repulsion / distSq;
                    const fx = (dx / dist) * force;
                    const fy = (dy / dist) * force;

                    s1.vx -= fx;
                    s1.vy -= fy;
                    s2.vx += fx;
                    s2.vy += fy;
                }
            }

            // Calculate attractive forces for connected shapes
            connections.forEach(conn => {
                const s1 = this.state.getShape(conn.from);
                const s2 = this.state.getShape(conn.to);
                if (!s1 || !s2) return;

                const dx = (s2.x + s2.w / 2) - (s1.x + s1.w / 2);
                const dy = (s2.y + s2.h / 2) - (s1.y + s1.h / 2);
                const dist = Math.sqrt(dx * dx + dy * dy) || 1;

                const force = dist * attraction;
                const fx = (dx / dist) * force;
                const fy = (dy / dist) * force;

                s1.vx += fx;
                s1.vy += fy;
                s2.vx -= fx;
                s2.vy -= fy;
            });

            // Update positions
            shapes.forEach(shape => {
                shape.x += shape.vx;
                shape.y += shape.vy;
                shape.vx *= damping;
                shape.vy *= damping;
            });
        }

        // Center diagram
        this.centerDiagram();

        // Clean up velocities
        shapes.forEach(shape => {
            delete shape.vx;
            delete shape.vy;
        });

        this.state.saveState();
    }

    // Hierarchical layout (top-down tree)
    layoutHierarchical() {
        if (this.state.shapes.length === 0) return;

        const rootShape = this.findRootNode();
        if (!rootShape) return;

        const levels = this.buildHierarchy(rootShape.id, this.state.connections);
        const levelHeight = 150;
        const horizontalSpacing = 50;

        levels.forEach((levelShapes, level) => {
            const y = 100 + level * levelHeight;
            const totalWidth = levelShapes.reduce((sum, id) => {
                const shape = this.state.getShape(id);
                return sum + (shape ? shape.w : 0);
            }, 0) + (levelShapes.length - 1) * horizontalSpacing;

            let x = (800 - totalWidth) / 2;

            levelShapes.forEach(shapeId => {
                const shape = this.state.getShape(shapeId);
                if (!shape) return;

                shape.x = x;
                shape.y = y;
                x += shape.w + horizontalSpacing;
            });
        });

        this.state.saveState();
    }

    // Grid layout
    layoutGrid(columns = 4) {
        const shapes = this.state.shapes;
        if (shapes.length === 0) return;

        const cellWidth = 200;
        const cellHeight = 150;
        const padding = 20;

        shapes.forEach((shape, index) => {
            const col = index % columns;
            const row = Math.floor(index / columns);

            shape.x = padding + col * cellWidth;
            shape.y = padding + row * cellHeight;
        });

        this.state.saveState();
    }

    // Circular layout
    layoutCircular() {
        const shapes = this.state.shapes;
        if (shapes.length === 0) return;

        const centerX = 400;
        const centerY = 300;
        const radius = 250;
        const angleStep = (Math.PI * 2) / shapes.length;

        shapes.forEach((shape, index) => {
            const angle = index * angleStep - Math.PI / 2;
            shape.x = centerX + radius * Math.cos(angle) - shape.w / 2;
            shape.y = centerY + radius * Math.sin(angle) - shape.h / 2;
        });

        this.state.saveState();
    }

    // Helper: Detect central node
    detectCentralNode() {
        if (this.state.shapes.length === 0) return false;

        // Count connections per shape
        const connectionCounts = {};
        this.state.connections.forEach(conn => {
            connectionCounts[conn.from] = (connectionCounts[conn.from] || 0) + 1;
            connectionCounts[conn.to] = (connectionCounts[conn.to] || 0) + 1;
        });

        // Check if one node has significantly more connections
        const counts = Object.values(connectionCounts);
        const maxCount = Math.max(...counts, 0);
        const avgCount = counts.reduce((a, b) => a + b, 0) / counts.length || 0;

        return maxCount > avgCount * 2;
    }

    // Helper: Find central node
    findCentralNode() {
        if (this.state.shapes.length === 0) return null;

        // Count connections
        const connectionCounts = {};
        this.state.connections.forEach(conn => {
            connectionCounts[conn.from] = (connectionCounts[conn.from] || 0) + 1;
            connectionCounts[conn.to] = (connectionCounts[conn.to] || 0) + 1;
        });

        // Find most connected
        let maxCount = 0;
        let centralId = this.state.shapes[0].id;

        Object.entries(connectionCounts).forEach(([id, count]) => {
            if (count > maxCount) {
                maxCount = count;
                centralId = id;
            }
        });

        return this.state.getShape(centralId);
    }

    // Helper: Find root node (node with no incoming connections)
    findRootNode() {
        const hasIncoming = new Set();
        this.state.connections.forEach(conn => {
            hasIncoming.add(conn.to);
        });

        const rootShape = this.state.shapes.find(s => !hasIncoming.has(s.id));
        return rootShape || this.state.shapes[0];
    }

    // Helper: Build hierarchy
    buildHierarchy(rootId, connections) {
        const levels = [[rootId]];
        const visited = new Set([rootId]);
        let currentLevel = 0;

        while (currentLevel < levels.length) {
            const nextLevel = [];
            levels[currentLevel].forEach(nodeId => {
                connections.forEach(conn => {
                    if (conn.from === nodeId && !visited.has(conn.to)) {
                        nextLevel.push(conn.to);
                        visited.add(conn.to);
                    }
                });
            });

            if (nextLevel.length > 0) {
                levels.push(nextLevel);
            }
            currentLevel++;
        }

        return levels;
    }

    // Helper: Center diagram
    centerDiagram() {
        if (this.state.shapes.length === 0) return;

        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;

        this.state.shapes.forEach(shape => {
            minX = Math.min(minX, shape.x);
            minY = Math.min(minY, shape.y);
            maxX = Math.max(maxX, shape.x + shape.w);
            maxY = Math.max(maxY, shape.y + shape.h);
        });

        const centerX = (minX + maxX) / 2;
        const centerY = (minY + maxY) / 2;
        const targetX = 400;
        const targetY = 300;

        const dx = targetX - centerX;
        const dy = targetY - centerY;

        this.state.shapes.forEach(shape => {
            shape.x += dx;
            shape.y += dy;
        });
    }

    // Align shapes
    alignShapes(direction = 'left') {
        const selected = this.state.getSelectedShapes();
        if (selected.length < 2) return;

        switch (direction) {
            case 'left':
                const minX = Math.min(...selected.map(s => s.x));
                selected.forEach(s => s.x = minX);
                break;
            case 'right':
                const maxX = Math.max(...selected.map(s => s.x + s.w));
                selected.forEach(s => s.x = maxX - s.w);
                break;
            case 'top':
                const minY = Math.min(...selected.map(s => s.y));
                selected.forEach(s => s.y = minY);
                break;
            case 'bottom':
                const maxY = Math.max(...selected.map(s => s.y + s.h));
                selected.forEach(s => s.y = maxY - s.h);
                break;
            case 'center-h':
                const avgX = selected.reduce((sum, s) => sum + s.x + s.w / 2, 0) / selected.length;
                selected.forEach(s => s.x = avgX - s.w / 2);
                break;
            case 'center-v':
                const avgY = selected.reduce((sum, s) => sum + s.y + s.h / 2, 0) / selected.length;
                selected.forEach(s => s.y = avgY - s.h / 2);
                break;
        }

        this.state.saveState();
    }

    // Distribute shapes
    distributeShapes(direction = 'horizontal') {
        const selected = this.state.getSelectedShapes();
        if (selected.length < 3) return;

        selected.sort((a, b) => direction === 'horizontal' ? a.x - b.x : a.y - b.y);

        const first = selected[0];
        const last = selected[selected.length - 1];
        const totalSpace = direction === 'horizontal' 
            ? (last.x + last.w) - first.x 
            : (last.y + last.h) - first.y;
        
        const totalSize = selected.reduce((sum, s) => 
            sum + (direction === 'horizontal' ? s.w : s.h), 0
        );

        const gap = (totalSpace - totalSize) / (selected.length - 1);
        let current = direction === 'horizontal' ? first.x : first.y;

        selected.forEach(shape => {
            if (direction === 'horizontal') {
                shape.x = current;
                current += shape.w + gap;
            } else {
                shape.y = current;
                current += shape.h + gap;
            }
        });

        this.state.saveState();
    }
}
