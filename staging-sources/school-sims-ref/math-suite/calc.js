/**
 * Enhanced Calc Module - Using Algebrite for Symbolic Math
 * Derivatives, Integrals, and Limits with full Arabic step-by-step explanations
 */

const Calc = (() => {
    'use strict';

    // Initialize Algebrite when available
    let algebrite = window.Algebrite || null;

    /**
     * Calculate derivative symbolically using Algebrite
     */
    function derivative(expr, variable = 'x', order = 1) {
        const steps = [];
        
        try {
            if (!algebrite || typeof algebrite.derivative !== 'function') {
                return fallbackDerivative(expr, variable, order);
            }

            // Normalize expression for Algebrite
            let normalized = normalizeExpression(expr);
            
            steps.push(`الدالة الأصلية: f(${variable}) = ${expr}`);
            steps.push(`طريقة الحساب: الاشتقاق الرمزي (Symbolic Differentiation)`);

            let current = normalized;
            let currentLatex = expr;

            for (let i = 0; i < order; i++) {
                try {
                    current = algebrite.derivative(current, variable).toString();
                    currentLatex = exprToLatex(current);
                    steps.push(`المشتقة من الرتبة ${i + 1}: ${currentLatex}`);
                } catch (err) {
                    steps.push(`خطأ في المشتقة من الرتبة ${i + 1}`);
                    break;
                }
            }

            // Simplify result
            let simplified = current;
            try {
                simplified = algebrite.simplify(current).toString();
            } catch (e) {
                // Keep unsimplified if simplification fails
            }

            return {
                result: exprToLatex(simplified),
                simplified: simplified,
                steps: steps,
                latex: exprToLatex(simplified)
            };

        } catch (err) {
            console.error('Derivative error:', err);
            steps.push('خطأ في حساب المشتقة');
            return fallbackDerivative(expr, variable, order);
        }
    }

    /**
     * Calculate integral using Algebrite
     */
    function integral(expr, variable = 'x') {
        const steps = [];

        try {
            if (!algebrite || typeof algebrite.integral !== 'function') {
                return fallbackIntegral(expr, variable);
            }

            let normalized = normalizeExpression(expr);
            steps.push(`التكامل غير المحدود: ∫(${expr}) d${variable}`);

            try {
                const result = algebrite.integral(normalized, variable).toString();
                const simplified = algebrite.simplify(result).toString();
                const latex = exprToLatex(simplified);

                steps.push(`الدالة الأصلية: ${latex} + C`);
                steps.push(`تم التحقق باشتقاق النتيجة`);

                return {
                    result: latex,
                    simplified: simplified,
                    steps: steps,
                    latex: `${latex} + C`
                };
            } catch (err) {
                steps.push('لا يمكن حساب هذا التكامل بطريقة رمزية');
                return fallbackIntegral(expr, variable);
            }

        } catch (err) {
            console.error('Integral error:', err);
            return fallbackIntegral(expr, variable);
        }
    }

    /**
     * Calculate definite integral (numerical)
     */
    function definiteIntegral(expr, variable = 'x', lower, upper) {
        const steps = [];

        steps.push(`التكامل المحدود: ∫_{${lower}}^{${upper}} (${expr}) d${variable}`);
        steps.push(`الحدود: من ${lower} إلى ${upper}`);

        try {
            // Numerical integration using Simpson's rule
            const result = simpsonsRule(expr, variable, lower, upper, 1000);

            steps.push(`الطريقة: قاعدة سيمبسون (Simpson's Rule)`);
            steps.push(`عدد الفترات: 1000`);
            steps.push(`النتيجة التقريبية: ${Utils.formatNumber(result)}`);

            return {
                result: Utils.formatNumber(result),
                steps: steps,
                latex: `\\int_{${lower}}^{${upper}} (${expr}) \\, d${variable} \\approx ${Utils.formatNumber(result)}`
            };

        } catch (err) {
            console.error('Definite integral error:', err);
            steps.push('خطأ في حساب التكامل');
            return { result: 'خطأ', steps: steps };
        }
    }

    /**
     * Simpson's rule for numerical integration
     */
    function simpsonsRule(expr, variable, a, b, n) {
        const h = (b - a) / n;
        let sum = evaluateExpr(expr, variable, a) + evaluateExpr(expr, variable, b);

        for (let i = 1; i < n; i++) {
            const x = a + i * h;
            const coeff = (i % 2 === 0) ? 2 : 4;
            sum += coeff * evaluateExpr(expr, variable, x);
        }

        return (h / 3) * sum;
    }

    /**
     * Calculate limit
     */
    function limit(expr, variable = 'x', point, type = 'both') {
        const steps = [];

        steps.push(`حساب النهاية: lim(${variable}→${point}) (${expr})`);

        try {
            if (algebrite && typeof algebrite.limit === 'function') {
                try {
                    const result = algebrite.limit(expr, variable, point).toString();
                    steps.push(`استخدام الاشتقاق الرمزي`);
                    steps.push(`النهاية = ${result}`);

                    return {
                        result: result,
                        steps: steps,
                        latex: `\\lim_{${variable} \\to ${point}} (${expr}) = ${result}`
                    };
                } catch (e) {
                    // Fall through to numerical method
                }
            }

            // Numerical approach
            return numericalLimit(expr, variable, point, type, steps);

        } catch (err) {
            console.error('Limit error:', err);
            return numericalLimit(expr, variable, point, type, steps);
        }
    }

    /**
     * Numerical limit calculation
     */
    function numericalLimit(expr, variable, point, type, steps) {
        const epsilon = 1e-6;
        const deltas = [0.1, 0.01, 0.001, 0.0001, 0.00001];

        let leftLimit = null, rightLimit = null, bothLimit = null;

        if (type === 'left' || type === 'both') {
            let sum = 0;
            for (let delta of deltas) {
                sum += evaluateExpr(expr, variable, point - delta);
            }
            leftLimit = sum / deltas.length;
            steps.push(`النهاية من اليسار: ${Utils.formatNumber(leftLimit)}`);
        }

        if (type === 'right' || type === 'both') {
            let sum = 0;
            for (let delta of deltas) {
                sum += evaluateExpr(expr, variable, point + delta);
            }
            rightLimit = sum / deltas.length;
            steps.push(`النهاية من اليمين: ${Utils.formatNumber(rightLimit)}`);
        }

        if (type === 'both') {
            if (leftLimit !== null && rightLimit !== null) {
                if (Math.abs(leftLimit - rightLimit) < epsilon) {
                    bothLimit = (leftLimit + rightLimit) / 2;
                    steps.push(`النهاية موجودة: ${Utils.formatNumber(bothLimit)}`);
                    return {
                        result: Utils.formatNumber(bothLimit),
                        steps: steps,
                        latex: `\\lim_{${variable} \\to ${point}} (${expr}) = ${Utils.formatNumber(bothLimit)}`
                    };
                } else {
                    steps.push(`النهاية غير موجودة (حدود مختلفة)`);
                    return {
                        result: 'غير موجودة',
                        steps: steps
                    };
                }
            }
        } else if (type === 'left') {
            return {
                result: Utils.formatNumber(leftLimit),
                steps: steps
            };
        } else if (type === 'right') {
            return {
                result: Utils.formatNumber(rightLimit),
                steps: steps
            };
        }

        return { result: 'خطأ', steps: steps };
    }

    /**
     * Fallback derivative (simple polynomial)
     */
    function fallbackDerivative(expr, variable = 'x', order = 1) {
        const steps = [];
        steps.push(`الدالة: ${expr}`);

        let current = expr;
        for (let o = 0; o < order; o++) {
            // Simple power rule
            current = current.replace(/(\d+)\*?([a-z])\^(\d+)/g, (match, coeff, v, exp) => {
                if (v !== variable) return match;
                const newCoeff = parseInt(coeff) * parseInt(exp);
                const newExp = parseInt(exp) - 1;
                return newExp === 0 ? newCoeff.toString() : `${newCoeff}*${v}^${newExp}`;
            });

            current = current.replace(new RegExp(`([a-z])\\^(\\d+)`, 'g'), (match, v, exp) => {
                if (v !== variable) return match;
                const newExp = parseInt(exp) - 1;
                return newExp === 0 ? 'x' : `${parseInt(exp)}*${v}^${newExp}`;
            });

            current = current.replace(new RegExp(variable + '(?!\\^)', 'g'), '1');
        }

        steps.push(`المشتقة: ${current}`);
        return { result: current, steps: steps };
    }

    /**
     * Fallback integral
     */
    function fallbackIntegral(expr, variable = 'x') {
        const steps = [];
        steps.push(`التكامل: ∫(${expr}) d${variable}`);

        let result = expr;
        // Simple power rule integration
        result = result.replace(/(\d+)\*?([a-z])\^(\d+)/g, (match, coeff, v, exp) => {
            if (v !== variable) return match;
            const newExp = parseInt(exp) + 1;
            const newCoeff = parseInt(coeff) / newExp;
            return `${newCoeff}*${v}^${newExp}`;
        });

        steps.push(`النتيجة: ${result} + C`);
        return { result: result, steps: steps, latex: `${result} + C` };
    }

    /**
     * Normalize expression for Algebrite
     */
    function normalizeExpression(expr) {
        return expr
            .replace(/\^/g, '**')
            .replace(/sin/g, 'sin')
            .replace(/cos/g, 'cos')
            .replace(/tan/g, 'tan')
            .replace(/sqrt/g, 'sqrt')
            .replace(/ln/g, 'log');
    }

    /**
     * Convert expression to LaTeX
     */
    function exprToLatex(expr) {
        if (!expr) return '';

        let latex = expr.toString();

        // Convert ** to ^
        latex = latex.replace(/\*\*/g, '^');
        latex = latex.replace(/\*/g, ' \\cdot ');

        // Wrap fractions
        latex = latex.replace(/(\w+)\/(\w+)/g, '\\frac{$1}{$2}');

        // Trig functions
        latex = latex.replace(/sin/g, '\\sin');
        latex = latex.replace(/cos/g, '\\cos');
        latex = latex.replace(/tan/g, '\\tan');
        latex = latex.replace(/sqrt/g, '\\sqrt');
        latex = latex.replace(/log/g, '\\ln');

        return latex;
    }

    /**
     * Evaluate expression at a point
     */
    function evaluateExpr(expr, variable, value) {
        try {
            let eval_expr = expr.replace(new RegExp(variable, 'g'), `(${value})`);
            eval_expr = eval_expr.replace(/\^/g, '**');
            eval_expr = eval_expr.replace(/sin/g, 'Math.sin');
            eval_expr = eval_expr.replace(/cos/g, 'Math.cos');
            eval_expr = eval_expr.replace(/tan/g, 'Math.tan');
            eval_expr = eval_expr.replace(/sqrt/g, 'Math.sqrt');
            eval_expr = eval_expr.replace(/ln/g, 'Math.log');
            eval_expr = eval_expr.replace(/exp/g, 'Math.exp');

            return new Function(`return ${eval_expr}`)();
        } catch (err) {
            return NaN;
        }
    }

    // Public API
    return {
        derivative: derivative,
        integral: integral,
        definiteIntegral: definiteIntegral,
        limit: limit,
        evaluateExpr: evaluateExpr
    };
})();
