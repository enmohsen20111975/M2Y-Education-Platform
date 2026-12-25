/**
 * Shape Detector Module
 * Recognizes shapes from freehand drawings
 * Based on Excalidraw's shape detection implementation
 */

export class ShapeDetector {
    constructor() {
        this.confidenceThreshold = 0.7;
        this.minPoints = 10;
        this.maxPoints = 1000;
    }
    
    /**
     * Detect shape from stroke points
     */
    detectShape(points) {
        if (!points || points.length < this.minPoints) {
            return { type: 'freehand', confidence: 0 };
        }
        
        // Calculate basic properties
        const bounds = this.getBounds(points);
        const aspectRatio = bounds.width / bounds.height;
        const perimeter = this.calculatePerimeter(points);
        const area = this.calculateArea(points);
        const circularity = this.calculateCircularity(perimeter, area);
        const linearity = this.calculateLinearity(points, bounds);
        const rectangularity = this.calculateRectangularity(points, bounds);
        
        // Analyze shape characteristics
        const results = [
            { type: 'circle', confidence: circularity },
            { type: 'line', confidence: linearity },
            { type: 'rectangle', confidence: rectangularity },
            { type: 'triangle', confidence: this.calculateTriangularity(points, bounds) },
            { type: 'ellipse', confidence: this.calculateEllipticity(points, bounds) }
        ];
        
        // Find best match
        const best = results.reduce((max, result) => 
            result.confidence > max.confidence ? result : max
        );
        
        // Check if confidence is above threshold
        if (best.confidence >= this.confidenceThreshold) {
            return best;
        }
        
        return { type: 'freehand', confidence: best.confidence };
    }
    
    /**
     * Get bounding box of points
     */
    getBounds(points) {
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;
        
        points.forEach(p => {
            minX = Math.min(minX, p.x);
            minY = Math.min(minY, p.y);
            maxX = Math.max(maxX, p.x);
            maxY = Math.max(maxY, p.y);
        });
        
        return {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY,
            centerX: (minX + maxX) / 2,
            centerY: (minY + maxY) / 2
        };
    }
    
    /**
     * Calculate perimeter of polygon
     */
    calculatePerimeter(points) {
        let perimeter = 0;
        
        for (let i = 0; i < points.length; i++) {
            const j = (i + 1) % points.length;
            const dx = points[j].x - points[i].x;
            const dy = points[j].y - points[i].y;
            perimeter += Math.sqrt(dx * dx + dy * dy);
        }
        
        return perimeter;
    }
    
    /**
     * Calculate area of polygon (shoelace formula)
     */
    calculateArea(points) {
        let area = 0;
        
        for (let i = 0; i < points.length; i++) {
            const j = (i + 1) % points.length;
            area += points[i].x * points[j].y;
            area -= points[j].x * points[i].y;
        }
        
        return Math.abs(area) / 2;
    }
    
    /**
     * Calculate circularity (how circle-like is the shape)
     */
    calculateCircularity(perimeter, area) {
        if (perimeter === 0) return 0;
        
        // Perfect circle has circularity = 1
        const circleArea = (perimeter * perimeter) / (4 * Math.PI);
        return area / circleArea;
    }
    
    /**
     * Calculate linearity (how straight is the line)
     */
    calculateLinearity(points, bounds) {
        if (points.length < 2) return 0;
        
        // Calculate distance from start to end
        const start = points[0];
        const end = points[points.length - 1];
        const directDistance = Math.sqrt(
            Math.pow(end.x - start.x, 2) + 
            Math.pow(end.y - start.y, 2)
        );
        
        // Calculate total path length
        let pathLength = 0;
        for (let i = 1; i < points.length; i++) {
            const dx = points[i].x - points[i - 1].x;
            const dy = points[i].y - points[i - 1].y;
            pathLength += Math.sqrt(dx * dx + dy * dy);
        }
        
        // Linearity: closer to 1 means more linear
        if (pathLength === 0) return 1;
        return directDistance / pathLength;
    }
    
    /**
     * Calculate rectangularity (how rectangle-like is the shape)
     */
    calculateRectangularity(points, bounds) {
        // Calculate how close points are to bounding box edges
        let edgeDistance = 0;
        
        points.forEach(p => {
            // Distance to nearest edge
            const distToLeft = Math.abs(p.x - bounds.x);
            const distToRight = Math.abs(p.x - (bounds.x + bounds.width));
            const distToTop = Math.abs(p.y - bounds.y);
            const distToBottom = Math.abs(p.y - (bounds.y + bounds.height));
            
            const minDist = Math.min(distToLeft, distToRight, distToTop, distToBottom);
            edgeDistance += minDist;
        });
        
        // Normalize by perimeter
        const avgEdgeDistance = edgeDistance / points.length;
        const perimeter = this.calculatePerimeter(points);
        
        // Closer to 1 means more rectangular
        return 1 - (avgEdgeDistance / (perimeter / 4));
    }
    
