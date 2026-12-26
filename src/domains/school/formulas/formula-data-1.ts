/**
 * Unified Visual Formula Encyclopedia — data part 1 (S3-FOX).
 * Branches: Foundations, Calculus, Algebra, Solid Geometry.
 * `latex` fields are pure LaTeX (rendered via MathText); Arabic lives in prose fields.
 */
export type FormulaBranch =
  | "foundations"
  | "calculus"
  | "algebra"
  | "solid-geometry"
  | "statics"
  | "dynamics"
  | "electricity"
  | "electromagnetism"
  | "modern-physics";

export interface FormulaVariable {
  symbol: string;
  meaningAr: string;
  unit: string;
}

export interface FormulaEntry {
  id: string;
  branch: FormulaBranch;
  group: string;
  titleAr: string;
  titleEn: string;
  latex: string;
  variables: FormulaVariable[];
  whenToUseAr: string;
  visual: string;
}

export const FORMULAS_PART1: FormulaEntry[] = [
  // ─── Foundations (التأسيس) ───
  { id: "f-fraction-add", branch: "foundations", group: "الكسور", titleAr: "جمع الكسور المختلفة المقامات", titleEn: "Adding fractions (LCM denominators)", latex: "\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd}", variables: [{ symbol: "a, c", meaningAr: "البسطان", unit: "" }, { symbol: "b, d", meaningAr: "المقامان", unit: "" }], whenToUseAr: "عند جمع أو طرح كسور مختلفة المقامات — وحّد المقام أولًا", visual: "fraction-bar" },
  { id: "f-fraction-mult", branch: "foundations", group: "الكسور", titleAr: "ضرب وقسمة الكسور", titleEn: "Multiplying & dividing fractions", latex: "\\frac{a}{b} \\times \\frac{c}{d} = \\frac{ac}{bd}, \\quad \\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}", variables: [{ symbol: "d/c", meaningAr: "المقلوب عند القسمة", unit: "" }], whenToUseAr: "الضرب مباشر، والقسمة اقلب الكسر الثاني ثم اضرب", visual: "fraction-bar" },
  { id: "f-lcm-gcd", branch: "foundations", group: "المضاعفات والقواسم", titleAr: "المضاعف المشترك الأصغر والقاسم المشترك الأكبر", titleEn: "LCM & GCD", latex: "\\text{LCM}(a,b) \\times \\text{GCD}(a,b) = a \\times b", variables: [{ symbol: "a, b", meaningAr: "عددان صحيحان", unit: "" }], whenToUseAr: "لتوحيد المقامات أو تبسيط النسب — المنتج يعطيك واحدًا من الآخر فورًا", visual: "number-line" },
  { id: "f-ratio-prop", branch: "foundations", group: "النسبة والتناسب", titleAr: "التناسب الطردي والعكسي", titleEn: "Direct & inverse proportion", latex: "\\frac{x_1}{y_1} = \\frac{x_2}{y_2}, \\quad x_1 y_1 = x_2 y_2", variables: [{ symbol: "x, y", meaningAr: "المتغيران المتناسبان", unit: "" }], whenToUseAr: "الطردي: النسبة ثابتة (سعر وكمية). العكسي: حاصل الضرب ثابت (سرعة وزمن)", visual: "proportion-scale" },
  { id: "f-percent", branch: "foundations", group: "النسبة المئوية", titleAr: "النسبة المئوية والزيادة والنقصان", titleEn: "Percentage change", latex: "\\text{نسبة التغير} = \\frac{\\text{الجديد} - \\text{القديم}}{\\text{القديم}} \\times 100\\%", variables: [{ symbol: "القديم", meaningAr: "القيمة المرجعية", unit: "%" }], whenToUseAr: "أي سؤال زيادة أو نقصان مئوي — اقسم على القيمة القديمة دائمًا", visual: "proportion-scale" },
  { id: "f-power-rules", branch: "foundations", group: "الأسس", titleAr: "قوانين الأسس الأساسية", titleEn: "Laws of exponents", latex: "a^m \\times a^n = a^{m+n}, \\quad (a^m)^n = a^{mn}, \\quad a^0 = 1", variables: [{ symbol: "a", meaningAr: "الأساس (لا يساوي صفرًا)", unit: "" }, { symbol: "m, n", meaningAr: "الأسان", unit: "" }], whenToUseAr: "تبسيط أي تعبير قوى — الأسس تُجمع عند الضرب وتُضرب عند رفع قوة لقوة", visual: "power-tower" },
  { id: "f-negative-power", branch: "foundations", group: "الأسس", titleAr: "الأس السالب والأس الكسري", titleEn: "Negative & fractional exponents", latex: "a^{-n} = \\frac{1}{a^n}, \\quad a^{\\frac{m}{n}} = \\sqrt[n]{a^m}", variables: [{ symbol: "n", meaningAr: "ترتيب الجذر", unit: "" }], whenToUseAr: "الأس السالب يقلب الكسر، والأس الكسري يحولك للجذور مباشرة", visual: "power-tower" },
  { id: "f-surd-rules", branch: "foundations", group: "الجذور", titleAr: "قوانين الجذور (الصور الصمّاء)", titleEn: "Surds rules", latex: "\\sqrt{a}\\times\\sqrt{b} = \\sqrt{ab}, \\quad \\sqrt{\\frac{a}{b}} = \\frac{\\sqrt{a}}{\\sqrt{b}}", variables: [{ symbol: "a, b", meaningAr: "عددان غير سالبين", unit: "" }], whenToUseAr: "لتبسيط الجذور وترشيد المقامات قبل الامتحان", visual: "square-root" },
  { id: "f-area-rect", branch: "foundations", group: "المساحات والمحيطات", titleAr: "مساحة ومحيط المستطيل والمربع والمثلث", titleEn: "Rectangle, square & triangle area", latex: "S = l \\times w, \\quad S = s^2, \\quad S = \\frac{1}{2} b h", variables: [{ symbol: "l, w", meaningAr: "الطول والعرض", unit: "m" }, { symbol: "b, h", meaningAr: "قاعدة المثلث وارتفاعه", unit: "m" }], whenToUseAr: "أساس كل مساحات الهندسة — احفظها قبل أي شيء أعقد", visual: "rectangle-shape" },
  { id: "f-area-circle", branch: "foundations", group: "المساحات والمحيطات", titleAr: "مساحة ومحيط الدائرة", titleEn: "Circle area & circumference", latex: "S = \\pi r^2, \\quad P = 2 \\pi r", variables: [{ symbol: "r", meaningAr: "نصف القطر", unit: "m" }, { symbol: "\\pi", meaningAr: "نسبة الدائرة ≈ 3.1416", unit: "" }], whenToUseAr: "كل مسائل القطع والأسطوانة تبنى عليها", visual: "circle-shape" },
  { id: "f-pythagoras", branch: "foundations", group: "فيثاغورس", titleAr: "نظرية فيثاغورس", titleEn: "Pythagorean theorem", latex: "c^2 = a^2 + b^2", variables: [{ symbol: "c", meaningAr: "الوتر", unit: "m" }, { symbol: "a, b", meaningAr: "ضلعا القائمة", unit: "m" }], whenToUseAr: "أي مثلث قائم الزاوية — الوتر دائمًا أكبر ضلع", visual: "right-triangle" },
  { id: "f-special-triangles", branch: "foundations", group: "فيثاغورس", titleAr: "المثلثات الخاصة 45-45-90 و 30-60-90", titleEn: "Special right triangles", latex: "45^\\circ: \\; l : l : l\\sqrt{2}, \\quad 30^\\circ: \\; l : l\\sqrt{3} : 2l", variables: [{ symbol: "l", meaningAr: "الضلع الأصغر", unit: "m" }], whenToUseAr: "بدون آلة حاسبة: قيم الزوايا الخاصة كلها من هذين المثلثين", visual: "right-triangle" },

  // ─── Algebra (الجبر) ───
  { id: "a-quadratic-formula", branch: "algebra", group: "المعادلات التربيعية", titleAr: "القانون العام", titleEn: "Quadratic formula", latex: "x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}", variables: [{ symbol: "a, b, c", meaningAr: "معاملات المعادلة ax²+bx+c=0", unit: "" }], whenToUseAr: "حل أي معادلة تربيعية لا تحلل بعوامل بسهولة", visual: "parabola-shape" },
  { id: "a-discriminant", branch: "algebra", group: "المعادلات التربيعية", titleAr: "المميز وطبيعة الجذور", titleEn: "Discriminant", latex: "\\Delta = b^2 - 4ac", variables: [{ symbol: "\\Delta", meaningAr: "المميز", unit: "" }], whenToUseAr: "قبل الحل: Δ>0 جذران مختلفان، Δ=0 جذر مضاعف، Δ<0 جذران مركبان", visual: "parabola-shape" },
  { id: "a-sum-product-roots", branch: "algebra", group: "المعادلات التربيعية", titleAr: "مجموع وناتج الجذرين", titleEn: "Sum & product of roots", latex: "x_1 + x_2 = -\\frac{b}{a}, \\quad x_1 x_2 = \\frac{c}{a}", variables: [{ symbol: "x_1, x_2", meaningAr: "جذرا المعادلة", unit: "" }], whenToUseAr: "تأكد من الحل أو ابنِ معادلة من جذريها فورًا", visual: "parabola-shape" },
  { id: "a-diff-squares", branch: "algebra", group: "التحليل الجبري", titleAr: "فرق مربعين", titleEn: "Difference of two squares", latex: "a^2 - b^2 = (a-b)(a+b)", variables: [{ symbol: "a, b", meaningAr: "حدّا الفرق", unit: "" }], whenToUseAr: "أسرع تحليل — ابحث عنه أولًا في أي مقدار", visual: "factoring-box" },
  { id: "a-perfect-square", branch: "algebra", group: "التحليل الجبري", titleAr: "المربع الكامل", titleEn: "Perfect square trinomial", latex: "a^2 \\pm 2ab + b^2 = (a \\pm b)^2", variables: [{ symbol: "2ab", meaningAr: "حد الأوسط = ضعف حاصل ضرب الجذرين", unit: "" }], whenToUseAr: "إذا كان حد الأوسط ضعف جذر طرفي الوسطى فالمقدار مربع كامل", visual: "factoring-box" },
  { id: "a-cubes", branch: "algebra", group: "التحليل الجبري", titleAr: "مجموع وفرق مكعبين", titleEn: "Sum & difference of cubes", latex: "a^3 \\pm b^3 = (a \\pm b)(a^2 \\mp ab + b^2)", variables: [{ symbol: "a, b", meaningAr: "جذرا المكعبين", unit: "" }], whenToUseAr: "عند ظهور مكعبين — الإشارة الأولى كما هي والثانية تنقلب", visual: "factoring-box" },
  { id: "a-grouping", branch: "algebra", group: "التحليل الجبري", titleAr: "التحليل بالتجميع", titleEn: "Factoring by grouping", latex: "ax + ay + bx + by = (a+b)(x+y)", variables: [{ symbol: "a+b", meaningAr: "العامل المشترك بعد التجميع", unit: "" }], whenToUseAr: "أربع حدود بلا عامل مشترك عام — جمّع ثنين وثنين", visual: "factoring-box" },
  { id: "a-log-laws", branch: "algebra", group: "اللوغاريتمات", titleAr: "قوانين اللوغاريتمات", titleEn: "Laws of logarithms", latex: "\\log_a(MN) = \\log_a M + \\log_a N, \\quad \\log_a M^n = n\\log_a M", variables: [{ symbol: "a", meaningAr: "الأساس a>0 و a≠1", unit: "" }], whenToUseAr: "تحويل الضرب لجمع والأس لضرب لتبسيط المعادلات الأسية", visual: "log-curve" },
  { id: "a-log-change", branch: "algebra", group: "اللوغاريتمات", titleAr: "تغيير أساس اللوغاريتم", titleEn: "Change of base", latex: "\\log_a b = \\frac{\\log b}{\\log a} = \\frac{1}{\\log_b a}", variables: [{ symbol: "b", meaningAr: "العدد المطلوب", unit: "" }], whenToUseAr: "عندما لا تتوافق أساس الآلة الحاسبة مع الأساس المعطى", visual: "log-curve" },
  { id: "a-arithmetic-seq", branch: "algebra", group: "المتتاليات", titleAr: "الحد العام للمتتابعة الحسابية", titleEn: "Arithmetic sequence", latex: "a_n = a_1 + (n-1)d", variables: [{ symbol: "d", meaningAr: "الأساس (الفرق الثابت)", unit: "" }, { symbol: "n", meaningAr: "رقم الحد", unit: "" }], whenToUseAr: "متتابعة بفروق ثابتة — والجمع بالمجموع n(a1+an)/2", visual: "number-line" },
  { id: "a-geometric-seq", branch: "algebra", group: "المتتاليات", titleAr: "الحد العام للمتتابعة الهندسية", titleEn: "Geometric sequence", latex: "a_n = a_1 r^{n-1}", variables: [{ symbol: "r", meaningAr: "النسبة الثابتة بين الحدود", unit: "" }], whenToUseAr: "متتابعة بنسب ثابتة (نمو، فوائد مركبة، تفتت)", visual: "number-line" },

  // ─── Calculus (التفاضل والتكامل) ───
  { id: "c-limit-def", branch: "calculus", group: "النهايات", titleAr: "تعريف المشتقة بالنهاية", titleEn: "Derivative by limit", latex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x+h) - f(x)}{h}", variables: [{ symbol: "h", meaningAr: "خطوة الاقتراب المتناهية الصغر", unit: "" }], whenToUseAr: "أساس كل التفاضل — وميل المماس والسرعة اللحظية", visual: "tangent-line" },
  { id: "c-power-rule", branch: "calculus", group: "قواعد الاشتقاق", titleAr: "قاعدة القوة", titleEn: "Power rule", latex: "\\frac{d}{dx}(x^n) = n x^{n-1}", variables: [{ symbol: "n", meaningAr: "أس المتغير", unit: "" }], whenToUseAr: "أول قاعدة تطبقها على أي كثير حدود", visual: "tangent-line" },
  { id: "c-product-rule", branch: "calculus", group: "قواعد الاشتقاق", titleAr: "قاعدة الضرب والقسمة والسلسلة", titleEn: "Product, quotient & chain rules", latex: "(fg)' = f'g + fg', \\quad (f(g))' = f'(g) \\cdot g'(x)", variables: [{ symbol: "f, g", meaningAr: "دالتان قابلتان للاشتقاق", unit: "" }], whenToUseAr: "ضرب دالتين، أو دالة داخل دالة (مركبة)", visual: "tangent-line" },
  { id: "c-trig-deriv", branch: "calculus", group: "مشتقات خاصة", titleAr: "مشتقات الدوال المثلثية والأسية", titleEn: "Trig & exponential derivatives", latex: "(\\sin x)' = \\cos x, \\quad (\\cos x)' = -\\sin x, \\quad (e^x)' = e^x", variables: [{ symbol: "x", meaningAr: "بالراديان", unit: "rad" }], whenToUseAr: "حركة الاهتزازات والدوائر — انتبه للإشارة السالبة في الجيب تمام", visual: "wave-curve" },
  { id: "c-extrema-test", branch: "calculus", group: "القيم القصوى", titleAr: "اختبار المشتقة الثانية", titleEn: "Second derivative test", latex: "f'(x_0)=0: \\; f''(x_0)>0 \\Rightarrow \\text{min}, \\; f''(x_0)<0 \\Rightarrow \\text{max}", variables: [{ symbol: "x_0", meaningAr: "نقطة حرجة", unit: "" }], whenToUseAr: "بعد إبطال المشتقة الأولى حدد نوع القيمة القصوى فورًا", visual: "extrema-curve" },
  { id: "c-int-power", branch: "calculus", group: "التكامل", titleAr: "تكامل القوة", titleEn: "Power integral", latex: "\\int x^n dx = \\frac{x^{n+1}}{n+1} + C, \\; n \\neq -1", variables: [{ symbol: "C", meaningAr: "ثابت التكامل", unit: "" }], whenToUseAr: "عكس قاعدة القوة — لا تنسَ الثابت في غير المحدد", visual: "area-curve" },
  { id: "c-def-integral", branch: "calculus", group: "التكامل", titleAr: "التكامل المحدد والنظرية الأساسية", titleEn: "Definite integral (FTC)", latex: "\\int_a^b f(x) dx = F(b) - F(a)", variables: [{ symbol: "a, b", meaningAr: "الحدان", unit: "" }], whenToUseAr: "المساحة تحت المنحنى من a إلى b — ثابت C يُحذف هنا", visual: "area-curve" },
  { id: "c-area-between", branch: "calculus", group: "التطبيقات", titleAr: "المساحة بين منحنيين", titleEn: "Area between curves", latex: "S = \\int_a^b [f(x) - g(x)] dx, \\; f \\geq g", variables: [{ symbol: "f, g", meaningAr: "المنحنى الأعلى والأدنى", unit: "" }], whenToUseAr: "أوجد نقاط التقاطع أولًا فهي حدود التكامل", visual: "area-curve" },
  { id: "c-related-rates", branch: "calculus", group: "التطبيقات", titleAr: "المعدلات الزمنية المتصلة", titleEn: "Related rates", latex: "\\frac{dA}{dt} = \\frac{dA}{dr} \\cdot \\frac{dr}{dt}", variables: [{ symbol: "r", meaningAr: "المتغير الوسيط (نصف القطر)", unit: "" }], whenToUseAr: "عندما تتغير كميتان مع الزمن معًا — اربطهما بقاعدة السلسلة", visual: "tangent-line" },

  // ─── Solid Geometry (الهندسة الفراغية) ───
  { id: "g-box", branch: "solid-geometry", group: "الأجسام المستوية الوجوه", titleAr: "حجم ومساحة متوازي المستطيلات والمكعب", titleEn: "Box & cube volume", latex: "V = l \\times w \\times h, \\quad V_{\\text{مكعب}} = s^3", variables: [{ symbol: "l, w, h", meaningAr: "الأبعاد الثلاثة", unit: "m" }], whenToUseAr: "أساس الحجوم — والمكعب حالة خاصة بثلاثة أبعاد متساوية", visual: "box-3d" },
  { id: "g-cylinder", branch: "solid-geometry", group: "الأجسام المستديرة", titleAr: "حجم ومساحة الأسطوانة", titleEn: "Cylinder", latex: "V = \\pi r^2 h, \\quad S = 2\\pi r h + 2\\pi r^2", variables: [{ symbol: "r", meaningAr: "نصف قطر القاعدة", unit: "m" }, { symbol: "h", meaningAr: "الارتفاع", unit: "m" }], whenToUseAr: "حجم = مساحة القاعدة × الارتفاع، والسطح الجانبي مستطيل ملفوف", visual: "cylinder-3d" },
  { id: "g-cone", branch: "solid-geometry", group: "الأجسام المستديرة", titleAr: "حجم المخروط ومساحته", titleEn: "Cone", latex: "V = \\frac{1}{3}\\pi r^2 h, \\quad S = \\pi r (r + l)", variables: [{ symbol: "l", meaningAr: "الراسم $\\sqrt{r^2+h^2}$", unit: "m" }], whenToUseAr: "ثلث الأسطوانة ذات القاعدة والارتفاع نفسهما", visual: "cone-3d" },
  { id: "g-sphere", branch: "solid-geometry", group: "الأجسام المستديرة", titleAr: "حجم ومساحة الكرة", titleEn: "Sphere", latex: "V = \\frac{4}{3}\\pi r^3, \\quad S = 4\\pi r^2", variables: [{ symbol: "r", meaningAr: "نصف القطر", unit: "m" }], whenToUseAr: "المساحة = 4 دوائر كبيرة، والحجم أربعة أثلاث الأسطوانة المحيطة", visual: "sphere-3d" },
  { id: "g-pyramid", branch: "solid-geometry", group: "الأجسام المستوية الوجوه", titleAr: "حجم الهرم", titleEn: "Pyramid volume", latex: "V = \\frac{1}{3} \\times S_{\\text{القاعدة}} \\times h", variables: [{ symbol: "S", meaningAr: "مساحة القاعدة", unit: "m²" }], whenToUseAr: "أي هرم بقاعدة أي شكل — الثلث دائمًا", visual: "pyramid-3d" },
  { id: "g-distance-3d", branch: "solid-geometry", group: "الإحداثيات الفراغية", titleAr: "المسافة بين نقطتين في الفراغ", titleEn: "3D distance formula", latex: "d = \\sqrt{(x_2-x_1)^2 + (y_2-y_1)^2 + (z_2-z_1)^2}", variables: [{ symbol: "(x,y,z)", meaningAr: "إحداثيات النقطتين", unit: "" }], whenToUseAr: "امتداد فيثاغورس لثلاث أبعاد في التحليل الفراغي", visual: "axes-3d" },
  { id: "g-midpoint-3d", branch: "solid-geometry", group: "الإحداثيات الفراغية", titleAr: "منتصف القطعة في الفراغ", titleEn: "3D midpoint", latex: "M = \\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}, \\frac{z_1+z_2}{2}\\right)", variables: [{ symbol: "M", meaningAr: "نقطة المنتصف", unit: "" }], whenToUseAr: "متوسط كل إحداثي على حدة — أساس مراكز الأجسام", visual: "axes-3d" },
  { id: "g-plane-eq", branch: "solid-geometry", group: "المستويات", titleAr: "معادلة المستوي", titleEn: "Plane equation", latex: "ax + by + cz + d = 0, \\; \\vec{n} = (a, b, c)", variables: [{ symbol: "\\vec{n}", meaningAr: "المتجه العمودي على المستوي", unit: "" }], whenToUseAr: "معاملات x و y و z هي مركبات العمودي مباشرة", visual: "axes-3d" },
];
