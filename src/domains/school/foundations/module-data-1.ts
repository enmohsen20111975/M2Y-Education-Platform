/**
 * Foundations Bootcamp data part 1 (S3-FOX) — modules 1..6.
 * Cumulative rules from Elementary → Preparatory → Early Secondary,
 * in warm Egyptian-teacher voice: understand-in-2-minutes, rules, 2 examples,
 * one fatal mistake, and a 2-question self-check per module.
 */
export type FoundationsLevel = "elementary" | "preparatory" | "secondary";

export interface FoundationRule { latex: string; noteAr: string }
export interface FoundationExample { problemAr: string; stepsAr: string[]; answerAr: string }
export interface FoundationCheck { qAr: string; optionsAr: string[]; correctIndex: number; explanationAr: string }

export interface FoundationModule {
  id: string;
  order: number;
  level: FoundationsLevel;
  titleAr: string;
  titleEn: string;
  minutes: number;
  understandAr: string[];
  rules: FoundationRule[];
  examples: FoundationExample[];
  fatalMistake: { wrongAr: string; rightAr: string; warningAr: string };
  checks: FoundationCheck[];
  visual: string;
}

export const MODULES_PART1: FoundationModule[] = [
  {
    id: "fractions-ratios", order: 1, level: "elementary",
    titleAr: "الكسور وتوحيد المقامات والنسبة والتناسب", titleEn: "Fractions, LCM/GCD, Ratios & Proportions",
    minutes: 6,
    understandAr: [
      "الكسر جزء من كل: لو مقّست شغال واحدة بسمنة على 5 أشخاص فكل واحد بياخد خمسة أخُمَس. المشكلة بتبدأ لما الست عايزة تضم كسور مقاماتها مختلفة — ومفيش جمع قبل ما توحّد المقام أولًا، وده اللي بعمله المضاعف المشترك الأصغر (م.م.أ).",
      "النسبة بيقارن كميتين من نفس النوع (عدد الذكور لعدد الإناث)، أما التناسب فبيقول إن نسبتين متساويتين. لو الكميتين بتزيدان مع بعض فهذا تناسب طردي (كمية وسعر)، ولو واحدة بتزيد والتانية بتقل فهذا عكسي (سرعة وزمن).",
      "أهم فكرة عملية: في التناسب الطردي النسبة ثابتة، وفي العكسي حاصل الضرب ثابت — فأي سؤال في الامتحان اسأل نفسك: الضرب ثابت ولا القسمة ثابت؟",
    ],
    rules: [
      { latex: "\\frac{a}{b} \\pm \\frac{c}{d} = \\frac{ad \\pm bc}{bd}", noteAr: "وحّد المقام أولًا — الأسرع: اضرب المقامين لبعض" },
      { latex: "\\frac{a}{b} \\times \\frac{c}{d} = \\frac{ac}{bd}", noteAr: "الضرب مباشر بلا توحيد" },
      { latex: "\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}", noteAr: "القسمة = اقلب الثاني واضرب" },
      { latex: "x_1 y_2 = x_2 y_1", noteAr: "تناسب طردي: النسبة ثابتة — عكسي: حاصل الضرب ثابت" },
    ],
    examples: [
      { problemAr: "احسب $\\frac{2}{3} + \\frac{1}{4}$", stepsAr: ["م.م.أ للقيمتين 3 و 4 هو 12", "$\\frac{2}{3} = \\frac{8}{12}$ و $\\frac{1}{4} = \\frac{3}{12}$", "الجمع: $\\frac{8 + 3}{12} = \\frac{11}{12}$"], answerAr: "$\\frac{11}{12}$" },
      { problemAr: "سيارة تقطع $180$ كم في ساعتين، ما المسافة في $5$ ساعات بالسرعة نفسها؟", stepsAr: ["التناسب طردي: السرعة ثابتة", "في الساعة: $180 \\div 2 = 90$ كم", "في 5 ساعات: $90 \\times 5 = 450$"], answerAr: "$450$ كم" },
    ],
    fatalMistake: { wrongAr: "جمع البسط مع البسط والمقام مع المقام: $\\frac{2}{3} + \\frac{1}{4} = \\frac{3}{7}$", rightAr: "وحّد المقام ثم اجمع البسطات فقط: $\\frac{11}{12}$", warningAr: "غلطة بتضيّع درجات: ممنوع جمع مقامين أبداً — المقام وحدة القياس زي المتر، ما نجمعش متر مع متر ونصبط على مجموعهما!" },
    checks: [
      { qAr: "ما ناتج $\\frac{3}{5} - \\frac{1}{2}$؟", optionsAr: ["$\\frac{1}{10}$", "$\\frac{2}{3}$", "$\\frac{2}{10}$", "$\\frac{7}{10}$"], correctIndex: 0, explanationAr: "م.م.أ = 10، فالناتج $\\frac{6-5}{10} = \\frac{1}{10}$" },
      { qAr: "لو 3 عمال ينهون شغلًا في 12 يومًا، فكم يومًا لـ6 عمال بنفس الإنتاجية؟", optionsAr: ["6 أيام", "12 يومًا", "24 يومًا", "9 أيام"], correctIndex: 0, explanationAr: "تناسب عكسي: ضرب العمال اتضاعف فالزمن ينصّف: $3 \\times 12 = 6 \\times x$ فيكون $x = 6$" },
    ],
    visual: "fractions-pie",
  },
  {
    id: "exponents-roots", order: 2, level: "preparatory",
    titleAr: "قوانين الأسس والجذور", titleEn: "Exponents, Roots & Surds Rules",
    minutes: 6,
    understandAr: [
      "الأس اختصار للضرب المتكرر: $2^5$ معناها اضرب 2 في نفسه خمس مرات. كل قوانين الأسس مبنية على سؤال واحد: لما أضرب قوتين لنفس الأساس، الأسس بتتجمع — لأن الضرب المتكرر اتزاحم على نفس الأساس.",
      "الأس السالب مش إشارة سالبة! ده إشارة للقلب: $2^{-3} = \\frac{1}{2^3}$. والأس الكسري بيلفك بين الضرب والجذر: المقام ترتيب الجذر والبسط قوة داخل الجذر.",
      "الجذور (الصور الصمّاء) بتتعامل زي الأعداد لو حافظت على قوانين الضرب والقسمة، وترشيد المقام يعني تتخلص من الجذر تحت الخط بضرب المرافق.",
    ],
    rules: [
      { latex: "a^m \\times a^n = a^{m+n}", noteAr: "الضرب: الأسس تتجمع" },
      { latex: "a^m \\div a^n = a^{m-n}", noteAr: "القسمة: الأسس تطرح" },
      { latex: "(a^m)^n = a^{mn}", noteAr: "قوة فوق قوة: الأسس تضرب" },
      { latex: "a^{-n} = \\frac{1}{a^n}, \\quad a^{0} = 1", noteAr: "السالب قلب، والصفر يعطي واحدًا" },
      { latex: "a^{\\frac{m}{n}} = \\sqrt[n]{a^m}", noteAr: "الكسري: مقام الجذر وبسط القوة" },
    ],
    examples: [
      { problemAr: "بسّط: $\\frac{2^5 \\times 2^3}{2^6}$", stepsAr: ["الضرب أولاً: $2^5 \\times 2^3 = 2^8$", "القسمة: $2^8 \\div 2^6 = 2^2$"], answerAr: "$4$" },
      { problemAr: "رشّد المقام: $\\frac{3}{\\sqrt{5}}$", stepsAr: ["اضرب الطرفين في المرافق $\\sqrt{5}$", "$\\frac{3\\sqrt{5}}{\\sqrt{5}\\times\\sqrt{5}} = \\frac{3\\sqrt{5}}{5}$"], answerAr: "$\\frac{3\\sqrt{5}}{5}$" },
    ],
    fatalMistake: { wrongAr: "$(a^m)^n = a^{m+n}$ فتعطي $2^8$ بدل $2^6$", rightAr: "قوة فوق قوة تضرب: $(2^2)^3 = 2^6$", warningAr: "غلطة بتضيّع درجات: الجمع بين الأسس للضرب فقط — القوة فوق قوة ضرب، وزيادة على ذلك $2^2 + 2^3 \\neq 2^5$ أبداً!" },
    checks: [
      { qAr: "ما قيمة $3^{-2}$؟", optionsAr: ["$\\frac{1}{9}$", "$-9$", "$9$", "$-6$"], correctIndex: 0, explanationAr: "السالب قلب: $3^{-2} = \\frac{1}{3^2} = \\frac{1}{9}$" },
      { qAr: "$\\sqrt{3} \\times \\sqrt{12}$ يساوي", optionsAr: ["6", "$\\sqrt{15}$", "36", "$\\sqrt{36}$ فقط"], correctIndex: 0, explanationAr: "$\\sqrt{3 \\times 12} = \\sqrt{36} = 6$" },
    ],
    visual: "exponents-ladder",
  },
  {
    id: "expansion-factoring", order: 3, level: "preparatory",
    titleAr: "الضرب بمجرد النظر والتحليل الجبري بأنواعه", titleEn: "Expansion & Factoring",
    minutes: 8,
    understandAr: [
      "الضرب بمجرد النظر عكس التحليل: الأول يفك الحدود إلى عوامل والتاني يجمع العوامل لحدود. القوانين الأربعة الشهيرة هي أدواتك: الضرب التوافقي، والمربع الكامل، وفرق المربعين، ومجموع وفرق المكعبين.",
      "التحليل الجبري هو قلب الباب الجبري في الثانوية: قبل أي معادلة تربيعية جرّب التحليل بترتيب ثابت — عامل مشترك أولًا، ثم فرق مربعين، ثم مربع كامل، ثم ثلاثي الحدود بالتحليل المتوسطي، ثم التجميع لأربع حدود، وأخيراً المكعبات.",
      "التحليل المتوسطي: ابحث عن عددين ناتجهما حاصل ضرب الطرفين ومجموعهما الوسطى — لو وجدتهما فالتحليل فوري، وإلا فالقانون العام هو الطريق الآمن.",
    ],
    rules: [
      { latex: "(a+b)(a-b) = a^2 - b^2", noteAr: "فرق مربعين — أسرع قانون وابحث عنه أولًا" },
      { latex: "(a \\pm b)^2 = a^2 \\pm 2ab + b^2", noteAr: "المربع الكامل: الوسطى ضعف حاصل الضرب" },
      { latex: "a^3 \\pm b^3 = (a \\pm b)(a^2 \\mp ab + b^2)", noteAr: "المكعبات: الإشارة الأولى كما هي والثانية معكوسة" },
      { latex: "ax + ay + bx + by = (a+b)(x+y)", noteAr: "التجميع لأربع حدود" },
    ],
    examples: [
      { problemAr: "حلّل: $x^2 - 9$", stepsAr: ["شكل مربعين: $x^2 - 3^2$", "فرق مربعين مباشرة"], answerAr: "$(x-3)(x+3)$" },
      { problemAr: "حلّل: $x^2 + 5x + 6$", stepsAr: ["نبحث عن عددين ناتجهما 6 ومجموعهما 5", "العددان 2 و 3"], answerAr: "$(x+2)(x+3)$" },
    ],
    fatalMistake: { wrongAr: "$(a+b)^2 = a^2 + b^2$", rightAr: "$(a+b)^2 = a^2 + 2ab + b^2$ — حد الأوسط إجباري", warningAr: "غلطة بتضيّع درجات: ضياع 2ab أشهر غلطة في المنهج كله — جرّب بأرقام: $(3+4)^2 = 49$ وليس $25$!" },
    checks: [
      { qAr: "حلّل: $4x^2 - 25$", optionsAr: ["$(2x-5)(2x+5)$", "$(4x-5)(x+5)$", "$(2x-5)^2$", "$(2x+5)^2$"], correctIndex: 0, explanationAr: "فرق مربعين: $(2x)^2 - 5^2$" },
      { qAr: "حلّل: $x^3 - 8$", optionsAr: ["$(x-2)(x^2+2x+4)$", "$(x-2)^3$", "$(x-2)(x^2-2x+4)$", "$(x-8)(x+1)$"], correctIndex: 0, explanationAr: "فرق مكعبين: $(x)^3 - 2^3$" },
    ],
    visual: "factoring-boxes",
  },
  {
    id: "equations-inequalities", order: 4, level: "preparatory",
    titleAr: "المعادلات الخطية والتربيعية والمتباينات", titleEn: "Linear & Quadratic Equations, Inequalities",
    minutes: 8,
    understandAr: [
      "المعادلة ميزان متوازن: أي عملية تعملها على طرف تعملها على الطرف الآخر. حل المعادلة الخطية هدف واحد: اعزل المجهول — اجمع المتشابهات، انقل الثوابت، ثم اقسم على معامل المجهول.",
      "المعادلة التربيعية ليها ثلاث طرق: التحليل (الأسرع لو واضح)، والقانون العام (يعمل دائمًا)، وإكمال المربع (الطريقة الأم التي جاء منها القانون العام). والمميز قبل الحل بيقولك طبيعة الجذور.",
      "المتباينات زي المعادلات تمامًا مع قانون واحد إضافي: لو ضربت أو قسمت على عدد سالب تنقلب الإشارة من < إلى > — لأن الترتيب ينعكس على خط الأعداد.",
    ],
    rules: [
      { latex: "ax + b = 0 \\Rightarrow x = -\\frac{b}{a}", noteAr: "الحل الوحيد للخطية" },
      { latex: "x = \\frac{-b \\pm \\sqrt{b^2-4ac}}{2a}", noteAr: "القانون العام يعمل دائمًا" },
      { latex: "\\Delta = b^2 - 4ac", noteAr: "Δ>0 جذران · Δ=0 جذر مضاعف · Δ<0 مركبان" },
      { latex: "-2x > 4 \\Rightarrow x < -2", noteAr: "القسمة على سالب تقلب الإشارة" },
    ],
    examples: [
      { problemAr: "حل: $3x - 7 = 11$", stepsAr: ["انقل الثابت: $3x = 18$", "اقسم على المعامل: $x = 6$"], answerAr: "$x = 6$" },
      { problemAr: "حل: $x^2 - 5x + 6 = 0$", stepsAr: ["عددان ناتجهما 6 ومجموعهما 5: هما 2 و 3", "$\\Delta = 25 - 24 = 1 > 0$ جذران", "$x = 2$ أو $x = 3$"], answerAr: "$x = 2$ أو $x = 3$" },
    ],
    fatalMistake: { wrongAr: "حل $-2x > 6$ فيكون $x > -3$", rightAr: "اقسم على سالب فتنقلب الإشارة: $x < -3$", warningAr: "غلطة بتضيّع درجات: قلب إشارة المتباينة عند الضرب أو القسمة على سالب — والتحقق دائمًا بالتعويض برقم من الحل" },
    checks: [
      { qAr: "طبيعة جذري $x^2 + 4x + 4 = 0$؟", optionsAr: ["جذر مضاعف (Δ=0)", "جذران مختلفان", "جذران مركبان", "لا جذور"], correctIndex: 0, explanationAr: "$\\Delta = 16 - 16 = 0$ فجذر مضاعف $x = -2$" },
      { qAr: "حل المتباينة: $x + 3 \\leq 5$", optionsAr: ["$x \\leq 2$", "$x \\geq 2$", "$x \\leq 8$", "$x \\geq 8$"], correctIndex: 0, explanationAr: "انقل 3: $x \\leq 2$ — لا قسمة على سالب فلا قلب" },
    ],
    visual: "balance-scale",
  },
  {
    id: "logarithms", order: 5, level: "secondary",
    titleAr: "اللوغاريتمات وقوانينها", titleEn: "Logarithms & Exponential Rules",
    minutes: 6,
    understandAr: [
      "اللوغاريتم سؤال بسيط: بأي أس نرفع الأساس لنصل للعدد؟ $\\log_2 8$ يسأل: 2 مرفوعة لأي أس تعطي 8؟ الجواب 3. يعني اللوغاريتم هو الأس المخفي — هو العملية العكسية للرفع للأس.",
      "قوانينه الثلاثة الكبيرة مأخوذة من قوانين الأسس مباشرة: ضرب القوى بيجمع الأسس فلوغاريتم الضرب بيجمع اللوغاريتمات، والقسمة تطرح، والأس يطلع معاملًا.",
      "في الثانوية ستقابل اللوغاريتم في النمو البكتيري والتفلل الإشعاعي وقياس الحموضة pH — كلها ظواهر تتغير بمعدل يتناسب مع قيمتها نفسها.",
    ],
    rules: [
      { latex: "a^x = b \\Leftrightarrow \\log_a b = x", noteAr: "التعريف — احفظه وقوانينه تنتج منه" },
      { latex: "\\log_a(MN) = \\log_a M + \\log_a N", noteAr: "الضرب يتحول جمعًا" },
      { latex: "\\log_a \\frac{M}{N} = \\log_a M - \\log_a N", noteAr: "القسمة تتحول طرحًا" },
      { latex: "\\log_a M^n = n \\log_a M", noteAr: "الأس يخرج معاملًا" },
      { latex: "\\log_a b = \\frac{\\log b}{\\log a}", noteAr: "تغيير الأساس للآلة الحاسبة" },
    ],
    examples: [
      { problemAr: "بسّط: $\\log_2 16 + \\log_2 4$", stepsAr: ["$\\log_2 16 = 4$ لأن $2^4 = 16$", "$\\log_2 4 = 2$", "المجموع $4 + 2 = 6$ — أو مباشرة $\\log_2 64$"], answerAr: "$6$" },
      { problemAr: "حل: $2^x = 40$ لأقرب منزلتين", stepsAr: ["خذ لوغاريتم الطرفين: $x \\log 2 = \\log 40$", "$x = \\frac{\\log 40}{\\log 2} \\approx \\frac{1.602}{0.301}$"], answerAr: "$x \\approx 5.32$" },
    ],
    fatalMistake: { wrongAr: "$\\log(MN) = \\log M \\times \\log N$", rightAr: "لوغاريتم الضرب جمع وليس ضربًا: $\\log(MN) = \\log M + \\log N$", warningAr: "غلطة بتضيّع درجات: لا يوجد قانون يفصل الجمع داخل اللوغاريتم — $\\log(M+N)$ لا يساوي $\\log M + \\log N$ أبداً!" },
    checks: [
      { qAr: "$\\log_3 81$ يساوي", optionsAr: ["4", "3", "27", "$\\frac{81}{3}$"], correctIndex: 0, explanationAr: "$3^4 = 81$ فاللوغاريتم 4" },
      { qAr: "$\\log 100 + \\log 1000$ (أساس 10) يساوي", optionsAr: ["5", "100000", "3", "2"], correctIndex: 0, explanationAr: "$2 + 3 = 5$ — اللوغاريتم العشري يحوّل الصفر إلى أس" },
    ],
    visual: "log-scale",
  },
  {
    id: "areas-volumes", order: 6, level: "elementary",
    titleAr: "جميع المساحات والمحيطات والحجوم", titleEn: "2D Areas & Perimeters + 3D Volumes",
    minutes: 8,
    understandAr: [
      "المحيط طول سياج حول الشكل (م واحد الأبعاد)، والمساحة ما يغطيه الشكل (م²)، والحجم ما يملأ الجسم الفراغي (م³). الوحدات بتقولك أي قانون تحتاجه: م² مساحة وم³ حجم.",
      "للأشكال المستقيمة: المستطيل ط×ع، والمثلث نصف القاعدة في الارتفاع، والشبه المنحرف المتوسط في الارتفاع. وللأشكال المستديرة كلها يبدأ من الدائرة: مساحتها π نق².",
      "للأجسام ثلاثية الأبعاد خذ القاعدة الذهبية: الجسم المستقيم الواجهات حجمه = مساحة القاعدة × الارتفاع، والأهرامات والأقماع الثلث، والكرة 4/3 π نق³ — واختبر القانون بمنطق: الأسطوانة أضخم من المخروط بنفس القاعدة والارتفاع ثلاث مرات.",
    ],
    rules: [
      { latex: "S_{\\text{مثلث}} = \\frac{1}{2} b h, \\quad S_{\\text{شبه منحرف}} = \\frac{(a+b)}{2} h", noteAr: "نصف القاعدة في الارتفاع دائمًا للمثلث" },
      { latex: "S = \\pi r^2, \\quad P = 2\\pi r", noteAr: "الدائرة — ومنها القطاع بالنسبة $\\frac{\\theta}{360}$" },
      { latex: "V_{\\text{أسطوانة}} = \\pi r^2 h, \\quad V_{\\text{مخروط}} = \\frac{1}{3}\\pi r^2 h", noteAr: "المخروط ثلث الأسطوانة" },
      { latex: "V_{\\text{كرة}} = \\frac{4}{3}\\pi r^3, \\quad S_{\\text{كرة}} = 4\\pi r^2", noteAr: "الكرة: أربعة أثلاث وأربعة دوائر كبيرة" },
    ],
    examples: [
      { problemAr: "أوجد حجم أسطوانة نصف قطرها $3$ سم وارتفاعها $10$ سم", stepsAr: ["مساحة القاعدة: $\\pi \\times 9 = 28.27$ سم²", "الحجم: $28.27 \\times 10$"], answerAr: "$90\\pi \\approx 282.7$ سم³" },
      { problemAr: "مخروط قاعدته دائرة نصف قطرها $3$ وارتفاعه $10$ — قارن حجمه بالأسطوانة السابقة", stepsAr: ["نفس القاعدة والارتفاع", "الحجم: $\\frac{1}{3} \\times 90\\pi$"], answerAr: "$30\\pi \\approx 94.2$ سم³ — الثلث بالضبط" },
    ],
    fatalMistake: { wrongAr: "حساب مساحة المثلث $\\frac{1}{2} \\times 8 \\times 6 = 24$ لكن 6 ليس ارتفاعًا لقاعدة 8", rightAr: "الارتفاع العمودي على القاعدة المختارة فقط — لو المعطيات وحدة وميل، استخدم الجيب", warningAr: "غلطة بتضيّع درجات: استخدام ضلع مائل بدل الارتفاع العمودي في مساحات المثلث وشبه المنحرف — ارسم الارتفاع أولًا دائمًا!" },
    checks: [
      { qAr: "محيط نصف دائرة نصف قطرها 7 (بأخذ π=22/7)", optionsAr: ["36 وحدة", "44 وحدة", "22 وحدة", "154 وحدة"], correctIndex: 0, explanationAr: "نصف المحيط $\\pi r = 22$ + القطر 14 = 36" },
      { qAr: "كم مكعبًا طول حرفه 2 يملأ متوازي مستطيلات أبعاده 8×4×3؟", optionsAr: ["12", "24", "6", "48"], correctIndex: 0, explanationAr: "حجم الصندوق 96 والحجم الوحدة 8 → $96 \\div 8 = 12$" },
    ],
    visual: "solids-family",
  },
];
