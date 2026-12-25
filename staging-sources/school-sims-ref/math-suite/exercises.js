/**
 * Exercises Module - Load and display math exercises with solutions
 */

const Exercises = (() => {
    'use strict';

    let exercisesData = [];
    let currentExercise = null;

    /**
     * Load exercises from JSON file
     */
    async function loadExercises() {
        try {
            const response = await fetch('exercises.json');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            exercisesData = await response.json();

            // Update stats
            const statsEl = document.getElementById('totalExercises');
            if (statsEl) {
                statsEl.textContent = exercisesData.length;
            }

            return exercisesData;
        } catch (err) {
            console.error('Error loading exercises:', err);
            exercisesData = getDefaultExercises();
            return exercisesData;
        }
    }

    /**
     * Get default exercises if loading fails
     */
    function getDefaultExercises() {
        return [
            {
                id: 1,
                topic: 'مشتقة',
                type: 'derivative',
                q: '$$f(x) = x^3 + 5x^2 - 3x + 2$$',
                qText: 'احسب مشتقة f(x) = x³ + 5x² - 3x + 2',
                a: '$$f\'(x) = 3x^2 + 10x - 3$$',
                steps: [
                    'نطبق قاعدة القوة على كل حد',
                    'مشتقة x³ = 3x²',
                    'مشتقة 5x² = 10x',
                    'مشتقة -3x = -3',
                    'مشتقة 2 = 0',
                    'النتيجة: f\'(x) = 3x² + 10x - 3'
                ]
            },
            {
                id: 2,
                topic: 'تكامل',
                type: 'integral',
                q: '$$\\int (4x^3 - 6x) dx$$',
                qText: 'احسب التكامل غير المحدود ∫(4x³ - 6x) dx',
                a: '$$x^4 - 3x^2 + C$$',
                steps: [
                    'نطبق قاعدة القوة للتكامل: ∫xⁿ dx = x^(n+1)/(n+1)',
                    'تكامل 4x³ = 4 × x⁴/4 = x⁴',
                    'تكامل -6x = -6 × x²/2 = -3x²',
                    'إضافة ثابت التكامل C',
                    'النتيجة: x⁴ - 3x² + C'
                ]
            },
            {
                id: 3,
                topic: 'نهاية',
                type: 'limit',
                q: '$$\\lim_{x \\to 2} (x^2 + 3x - 1)$$',
                qText: 'احسب النهاية: lim(x→2) (x² + 3x - 1)',
                a: '$$9$$',
                steps: [
                    'بما أن الدالة متصلة عند x = 2',
                    'نعوض x = 2 مباشرة',
                    '(2)² + 3(2) - 1 = 4 + 6 - 1 = 9',
                    'النهاية = 9'
                ]
            },
            {
                id: 4,
                topic: 'مصفوفة',
                type: 'matrix',
                q: '$$A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$$\nاحسب محدد المصفوفة',
                qText: 'احسب محدد A = [[1,2],[3,4]]',
                a: '$$\\text{det}(A) = -2$$',
                steps: [
                    'للمصفوفة 2×2: det = ad - bc',
                    'det(A) = (1)(4) - (2)(3)',
                    'det(A) = 4 - 6 = -2'
                ]
            },
            {
                id: 5,
                topic: 'مشتقة',
                type: 'derivative',
                q: '$$f(x) = \\sin(x) + \\cos(x)$$',
                qText: 'احسب مشتقة f(x) = sin(x) + cos(x)',
                a: '$$f\'(x) = \\cos(x) - \\sin(x)$$',
                steps: [
                    'مشتقة sin(x) = cos(x)',
                    'مشتقة cos(x) = -sin(x)',
                    'بجمع المشتقات',
                    'f\'(x) = cos(x) - sin(x)'
                ]
            },
            {
                id: 6,
                topic: 'تكامل',
                type: 'integral',
                q: '$$\\int_0^1 2x dx$$',
                qText: 'احسب التكامل المحدود ∫₀¹ 2x dx',
                a: '$$1$$',
                steps: [
                    'الدالة الأصلية: ∫2x dx = x²',
                    'تطبيق حدود التكامل',
                    '[x²]₀¹ = (1)² - (0)² = 1'
                ]
            }
        ];
    }

    /**
     * Get random exercise
     */
    function getRandomExercise() {
        if (exercisesData.length === 0) {
            return null;
        }
        return exercisesData[Math.floor(Math.random() * exercisesData.length)];
    }

    /**
     * Filter exercises by type
     */
    function filterExercises(type) {
        if (!type) return exercisesData;
        return exercisesData.filter(ex => ex.type === type);
    }

    /**
     * Display exercise
     */
    function displayExercise(exercise) {
        if (!exercise) return;

        currentExercise = exercise;

        // Display question
        const questionEl = document.getElementById('exerciseQuestion');
        if (questionEl) {
            questionEl.innerHTML = '';
            if (exercise.q) {
                questionEl.textContent = exercise.q;
                setTimeout(() => {
                    if (typeof katex !== 'undefined') {
                        try {
                            katex.render(exercise.q, questionEl, {
                                throwOnError: false,
                                displayMode: true
                            });
                        } catch (e) {
                            questionEl.textContent = exercise.qText || exercise.q;
                        }
                    }
                }, 0);
            }
        }

        // Display exercise info
        const numberEl = document.getElementById('exerciseNumber');
        const typeEl = document.getElementById('exerciseType');

        if (numberEl) numberEl.textContent = `التمرين #${exercise.id}`;
        if (typeEl) {
            typeEl.textContent = exercise.topic;
            const typeMap = {
                'derivative': 'مشتقة',
                'integral': 'تكامل',
                'limit': 'نهاية',
                'matrix': 'مصفوفة'
            };
            typeEl.textContent = typeMap[exercise.type] || exercise.topic;
        }

        // Hide solution
        const solutionBox = document.getElementById('exerciseSolution');
        if (solutionBox) {
            solutionBox.style.display = 'none';
        }

        // Reset button text
        const showBtn = document.getElementById('showSolutionBtn');
        if (showBtn) {
            showBtn.textContent = 'عرض الحل';
        }
    }

    /**
     * Show solution
     */
    function showSolution(exercise = currentExercise) {
        if (!exercise) return;

        const solutionBox = document.getElementById('exerciseSolution');
        const answerEl = document.getElementById('exerciseAnswer');
        const explanationEl = document.getElementById('exerciseExplanation');
        const showBtn = document.getElementById('showSolutionBtn');

        if (solutionBox) {
            solutionBox.style.display = solutionBox.style.display === 'none' ? 'block' : 'none';

            if (solutionBox.style.display === 'block') {
                showBtn.textContent = 'إخفاء الحل';

                // Display answer
                if (answerEl && exercise.a) {
                    answerEl.textContent = '';
                    answerEl.textContent = exercise.a;

                    setTimeout(() => {
                        if (typeof katex !== 'undefined') {
                            try {
                                katex.render(exercise.a, answerEl, {
                                    throwOnError: false,
                                    displayMode: true
                                });
                            } catch (e) {
                                console.error('KaTeX error:', e);
                            }
                        }
                    }, 0);
                }

                // Display explanation
                if (explanationEl) {
                    explanationEl.innerHTML = '';

                    if (Array.isArray(exercise.steps)) {
                        const stepsHtml = exercise.steps.map((step, idx) => {
                            return `<div class="step"><strong>الخطوة ${idx + 1}:</strong> ${step}</div>`;
                        }).join('');

                        explanationEl.innerHTML = stepsHtml;
                    }
                }
            } else {
                showBtn.textContent = 'عرض الحل';
            }
        }
    }

    /**
     * Initialize exercises UI
     */
    function init() {
        // Load exercises
        loadExercises();

        // Random exercise button
        const randomBtn = document.getElementById('randomExerciseBtn');
        if (randomBtn) {
            randomBtn.addEventListener('click', () => {
                const filter = document.getElementById('exerciseFilter')?.value;
                const filtered = filterExercises(filter);
                if (filtered.length > 0) {
                    const exercise = filtered[Math.floor(Math.random() * filtered.length)];
                    displayExercise(exercise);
                }
            });
        }

        // Filter exercises
        const filterSelect = document.getElementById('exerciseFilter');
        if (filterSelect) {
            filterSelect.addEventListener('change', () => {
                const filtered = filterExercises(filterSelect.value);
                if (filtered.length > 0) {
                    displayExercise(filtered[0]);
                }
            });
        }

        // Show/hide solution
        const showBtn = document.getElementById('showSolutionBtn');
        if (showBtn) {
            showBtn.addEventListener('click', showSolution);
        }

        // Display first exercise
        if (exercisesData.length > 0) {
            displayExercise(exercisesData[0]);
        }
    }

    // Auto-initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Public API
    return {
        loadExercises: loadExercises,
        getRandomExercise: getRandomExercise,
        filterExercises: filterExercises,
        displayExercise: displayExercise,
        showSolution: showSolution,
        init: init
    };
})();
