/**
 * Graph Module - Function Plotting and Visualization
 */

const Graph = (() => {
    'use strict';

    /**
     * Plot function using canvas
     */
    function plotFunction(containerId, expr, variable = 'x', xMin = -10, xMax = 10) {
        const container = document.getElementById(containerId);
        if (!container) return;

        const canvas = document.createElement('canvas');
        canvas.width = container.clientWidth - 20;
        canvas.height = 400;

        const ctx = canvas.getContext('2d');
        const padding = 40;
        const width = canvas.width - 2 * padding;
        const height = canvas.height - 2 * padding;

        // Find y range
        let yMin = Infinity, yMax = -Infinity;
        const points = [];

        for (let xPx = 0; xPx <= width; xPx += 2) {
            const x = xMin + (xPx / width) * (xMax - xMin);
            const y = evaluateExpression(expr, variable, x);

            if (isFinite(y)) {
                points.push({ x, y });
                yMin = Math.min(yMin, y);
                yMax = Math.max(yMax, y);
            }
        }

        // Add padding to y-range
        const yPadding = (yMax - yMin) * 0.1 || 1;
        yMin -= yPadding;
        yMax += yPadding;

        // Draw background
        ctx.fillStyle = '#f9f9f9';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw grid
        drawGrid(ctx, padding, width, height, xMin, xMax, yMin, yMax);

        // Draw axes
        drawAxes(ctx, padding, width, height, xMin, xMax, yMin, yMax);

        // Draw function
        drawCurve(ctx, points, padding, width, height, xMin, xMax, yMin, yMax);

        // Draw axes labels
        drawLabels(ctx, padding, width, height, xMin, xMax, yMin, yMax);

        container.innerHTML = '';
        container.appendChild(canvas);
        container.classList.add('active');

        return canvas;
    }

    /**
     * Draw grid lines
     */
    function drawGrid(ctx, padding, width, height, xMin, xMax, yMin, yMax) {
        ctx.strokeStyle = '#e0e0e0';
        ctx.lineWidth = 1;

        // Vertical grid lines
        const xStep = Math.pow(10, Math.floor(Math.log10((xMax - xMin) / 10)));
        for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep) {
            const xPx = padding + ((x - xMin) / (xMax - xMin)) * width;
            ctx.beginPath();
            ctx.moveTo(xPx, padding);
            ctx.lineTo(xPx, padding + height);
            ctx.stroke();
        }

        // Horizontal grid lines
        const yStep = Math.pow(10, Math.floor(Math.log10((yMax - yMin) / 10)));
        for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) {
            const yPx = padding + height - ((y - yMin) / (yMax - yMin)) * height;
            ctx.beginPath();
            ctx.moveTo(padding, yPx);
            ctx.lineTo(padding + width, yPx);
            ctx.stroke();
        }
    }

    /**
     * Draw coordinate axes
     */
    function drawAxes(ctx, padding, width, height, xMin, xMax, yMin, yMax) {
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;

        // X-axis
        const yAxisPx = yMin > 0 ? padding + height :
                        yMax < 0 ? padding :
                        padding + height - ((0 - yMin) / (yMax - yMin)) * height;

        ctx.beginPath();
        ctx.moveTo(padding, yAxisPx);
        ctx.lineTo(padding + width, yAxisPx);
        ctx.stroke();

        // Y-axis
        const xAxisPx = xMin > 0 ? padding + width :
                        xMax < 0 ? padding :
                        padding + ((0 - xMin) / (xMax - xMin)) * width;

        ctx.beginPath();
        ctx.moveTo(xAxisPx, padding);
        ctx.lineTo(xAxisPx, padding + height);
        ctx.stroke();

        // Arrows
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.moveTo(padding + width, yAxisPx);
        ctx.lineTo(padding + width - 10, yAxisPx - 5);
        ctx.lineTo(padding + width - 10, yAxisPx + 5);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(xAxisPx, padding);
        ctx.lineTo(xAxisPx - 5, padding + 10);
        ctx.lineTo(xAxisPx + 5, padding + 10);
        ctx.closePath();
        ctx.fill();
    }

    /**
     * Draw function curve
     */
    function drawCurve(ctx, points, padding, width, height, xMin, xMax, yMin, yMax) {
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        let started = false;

        for (let i = 0; i < points.length; i++) {
            const xPx = padding + ((points[i].x - xMin) / (xMax - xMin)) * width;
            const yPx = padding + height - ((points[i].y - yMin) / (yMax - yMin)) * height;

            if (!started) {
                ctx.beginPath();
                ctx.moveTo(xPx, yPx);
                started = true;
            } else {
                ctx.lineTo(xPx, yPx);
            }
        }

        if (started) ctx.stroke();
    }

    /**
     * Draw axis labels
     */
    function drawLabels(ctx, padding, width, height, xMin, xMax, yMin, yMax) {
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';

        // X-axis labels
        const xStep = Math.pow(10, Math.floor(Math.log10((xMax - xMin) / 10)));
        for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep) {
            const xPx = padding + ((x - xMin) / (xMax - xMin)) * width;
            const yAxisPx = yMin > 0 ? padding + height :
                            yMax < 0 ? padding :
                            padding + height - ((0 - yMin) / (yMax - yMin)) * height;
            ctx.fillText(x.toFixed(1), xPx, yAxisPx + 20);
        }

        // Y-axis labels
        ctx.textAlign = 'right';
        const yStep = Math.pow(10, Math.floor(Math.log10((yMax - yMin) / 10)));
        for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) {
            const yPx = padding + height - ((y - yMin) / (yMax - yMin)) * height;
            const xAxisPx = xMin > 0 ? padding + width :
                            xMax < 0 ? padding :
                            padding + ((0 - xMin) / (xMax - xMin)) * width;
            ctx.fillText(y.toFixed(1), xAxisPx - 10, yPx + 5);
        }
    }

    /**
     * Evaluate expression for graphing
     */
    function evaluateExpression(expr, variable, value) {
        try {
            let evaluated = expr.replace(new RegExp(variable, 'g'), `(${value})`);
            evaluated = evaluated.replace(/sin/g, 'Math.sin');
            evaluated = evaluated.replace(/cos/g, 'Math.cos');
            evaluated = evaluated.replace(/tan/g, 'Math.tan');
            evaluated = evaluated.replace(/sqrt/g, 'Math.sqrt');
            evaluated = evaluated.replace(/abs/g, 'Math.abs');
            evaluated = evaluated.replace(/ln/g, 'Math.log');
            evaluated = evaluated.replace(/exp/g, 'Math.exp');
            evaluated = evaluated.replace(/\^/g, '**');

            const result = new Function(`return ${evaluated}`)();
            return result;
        } catch (err) {
            return NaN;
        }
    }

    // Public API
    return {
        plotFunction: plotFunction
    };
})();