    /**
     * Calculate triangularity (how triangle-like is the shape)
     */
    calculateTriangularity(points, bounds) {
        if (points.length < 3) return 0;
        
        // Define ideal triangle corners
        const top = { x: bounds.centerX, y: bounds.y };
        const bottomLeft = { x: bounds.x, y: bounds.y + bounds.height };
        const bottomRight = { x: bounds.x + bounds.width, y: bounds.y + bounds.height };
        
        // Calculate distance to nearest triangle edge
        let edgeDistance = 0;
        
        points.forEach(p => {
            const distToTop = this.pointToLineDistance(p, top, bottomLeft);
            const distToLeft = this.pointToLineDistance(p, bottomLeft, bottomRight);
            const distToRight = this.pointToLineDistance(p, bottomRight, top);
            
            const minDist = Math.min(distToTop, distToLeft, distToRight);
            edgeDistance += minDist;
        });
        
        // Normalize
        const avgEdgeDistance = edgeDistance / points.length;
        const perimeter = this.calculatePerimeter(points);
        
        return 1 - (avgEdgeDistance / (perimeter / 3));
    }
    
    /**
     * Calculate ellipticity (how ellipse-like is the shape)
     */
    calculateEllipticity(points, bounds) {
        const centerX = bounds.centerX;
        const centerY = bounds.centerY;
        const rx = bounds.width / 2;
        const ry = bounds.height / 2;
        
        // Calculate distance from ellipse
        let totalDistance = 0;
        
        points.forEach(p => {
            // Distance from ellipse center
            const dx = p.x - centerX;
            const dy = p.y - centerY;
            
            // Ellipse equation: (x/rx)² + (y/ry)² = 1
            const ellipseDist = Math.abs((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) - 1);
            totalDistance += ellipseDist;
        });
        
        // Closer to 0 means more elliptical
        const avgDistance = totalDistance / points.length;
        return Math.max(0, 1 - avgDistance);
    }
    
    /**
     * Calculate distance from point to line segment
     */
    pointToLineDistance(point, lineStart, lineEnd) {
        const A = point.x - lineStart.x;
        const B = point.y - lineStart.y;
        const C = lineEnd.x - lineStart.x;
        const D = lineEnd.y - lineStart.y;
        
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        
        let param = -1;
        if (lenSq !== 0) {
            param = dot / lenSq;
        }
        
        let xx, yy;
        
        if (param < 0) {
            xx = lineStart.x;
            yy = lineStart.y;
        } else if (param > 1) {
            xx = lineEnd.x;
            yy = lineEnd.y;
        } else {
            xx = lineStart.x + param * C;
            yy = lineStart.y + param * D;
        }
        
        const dx = point.x - xx;
        const dy = point.y - yy;
        
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    /**
     * Detect if stroke is a closed shape
     */
    isClosedShape(points) {
        const start = points[0];
        const end = points[points.length - 1];
        const distance = Math.sqrt(
            Math.pow(end.x - start.x, 2) + 
            Math.pow(end.y - start.y, 2)
        );
        
        return distance < 30; // 30 pixels threshold
    }
    
    /**
     * Simplify points (reduce noise)
     */
    simplifyPoints(points, tolerance = 5) {
        if (points.length < 3) return points;
        
        const simplified = [points[0]];
        
        for (let i = 1; i < points.length; i++) {
            const last = simplified[simplified.length - 1];
            const distance = Math.sqrt(
                Math.pow(points[i].x - last.x, 2) + 
                Math.pow(points[i].y - last.y, 2)
            );
            
            if (distance > tolerance) {
                simplified.push(points[i]);
            }
        }
        
        // Always include last point
        if (simplified[simplified.length - 1] !== points[points.length - 1]) {
            simplified.push(points[points.length - 1]);
        }
        
        return simplified;
    }
    
    /**
     * Smooth points (reduce jitter)
     */
    smoothPoints(points, windowSize = 5) {
        if (points.length < windowSize) return points;
        
        const smoothed = [];
        const halfWindow = Math.floor(windowSize / 2);
        
        for (let i = 0; i < points.length; i++) {
            let sumX = 0, sumY = 0;
            let count = 0;
            
            for (let j = Math.max(0, i - halfWindow); 
                 j < Math.min(points.length, i + halfWindow); 
                 j++) {
                sumX += points[j].x;
                sumY += points[j].y;
                count++;
            }
            
            smoothed.push({
                x: sumX / count,
                y: sumY / count
            });
        }
        
        return smoothed;
    }
    
    /**
     * Set confidence threshold
     */
    setConfidenceThreshold(threshold) {
        this.confidenceThreshold = Math.max(0, Math.min(1, threshold));
    }
    
    /**
     * Get confidence threshold
     */
    getConfidenceThreshold() {
        return this.confidenceThreshold;
    }
    
    /**
     * Detect shape with preprocessing
     */
    detectShapeWithPreprocessing(points) {
        // Simplify points first
        const simplified = this.simplifyPoints(points);
        
        // Smooth points
        const smoothed = this.smoothPoints(simplified);
        
        // Detect shape
        return this.detectShape(smoothed);
    }
    
    /**
     * Get shape properties for debugging
     */
    getShapeProperties(points) {
        const bounds = this.getBounds(points);
        const perimeter = this.calculatePerimeter(points);
        const area = this.calculateArea(points);
        const circularity = this.calculateCircularity(perimeter, area);
        const linearity = this.calculateLinearity(points, bounds);
        const rectangularity = this.calculateRectangularity(points, bounds);
        
        return {
            bounds,
            perimeter,
            area,
            circularity,
            linearity,
            rectangularity,
            pointCount: points.length,
            isClosed: this.isClosedShape(points)
        };
    }
}
