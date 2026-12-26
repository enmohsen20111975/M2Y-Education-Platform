/**
 * Deep field articles — HVAC & reliability discipline (Wave S2 — Edge).
 * Human-voice practical context, real plant war stories, fully worked
 * industrial cases and authentic engineer FAQs for the 2 HVAC and
 * 2 reliability calculators of the canonical registry (core/registry.ts).
 */

import type { FieldArticle } from "./types";

export const HVAC_RELIABILITY_FIELD_ARTICLES: readonly FieldArticle[] = [
  {
    slug: "cooling-load",
    fieldContextAr: "«جيبنا مكيف 5 طن والغرفة لسه حارة ولزجة» — جملة سمعتها من عملاء أكثر من أي شكوى صيفية أخرى. التكييف ليس منطق «الأكبر أأمن»: الحمل الحقيقي يُجمع من كسب الجدران والزجاج، والأشخاص بحوالي 120 وات للفرد، والإضاءة، والأجهزة، وتهوية التجديد، ثم يُفصل الكامن (الرطوبة) عن الحساسية. الوحدة الأكبر من الحمل تبرد بسرعة وتنقطع قبل أن تجفف الهواء، فتبقى الغرفة باردة رطبة والكمبروسر يموت من الدورات المتكررة. نصف ساعة حساب صحيح أرخص من طن تبريد زائد.",
    fieldContextEn: "\"We bought a 5-ton unit and the room is still hot and sticky\" — a client sentence I hear every summer. Cooling is not a \"bigger is safer\" game: the real load sums envelope, glass, people at ~120 W each, lighting, equipment and fresh air, plus a separate latent (moisture) part. An oversized unit chills fast and trips off before it dehumidifies — a cold damp room and a compressor dying young. Honest arithmetic beats an extra ton.",
    plantWarStoryAr: "أشهر قصة في سجلّي: غرفة سيرفرات في شركة أمنية بالقاهرة حددوا لها وحدة تعادل ضعف الحمل الفعلي تقريباً على أساس «احتياط الأعطال». الكمبروسر كان ينقطع كل ثلاث دقائق (short cycling)، والرطوبة النسبية لا تنزل عن 65%، والمشغلون يلمسون الأجهزة بشرخ كهربائي ساكن كان يُسقط الشبكة مرتين في الأسبوع. عملنا حساب حمل صحيحاً مع إصلاح تسريب في وصلات القنوات، ونزّلنا الوحدة إلى حجم يعادل حوالي 1.5× الحمل فقط، فاستقرت الغرفة على 45% رطوبة ودرجة حرارة ثابتة وانقطعت الصدمات نهائياً. الدرس: التكبير الزائد عيب راحة ورطوبة، ليس هامش أمان.",
    plantWarStoryEn: "The most-repeated entry in my logbook: a server room at a Cairo security firm was fitted with a unit roughly twice the real load for \"breakdown margin\". The compressor short-cycled every three minutes, relative humidity sat above 65%, and operators touching equipment got static shocks that dropped the network twice a week. We ran a proper load calculation, fixed a leaking duct joint, and downsized to about 1.5× the load — the room settled at 45% RH with a flat temperature line and the electrical trips stopped for good. Oversizing is a comfort and humidity defect, not a safety margin.",
    workedCaseAr: {
      title: "قاعة تدريب 6×5 م بواجهة زجاجية غربية — من الكيلوواط إلى الطن",
      setup: "قاعة تدريب 6×5 م بواجهة زجاجية غربية في مركز تدريب بالجيزة: كسب الغلاف 4.2 kW، ثمانية متدربين بـ 0.96 kW، إضاءة 0.4 kW، أجهزة عرض وكمبيوتر 3.0 kW، هواء تجديد 1.8 kW، والحمل الكامن 0.6 kW. المطلوب: قدرة الوحدة بالطن التبريد واختيار مقاس قياسي متاح.",
      steps: [
        { text: "نجمع المكونات الستة كما هي دون أي تقريب قبل النتيجة النهائية.", latex: "Q_{total} = 4.2 + 0.96 + 0.4 + 3.0 + 1.8 + 0.6 \\approx 11.0\\ \\text{kW}" },
        { text: "نحوّل الحمل الكلي إلى طن تبريد بمعامل 3.52 kW لكل طن، فيخرج 3.13 TR قبل أي هامش.", latex: "TR = \\frac{11.0}{3.52} \\approx 3.13\\ \\text{TR}" },
        { text: "نضيف هامش التصميم 10% فتصل القدرة إلى 3.44 TR، وأقرب وحدة قياسية متاحة في السوق هي 3.5 TR فنعتمدها.", latex: "1.1 \\times 3.13 \\approx 3.44\\ \\text{TR} \\Rightarrow 3.5\\ \\text{TR}" },
      ],
      conclusion: "الحمل ≈ 11 kW أي 3.5 طن تبريد — لا 5 ولا 8؛ الجهاز الذي «يشعرك بالأمان» هو الذي يترك القاعة رطبة ولزجة.",
    },
    workedCaseEn: {
      title: "6×5 m training room, west glazing — from kilowatts to tons",
      setup: "A 6×5 m training room with a west-facing glass façade at a Giza training centre: envelope gain 4.2 kW, eight trainees at 0.96 kW, lighting 0.4 kW, presentation and PC equipment 3.0 kW, fresh air 1.8 kW, plus 0.6 kW latent. Task: the unit capacity in tons of refrigeration, standard commercial size.",
      steps: [
        { text: "Add the six components as they are — no rounding until the final figure.", latex: "Q_{total} = 4.2 + 0.96 + 0.4 + 3.0 + 1.8 + 0.6 \\approx 11.0\\ \\text{kW}" },
        { text: "Convert the total to tons of refrigeration at 3.52 kW per TR: 3.13 TR before any margin.", latex: "TR = \\frac{11.0}{3.52} \\approx 3.13\\ \\text{TR}" },
        { text: "Apply the 10% design margin to reach 3.44 TR, then take the nearest commercially standard unit: 3.5 TR.", latex: "1.1 \\times 3.13 \\approx 3.44\\ \\text{TR} \\Rightarrow 3.5\\ \\text{TR}" },
      ],
      conclusion: "The load is about 11 kW — 3.5 TR, not 5 and not 8; the unit that \"feels safe\" is the one that leaves the room humid.",
    },
    faqs: [
      { qAr: "كيف أحسب حجم المكيف المناسب للغرفة؟", aAr: "اجمع الكسب من كل مصدر: الجدران والزجاج، الأشخاص بحوالي 120 وات حساسي للفرد، الإضاءة، الأجهزة، وهواء التجديد، ثم أضف الحمل الكامن. قسّم المجموع على 3.52 لتحصل على الطن، وأضف هامش 10% واختر المقاس القياسي الأقرب. القاعدة بالمتر المربع تتجاهل الزجاج والإشغال فلا تُشترى عليها وحدة.", qEn: "how to calculate AC tonnage for a room", aEn: "Add the gain from every source — walls and glazing, occupants at ~120 W each, lighting, equipment, fresh air — plus the latent part. Divide the total by 3.52, apply a 10% margin and pick the nearest standard size; per-square-metre rules ignore glass and occupancy." },
      { qAr: "كم طن تبريد يحتاج كل متر مربع؟", aAr: "الأرقام الدارجة تقول طن لكل 15–25 م² سكنية، لكنها تتحرك كثيراً مع الزجاج والطابق والأجهزة والمناخ؛ قاعة مكتملة الأجهزة قد تحتاج ضعف غرفة نوم فارغة بنفس المساحة. استخدم القاعدة للفحص الأولي فقط، ثم اعتمد حساب حمل مفصلاً قبل الشراء — الفارق قد يبلغ طناً كاملاً يصرف خطأً.", qEn: "cooling load TR per square meter rule of thumb", aEn: "Rule-of-thumb tables say roughly 1 TR per 15–25 m² of residential space, but glazing, floor level, equipment and climate move it a lot. Use the rule for a first sanity check only, then commit with a detailed load calculation — the gap can cost you a full ton." },
      { qAr: "لماذا المكيف الأكبر لا يجفف الرطوبة؟", aAr: "لأن إزالة الرطوبة تحدث أثناء ركض الكمبروسر الطويل على الملف البارد؛ الوحدة المكبرة تخفض الحرارة في دقائق ثم تنقطع، فلا يمر هواء كافٍ على الملف ليكثف بخار الماء. النتيجة تبريد سريع ورطوبة عالية وشعور لزج، مع دورات تشغيل متكررة تهدم الكمبروسر. الحل مقاس صحيح لا تكبير.", qEn: "oversized AC humidity problem short cycling", aEn: "Dehumidification happens while the compressor runs long against a cold coil. An oversized unit trips off minutes after start, so too little air passes the coil to condense moisture — sticky air and a chewed-up compressor. The fix is correct sizing, never more capacity." },
    ],
  },
  {
    slug: "duct-sizing",
    fieldContextAr: "«المتحدث بيكلم والمبنى بيرد عليه بصافرة» — شكوى وصلتني من قاعة اجتماعات، وسرها سرعة هواء تجاوزت الحد الصوتي في قناة فوق السقف لا عيب في السماعات. اختيار مقطع الدكت عملية صوتية قبل أن تكون هيدروليكية: تحسب المقطع من التدفق والسرعة المستهدفة، ثم تثبّت السرعة في حدودها — 4–5 م/ث داخل الفراغات المشغولة و6–8 م/ث في القنوات الرئيسية المخفية. قناة أصغر من الحد تعني فقد ضغط أعلى ومروحة أكبر تسحب كهرباء زيادة طوال عمر المبنى.",
    fieldContextEn: "A meeting room where the speaker is answered by a whistle from the ceiling is no sound-system fault — it is air velocity past its limit in a duct overhead. Duct sizing is an acoustic exercise before it is a hydraulic one: compute the section from flow and a target velocity, then hold that velocity inside its band — 4–5 m/s in occupied spaces, 6–8 m/s in concealed mains. Undersized ducts mean higher pressure loss and a hungrier fan for life.",
    plantWarStoryAr: "في مركز مؤتمرات بالإسكندرية كانت قناة مستطيلة مكشوفة فوق قاعة الاجتماعات الرئيسية تعمل بحوالي 9 م/ث؛ كلما وصلت وحدة المعالجة لسرعتها الكاملة انطلقت صافرة نفث عبر الفرع النازل للقاعة، فلا أحد يسمع المتحدث والاجتماع ينتقل للغرفة المجاورة. أعاد فريق التنفيذ المسار بمقطع أكبر مع خفض السرعة إلى 5–6 م/ث ووصلة مرنة (flex connector) بين الوحدة والقناة، فاختفى الصوت تماماً وعاد الاجتماع لأصحابه. الدرس الذي أكرره في كل ورشة: حدود السرعة حدود صوتية أولاً — 4–5 م/ث في الفراغات المشغولة و6–8 في المخفية، وكل فرع نازل داخل قاعة يجب أن ينزل السرعة معه.",
    plantWarStoryEn: "At a conference centre in Alexandria, an exposed rectangular duct over the main meeting room ran at about 9 m/s. Every time the AHU ramped to full speed a jet-whistle fired down the branch into the room — nobody could hear the speaker and the meeting simply moved next door. The crew rebuilt the run larger at 5–6 m/s with a flex connector off the unit, and the whistle vanished; the meeting came home. My workshop lesson: velocity limits are acoustic first — 4–5 m/s in occupied spaces, 6–8 in concealed mains — and every branch landing in a room must step the velocity down with it.",
    workedCaseAr: {
      title: "تغذية رئيسية 2000 لتر/ثانية عند سرعة تصميمية 6 م/ث",
      setup: "قناة رئيسية تحمل 2000 لتر/ثانية (2.0 m³/s) من وحدة معالجة هواء إلى مجمّع أسقف مخفي، بسرعة تصميمية مستهدفة 6 م/ث داخل الحد المسموح للمسارات المخفية. المطلوب: القطر الدائري المكافئ واختيار قطر قياسي ثم التحقق من السرعة الفعلية.",
      steps: [
        { text: "المساحة المطلوبة هي التدفق مقسوماً على السرعة المستهدفة مباشرة، بلا معاملات أمان في هذه المرحلة.", latex: "A = \\frac{Q}{v} = \\frac{2.0}{6} \\approx 0.333\\ \\text{m}^2" },
        { text: "نحوّل المساحة إلى قطر دائري مكافئ فيخرج 0.651 م، فنختار المقاس القياسي المتاح 650 mm.", latex: "D = \\sqrt{\\frac{4A}{\\pi}} \\approx 0.651\\ \\text{m} \\Rightarrow 650\\ \\text{mm}" },
        { text: "نتحقق من السرعة الفعلية مع القطر المعتمد: المساحة الحقيقية 0.332 m² والسرعة تعود إلى حوالي 6.0 م/ث — على الحد تماماً.", latex: "v_{actual} = \\frac{2.0}{0.332} \\approx 6.0\\ \\text{m/s}" },
      ],
      conclusion: "قناة دائرية 650 مم عند 6 م/ث تخدم الرئيسية بنظافة؛ الفرع النازل داخل القاعة يجب أن ينزل إلى 4–5 م/ث وإلا اشتريت صافرة جديدة.",
    },
    workedCaseEn: {
      title: "2000 L/s main duct at a 6 m/s design velocity",
      setup: "A main duct carries 2000 L/s (2.0 m³/s) from the air-handling unit to a concealed ceiling plenum at a design velocity of 6 m/s — inside the allowed band for hidden runs. Task: the round equivalent diameter, a standard size selection, then verification of the actual velocity.",
      steps: [
        { text: "Required area is flow divided by target velocity — no safety factors at this stage.", latex: "A = \\frac{Q}{v} = \\frac{2.0}{6} \\approx 0.333\\ \\text{m}^2" },
        { text: "Convert the area to a round equivalent diameter: 0.651 m, so we select the standard 650 mm.", latex: "D = \\sqrt{\\frac{4A}{\\pi}} \\approx 0.651\\ \\text{m} \\Rightarrow 650\\ \\text{mm}" },
        { text: "Verify with the chosen diameter: the true section is 0.332 m² and velocity settles at about 6.0 m/s — right on the limit.", latex: "v_{actual} = \\frac{2.0}{0.332} \\approx 6.0\\ \\text{m/s}" },
      ],
      conclusion: "A 650 mm round duct at 6 m/s serves the main cleanly; the branch landing inside the room must drop to 4–5 m/s or you have just bought a whistle.",
    },
    faqs: [
      { qAr: "كيف أحسب مقاس الدكت من التدفق؟", aAr: "اقسم التدفق على السرعة المستهدفة ($A = \\frac{Q}{v}$) لتحصل على المساحة، ثم حوّلها إلى قطر دائري مكافئ واختر أقرب مقاس قياسي (SMACNA). السرعة المستهدفة من المكان: 4–5 م/ث في الفراغات المشغولة و6–8 في المخفية. وتحقق من السرعة الفعلية بعد اختيار المقاس القياسي.", qEn: "how to size air duct from CFM", aEn: "Divide flow by target velocity ($A = \\frac{Q}{v}$) to get the required area, convert to a round equivalent diameter, then pick the nearest SMACNA size. Target velocity follows location: 4–5 m/s occupied, 6–8 concealed. Re-verify actual velocity with the chosen size." },
      { qAr: "ما هي السرعة المناسبة للدكت في الأسقف؟", aAr: "القاعدة الصوتية: 4–5 م/ث في الفراغات المشغولة وعند الفروع الداخلة للقاعات، و6–8 م/ث للقنوات الرئيسية فوق الأسقف المستورة أو في المساحات التقنية. تجاوز 10 م/ث يطلق صافرات وأزيزاً حتى في المسارات المخفية، والقناة المكشوفة المرئية تحتاج الطرف الأدنى من كل نطاق.", qEn: "duct velocity limits noise occupied spaces", aEn: "Acoustic practice: 4–5 m/s in occupied spaces and at branches entering rooms, 6–8 m/s for concealed mains above false ceilings or in service voids. Push past 10 m/s and whistles and hiss appear even in hidden runs; exposed, visible ductwork deserves the low end of every band." },
      { qAr: "ما هي طريقة الاحتكاك المتساوي في الدكت؟", aAr: "طريقة تفترض فقد احتكاكاً ثابتاً لكل متر طول على كل المسارات، فيتقلص القطر مع نقص التدفق مع ثبات ميل الفقد. تعطي شبكات اقتصادية سهلة التوازن وهي الافتراضية للأبنية التجارية الصغيرة والمتوسطة. واسترجاع الضغط الساكن يبقى أفضل للقنوات الرئيسية الكبيرة ذات الفروع المتكافئة.", qEn: "equal friction method duct design", aEn: "Constant friction loss per metre is assumed on every path, so diameter shrinks with falling flow at a fixed loss gradient. It yields economical, balanced networks — the default for small and mid-size commercial work. Static regain stays better for large trunk-and-branch systems." },
    ],
  },
  {
    slug: "oee-calculator",
    fieldContextAr: "اجتماع مؤشرات شهري ورقم يحرق الجلسة: خط A يعرض OEE بـ 74% وخط B بـ 51% على آلات متطابقة من نفس المورد وإنتاج شبه متساوٍ. اتهم الحضور الأول بالتجميل والثاني بالتقصير، والحقيقة طلعت في تعريفات الوقت لا في الآلات. الـ OEE ثلاث مضاعبات فقط: التوفر نسبة زمن التشغيل إلى الزمن المخطط، والأداء الإنتاج الفعلي مقابل الإنتاج المثالي، والجودة القطع السليمة من المنتَج. افصل العوامل الثلاثة قبل مقارنة أي خطين، وإلا قارنت تعريفين مختلفين للوقت لا أداءين.",
    fieldContextEn: "At a monthly KPI meeting one number set the room on fire: line A at 74% OEE, line B at 51%, on identical machines. Accusations flew — one polishing figures, the other hiding losses — until the truth surfaced in the definitions. OEE is three multiplications: availability (run time / planned time), performance (actual / ideal) and quality (good / produced). Separate the three before comparing lines or shifts, or you compare two definitions of time.",
    plantWarStoryAr: "أشهر قصة تعريفات أملكها: خط A سجل OEE بـ 74% وخط B بـ 51% على نفس موديل الآلة من نفس المورد وبورديات متقاربة. تدقيق ساعات التشغيل كشف أن وردية A تسجل التوقفات المصغرة الأقل من 5 دقائق كوقت تشغيل، بينما B تسجلها توقفاً كاملاً. بعد تثبيت التعريفات — الزمن المخطط، التوقف المصغر، الدورة المثالية — انكشف الفارق الحقيقي: زمن تغيير الموديل على خط B كان يلتهم 55 دقيقة يومياً بلا أي تسجيل في السجل. الدرس: OEE يقارن بأمانة فقط حين تُقفل تعريفات الوقت على كل الورديات قبل أول قياس.",
    plantWarStoryEn: "The best definitions story I own: line A logged OEE at 74% and line B at 51% — same machine model, same supplier, near-identical shifts. An hour-by-hour audit revealed shift A was recording micro-stops under 5 minutes as running time while shift B logged them as full downtime. Once definitions were locked — planned time, minor stops, ideal cycle — the real gap surfaced: changeover on line B was eating 55 minutes a day with no record in the log at all. OEE compares honestly only when time definitions are locked across every shift before the first measurement.",
    workedCaseAr: {
      title: "وردية 8 ساعات بتوقف 55 دقيقة — من الوقت إلى OEE",
      setup: "وردية إنتاج 480 دقيقة فيها استراحات مخططة 30 دقيقة، فيكون الزمن المخطط 450 دقيقة. سُجّل توقف 55 دقيقة، وإنتاج فعلي 380 قطعة بدورة مثالية 1.2 قطعة/دقيقة، منها 365 قطعة سليمة من أول مرة. المطلوب: التوفر والأداء والجودة ثم الـ OEE النهائي.",
      steps: [
        { text: "التوفر يُحسب من زمن التشغيل الفعلي 395 دقيقة على الزمن المخطط 450 دقيقة.", latex: "A = \\frac{450 - 55}{450} = \\frac{395}{450} \\approx 87.8\\%" },
        { text: "الأداء يقارن الإنتاج الفعلي بالإنتاج المثالي داخل زمن التشغيل: 474 قطعة مثالية مقابل 380 فعلية.", latex: "P = \\frac{380}{395 \\times 1.2} \\approx 80.2\\%" },
        { text: "الجودة 365 سليمة من 380 منتَجة، ثم تُضرب العوامل الثلاثة لتعطي الفعالية النهائية.", latex: "OEE = 0.878 \\times 0.802 \\times 0.961 \\approx 67.7\\%" },
      ],
      conclusion: "67.7% — رقم محترم لخط مثقل بتغيير الموديلات، ولا أحد يصل إليه ما لم تفصل العوامل الثلاثة منفصلة.",
    },
    workedCaseEn: {
      title: "8-hour shift losing 55 minutes — from time to OEE",
      setup: "A 480-minute production shift carries 30 minutes of planned breaks, leaving 450 minutes planned. Downtime logged 55 minutes, actual output 380 pieces against an ideal cycle of 1.2 pcs/min, of which 365 passed first-time quality. Task: availability, performance and quality, then the final OEE.",
      steps: [
        { text: "Availability uses actual run time — 395 minutes — over the planned 450.", latex: "A = \\frac{450 - 55}{450} = \\frac{395}{450} \\approx 87.8\\%" },
        { text: "Performance compares real output with the ideal 474 pieces producible during run time: 380 actual.", latex: "P = \\frac{380}{395 \\times 1.2} \\approx 80.2\\%" },
        { text: "Quality is 365 good of 380 produced; multiply the three factors for the final effectiveness.", latex: "OEE = 0.878 \\times 0.802 \\times 0.961 \\approx 67.7\\%" },
      ],
      conclusion: "67.7% — respectable for a changeover-heavy line, and nobody reaches that number unless the three factors are separated first.",
    },
    faqs: [
      { qAr: "كيف أحسب OEE للمعدات؟", aAr: "احسب الزمن المخطط بعد الاستراحات، واطرح التوقفات لتحصل على زمن التشغيل؛ التوفر = زمن التشغيل ÷ الزمن المخطط. الأداء = الإنتاج الفعلي ÷ (زمن التشغيل × الدورة المثالية)، والجودة = القطع السليمة ÷ المنتَج. اضرب العوامل الثلاثة ولا تجمعها أبداً — والاتجاه الشهري أهم من قياس منفرد.", qEn: "how to calculate OEE with example", aEn: "Start from planned time, subtract downtime to get run time; availability = run time ÷ planned time. Performance = actual output ÷ (run time × ideal cycle); quality = good pieces ÷ produced. Multiply the three — never add — and judge the monthly trend, not one reading." },
      { qAr: "ما الفرق بين التوفر والأداء والجودة في OEE؟", aAr: "التوفر عن الوقت الضائع: أعطال وتغيير موديل وانتظار مواد. الأداء عن السرعة المفقودة: توقفات مصغرة وتخفيض ودورة أبطأ من المثالية. الجودة عن القطع المرفوضة وإعادة العمل. كل عامل يعالَج بأدوات مختلفة: TPM للأول، وتدقيق الدورة للثاني، وسبب جذري للثالث — والفصل أهم من الرقم النهائي.", qEn: "availability performance quality OEE factors", aEn: "Availability = lost time: breakdowns, changeovers, waiting. Performance = lost speed: micro-stops, throttling, slow cycles. Quality = rejects and rework. Each is fixed differently — TPM, cycle audit, root-cause study — so separating them matters more than the final number." },
      { qAr: "ما هي القيمة العالمية الجيدة لـ OEE؟", aAr: "المعيار المتداول للعالمية 85% (توفر 90% × أداء 95% × جودة 99.9%)، لكن معظم المصانع الحقيقية تعمل بين 40% و60%. خط متعدد الموديلات بتغييرات كثيرة لن يصل 85% ولا يجب أن يستهدفها عنفاً. قارن الخط بنفسه شهراً بعد شهر — الاتجاه أهم من الرقم المطلق.", qEn: "world class OEE benchmark 85", aEn: "The circulated world-class figure is 85% (90% × 95% × 99.9% factors), yet most real plants run at 40–60%. A multi-model line with frequent changeovers will not reach 85% and should not chase it. Compare the line with itself month over month — trend beats the absolute number." },
    ],
  },
  {
    slug: "mtbf-reliability",
    fieldContextAr: "أول ما أفتح سجل صيانة في أي مصنع أسأل سؤالاً واحداً قبل أي رقم: هل هذه الأعطال أعطال فعلاً؟ أغلب السجلات تخلط التوقفات المخططة والتنظيف والاستراحات بالأعطال الحقيقية، فيخرج MTBF وهمياً مضخماً يخدع خطة الوقاية. الـ MTBF زمن تشغيل مقسوم على الأعطال الحقيقية فقط، والـ MTTR متوسط زمن الإصلاح، والتوفر يتحقق من طريقين: زمن التشغيل على الزمن الكلي أو MTBF على مجموع MTBF مع MTTR — والطريقان لنفس النتيجة. افصل الأعطال أولاً؛ الباقي رياضيات سهلة.",
    fieldContextEn: "The first thing I do with any maintenance log is ask one question before any number: are these failures actually failures? Most records blend planned stops and breaks with true breakdowns, producing an inflated MTBF that fools the plan. MTBF is uptime divided by true failures only; MTTR is average repair time; availability has two equal roads — uptime over total time, or MTBF over MTBF+MTTR. Separate the failures first; the rest is easy math.",
    plantWarStoryAr: "مصنع نسيج في المحلة الكبرى اعتمد خطة وقائية على MTBF «مثبت» من السجلات بنحو 1900 ساعة، والتدقيق كشف أن التوقفات المخططة للتنظيف وتغيير الدستة كانت تُسجل ساعات تشغيل، فتضخم المتوسط ثلاث مرات تقريباً. حين بدأ الخط الثاني يتعطل أسبوعياً رغم «الخطة الممتازة»، فرزنا السجل بالكامل: بعد استبعاد التوقفات المخططة خرج MTBF حقيقي حوالي 640 ساعة، وأعدنا بناء فترات الوقاية على الرقم الحقيقي فرجع الخط استقراره خلال شهرين. الدرس: افصل الأعطال الحقيقية عن التوقفات المخططة قبل أي حساب موثوقية، وإلا بنيت تقويم صيانة لا توافق عليه الآلات.",
    plantWarStoryEn: "A textile plant in Mahalla built its preventive plan on an MTBF of about 1,900 h \"proven\" from records — planned cleaning and changeover stops were logged as running hours, tripling the average. When line 2 started failing weekly despite the excellent-looking plan, we re-filtered the log: planned stops excluded, true MTBF came out around 640 h, and rebuilding the preventive intervals on the real number restored the line's stability in two months. Separate true failures from planned stops before any reliability math, or you will build a maintenance calendar the machines never agreed to.",
    workedCaseAr: {
      title: "شهر كامل 720 ساعة بعطلين حقيقيين فقط",
      setup: "مخرطة رئيسية عملت شهراً تقويمياً كاملاً (720 ساعة)، والسجل بعد الفرز يظهر عطلين حقيقيين فقط بإجمالي إصلاح 26 ساعة، والتوقفات المخططة استُبعدت من العد مسبقاً. المطلوب: MTBF وMTTR والتوفر مع التحقق منه بطريقته المزدوجة.",
      steps: [
        { text: "زمن التشغيل الفعلي 694 ساعة بعد خصم الإصلاح من الشهر الكامل، والـ MTBF يقسمه على العطلين الحقيقيين.", latex: "MTBF = \\frac{694}{2} = 347\\ \\text{h}" },
        { text: "متوسط زمن الإصلاح MTTR يوزع 26 ساعة على العطلين: 13 ساعة لكل عطل.", latex: "MTTR = \\frac{26}{2} = 13\\ \\text{h}" },
        { text: "التوفر يتحقق من المسارين معاً: من الزمن المباشر ومن نسبة MTBF إلى مجموعها مع MTTR — والطريقان يعطيان 96.4% نفسها.", latex: "A = \\frac{MTBF}{MTBF + MTTR} = \\frac{347}{360} \\approx 96.4\\%" },
      ],
      conclusion: "347 ساعة وتوفر 96.4% — أرقام تُخطط عليها بثقة؛ MTBF مضخم ثلاث مرات يبني تقويم صيانة لا توافق عليه الآلات أبداً.",
    },
    workedCaseEn: {
      title: "A full 720-hour month with two true failures",
      setup: "A main lathe ran a full calendar month (720 h); after filtering, the log shows exactly two true failures with 26 h of total repair time, and planned stops were already excluded from the count. Task: MTBF, MTTR and availability — verified through both routes.",
      steps: [
        { text: "Actual uptime is 694 h after deducting repair time from the full month, and MTBF divides it by the two true failures.", latex: "MTBF = \\frac{694}{2} = 347\\ \\text{h}" },
        { text: "MTTR spreads the 26 h of repair across both failures: 13 h each.", latex: "MTTR = \\frac{26}{2} = 13\\ \\text{h}" },
        { text: "Availability verifies from both roads — direct time ratio and MTBF over its sum with MTTR — and both land on 96.4%.", latex: "A = \\frac{MTBF}{MTBF + MTTR} = \\frac{347}{360} \\approx 96.4\\%" },
      ],
      conclusion: "347 h and 96.4% availability — numbers worth planning on; a 3× inflated MTBF builds a maintenance calendar the machines never agreed to.",
    },
    faqs: [
      { qAr: "كيف أحسب MTBF لأصل إنتاجي؟", aAr: "اجمع ساعات التشغيل الفعلي للأصل خلال فترة كافية (شهر على الأقل) واقسمها على عدد الأعطال الحقيقية فقط، دون التوقفات المخططة والتنظيف. مثال: شهر 720 ساعة بعطلين وإصلاح 26 ساعة — التشغيل 694 والـ MTBF يساوي $\\frac{694}{2} = 347\\ \\text{h}$. وكلما طالت العينة استقر الرقم أكثر.", qEn: "how to calculate MTBF for equipment", aEn: "Sum operating hours over a long enough window and divide by true failures only — no planned stops, no cleaning. Example: a 720 h month with two failures and 26 h of repair gives 694 h uptime and MTBF of $\\frac{694}{2} = 347\\ \\text{h}$. Longer windows steady the statistic." },
      { qAr: "ما الفرق بين MTBF و MTTR و التوفر؟", aAr: "MTBF يقيس الفترة بين الأعطال (الموثوقية)، وMTTR يقيس سرعة الإصلاح (قابلية الصيانة)، والتوفر ناتجهما مجتمعين: MTBF ÷ (MTBF + MTTR). أصل بطيء الإصلاح يهدم التوفر رغم MTBF ممتاز، والعكس صحيح. ولهذا تعالجها بأدوات مختلفة: الوقاية للموثوقية، والمخزون والتدريب لقابلية الصيانة.", qEn: "difference between MTBF MTTR and availability", aEn: "MTBF measures the gap between failures (reliability); MTTR the repair speed (maintainability); availability combines them: MTBF ÷ (MTBF + MTTR). A slow-repair asset wrecks availability despite a great MTBF — so prevention fixes the first, spares and training fix the second." },
      { qAr: "لماذا يختلف MTBF المحسوب عن كتالوج الشركة المصنعة؟", aAr: "كتالوج المصنع قيمة تصميمية لمجتمع مثالي تحت ظروف تشغيل محددة، بينما حسابك يقيس أصولك الفعلية ببيئتك وحملك. الفارق بينهما تشخيص لا خطأ: انخفاض كبير يعني مشكلة تركيب أو تشغيل أو تشحيم، وارتفاع كبير يعني عينة قصيرة. اعتمد على الرقم المقاس في التخطيط واترك الكتالوج للمرجعية.", qEn: "measured MTBF vs manufacturer catalogue", aEn: "The catalogue is a design value; your number measures real assets under your load and maintenance diet. The gap is diagnostic: a big shortfall points to installation, operation or lubrication trouble; a big surplus to a short sample. Plan on the measured value, not the catalogue." },
    ],
  },
];
