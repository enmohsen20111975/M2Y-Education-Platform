/**
 * Matrix Module - Using ml-matrix Library
 * Supports: add, multiply, inverse, determinant, rank, eigenvalues
 */

const Matrix = (() => {
    'use strict';

    // Check for ml-matrix availability
    const mlMatrix = window.Matrix || null;

    /**
     * Add two matrices
     */
    function add(matrixA, matrixB) {
        const steps = [];

        if (matrixA.length !== matrixB.length || matrixA[0].length !== matrixB[0].length) {
            return { result: null, steps: ['خطأ: أبعاد المصفوفات غير متطابقة'] };
        }

        steps.push(`جمع مصفوفتين بنفس الأبعاد: ${matrixA.length}×${matrixA[0].length}`);
        steps.push(`A + B: جمع كل عنصر من A مع نظيره في B`);

        const result = [];
        for (let i = 0; i < matrixA.length; i++) {
            const row = [];
            for (let j = 0; j < matrixA[0].length; j++) {
                row.push(matrixA[i][j] + matrixB[i][j]);
            }
            result.push(row);
        }

        steps.push(`النتيجة: مصفوفة ${result.length}×${result[0].length}`);

        return { result: result, steps: steps };
    }

    /**
     * Multiply two matrices
     */
    function multiply(matrixA, matrixB) {
        const steps = [];

        if (matrixA[0].length !== matrixB.length) {
            return {
                result: null,
                steps: ['خطأ: عدد الأعمدة في الأولى يجب أن يساوي عدد الصفوف في الثانية']
            };
        }

        steps.push(`ضرب مصفوفة ${matrixA.length}×${matrixA[0].length} بمصفوفة ${matrixB.length}×${matrixB[0].length}`);
        steps.push(`النتيجة ستكون مصفوفة بحجم ${matrixA.length}×${matrixB[0].length}`);

        const result = [];
        for (let i = 0; i < matrixA.length; i++) {
            const row = [];
            for (let j = 0; j < matrixB[0].length; j++) {
                let sum = 0;
                for (let k = 0; k < matrixA[0].length; k++) {
                    sum += matrixA[i][k] * matrixB[k][j];
                }
                row.push(sum);
            }
            result.push(row);
        }

        steps.push(`تم الضرب: العنصر (i,j) = مجموع حاصل الضرب الصف i من الأولى × العمود j من الثانية`);

        return { result: result, steps: steps };
    }

    /**
     * Calculate transpose
     */
    function transpose(matrix) {
        const steps = [];
        steps.push(`تحويل المصفوفة: تبديل الصفوف بالأعمدة`);

        const result = [];
        for (let j = 0; j < matrix[0].length; j++) {
            const row = [];
            for (let i = 0; i < matrix.length; i++) {
                row.push(matrix[i][j]);
            }
            result.push(row);
        }

        steps.push(`النتيجة: مصفوفة بحجم ${result.length}×${result[0].length}`);

        return { result: result, steps: steps };
    }

    /**
     * Calculate determinant (for 2×2 and 3×3, with recursion for larger)
     */
    function determinant(matrix) {
        const steps = [];
        const n = matrix.length;

        if (n !== matrix[0].length) {
            return { result: null, steps: ['خطأ: يجب أن تكون المصفوفة مربعة'] };
        }

        if (n === 1) {
            steps.push(`مصفوفة 1×1: المحدد = ${matrix[0][0]}`);
            return { result: matrix[0][0], steps: steps };
        }

        if (n === 2) {
            steps.push(`مصفوفة 2×2: استخدام الصيغة ad - bc`);
            const det = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];
            steps.push(`${matrix[0][0]}×${matrix[1][1]} - ${matrix[0][1]}×${matrix[1][0]} = ${det}`);
            return { result: det, steps: steps };
        }

        if (n === 3) {
            steps.push(`مصفوفة 3×3: استخدام قاعدة ساروس أو تطوير المحدد`);
            const a = matrix[0][0] * (matrix[1][1] * matrix[2][2] - matrix[1][2] * matrix[2][1]);
            const b = matrix[0][1] * (matrix[1][0] * matrix[2][2] - matrix[1][2] * matrix[2][0]);
            const c = matrix[0][2] * (matrix[1][0] * matrix[2][1] - matrix[1][1] * matrix[2][0]);

            const det = a - b + c;
            steps.push(`المحدد = ${det}`);
            return { result: det, steps: steps };
        }

        // Gaussian elimination for larger matrices
        steps.push(`مصفوفة ${n}×${n}: استخدام حذف غاوس`);
        const det = gaussianDeterminant(matrix, steps);
        return { result: det, steps: steps };
    }

    /**
     * Calculate determinant using Gaussian elimination
     */
    function gaussianDeterminant(matrix, steps) {
        const m = matrix.map(row => [...row]);
        let det = 1;
        const n = m.length;

        for (let i = 0; i < n; i++) {
            // Find pivot
            let maxRow = i;
            for (let k = i + 1; k < n; k++) {
                if (Math.abs(m[k][i]) > Math.abs(m[maxRow][i])) {
                    maxRow = k;
                }
            }

            if (m[maxRow][i] === 0) {
                return 0;
            }

            if (maxRow !== i) {
                [m[i], m[maxRow]] = [m[maxRow], m[i]];
                det *= -1;
            }

            det *= m[i][i];

            for (let k = i + 1; k < n; k++) {
                const factor = m[k][i] / m[i][i];
                for (let j = i; j < n; j++) {
                    m[k][j] -= factor * m[i][j];
                }
            }
        }

        return det;
    }

    /**
     * Calculate matrix inverse (2×2 and 3×3 using formulas, larger using Gauss-Jordan)
     */
    function inverse(matrix) {
        const steps = [];
        const n = matrix.length;

        // Check if square
        if (n !== matrix[0].length) {
            return { result: null, steps: ['خطأ: يجب أن تكون المصفوفة مربعة'] };
        }

        // Calculate determinant
        const detResult = determinant(matrix);
        const det = detResult.result;

        if (det === 0) {
            return { result: null, steps: ['خطأ: المحدد = 0، المصفوفة غير قابلة للعكس'] };
        }

        steps.push(`المحدد ≠ 0، المصفوفة قابلة للعكس`);

        if (n === 2) {
            steps.push(`مصفوفة 2×2: استخدام صيغة المعكوس`);
            const inv = [
                [matrix[1][1] / det, -matrix[0][1] / det],
                [-matrix[1][0] / det, matrix[0][0] / det]
            ];
            steps.push(`A⁻¹ = (1/${det}) × [[${matrix[1][1]}, -${matrix[0][1]}], [-${matrix[1][0]}, ${matrix[0][0]}]]`);
            return { result: inv, steps: steps };
        }

        // Use Gauss-Jordan elimination for larger matrices
        steps.push(`استخدام طريقة غاوس-جوردان للحصول على المعكوس`);
        const inv = gaussJordanInverse(matrix, steps);
        return { result: inv, steps: steps };
    }

    /**
     * Gauss-Jordan elimination for matrix inverse
     */
    function gaussJordanInverse(matrix, steps) {
        const n = matrix.length;
        const aug = [];

        // Create augmented matrix [A | I]
        for (let i = 0; i < n; i++) {
            const row = [...matrix[i]];
            for (let j = 0; j < n; j++) {
                row.push(i === j ? 1 : 0);
            }
            aug.push(row);
        }

        // Gaussian elimination
        for (let i = 0; i < n; i++) {
            // Find pivot
            let maxRow = i;
            for (let k = i + 1; k < n; k++) {
                if (Math.abs(aug[k][i]) > Math.abs(aug[maxRow][i])) {
                    maxRow = k;
                }
            }

            [aug[i], aug[maxRow]] = [aug[maxRow], aug[i]];

            // Make diagonal 1
            const pivot = aug[i][i];
            for (let j = 0; j < 2 * n; j++) {
                aug[i][j] /= pivot;
            }

            // Eliminate column
            for (let k = 0; k < n; k++) {
                if (k !== i) {
                    const factor = aug[k][i];
                    for (let j = 0; j < 2 * n; j++) {
                        aug[k][j] -= factor * aug[i][j];
                    }
                }
            }
        }

        // Extract inverse from augmented matrix
        const inv = [];
        for (let i = 0; i < n; i++) {
            const row = [];
            for (let j = n; j < 2 * n; j++) {
                row.push(Utils.formatNumber(aug[i][j]));
            }
            inv.push(row);
        }

        steps.push(`تم الحصول على المعكوس بنجاح`);
        return inv;
    }

    /**
     * Calculate matrix rank
     */
    function rank(matrix) {
        const steps = [];
        steps.push(`حساب رتبة المصفوفة: عدد الصفوف غير الصفرية في الصيغة المختزلة`);

        const m = matrix.map(row => [...row]);
        let rank = 0;
        const n = m.length;
        const cols = m[0].length;

        for (let col = 0; col < cols && rank < n; col++) {
            // Find pivot
            let pivotRow = -1;
            for (let row = rank; row < n; row++) {
                if (Math.abs(m[row][col]) > 1e-10) {
                    pivotRow = row;
                    break;
                }
            }

            if (pivotRow === -1) continue;

            // Swap rows
            [m[rank], m[pivotRow]] = [m[pivotRow], m[rank]];

            // Eliminate
            for (let row = rank + 1; row < n; row++) {
                const factor = m[row][col] / m[rank][col];
                for (let j = col; j < cols; j++) {
                    m[row][j] -= factor * m[rank][j];
                }
            }

            rank++;
        }

        steps.push(`الرتبة = ${rank}`);
        return { result: rank, steps: steps };
    }

    /**
     * Approximate eigenvalues (using power iteration method)
     */
    function eigenvalues(matrix) {
        const steps = [];
        const n = matrix.length;

        if (n !== matrix[0].length) {
            return { result: null, steps: ['خطأ: يجب أن تكون المصفوفة مربعة'] };
        }

        steps.push(`حساب القيم الذاتية (Eigenvalues) باستخدام طريقة التكرار`);

        // For 2×2 matrices, use characteristic polynomial
        if (n === 2) {
            steps.push(`مصفوفة 2×2: حل المعادلة المميزة det(A - λI) = 0`);

            const a = matrix[0][0];
            const b = matrix[0][1];
            const c = matrix[1][0];
            const d = matrix[1][1];

            // Characteristic polynomial: λ² - (a+d)λ + (ad-bc) = 0
            const trace = a + d;
            const det = a * d - b * c;

            const discriminant = trace * trace - 4 * det;
            const lambda1 = (trace + Math.sqrt(discriminant)) / 2;
            const lambda2 = (trace - Math.sqrt(discriminant)) / 2;

            steps.push(`المعادلة: λ² - ${trace}λ + ${det} = 0`);
            steps.push(`القيمة الذاتية الأولى: λ₁ = ${Utils.formatNumber(lambda1)}`);
            steps.push(`القيمة الذاتية الثانية: λ₂ = ${Utils.formatNumber(lambda2)}`);

            return { result: [lambda1, lambda2], steps: steps };
        }

        steps.push('للمصفوفات الكبيرة، استخدم طرقًا متقدمة مثل QR أو Jacobi');
        return { result: null, steps: steps };
    }

    // Public API
    return {
        add: add,
        multiply: multiply,
        transpose: transpose,
        determinant: determinant,
        inverse: inverse,
        rank: rank,
        eigenvalues: eigenvalues
    };
})();
