/**
 * Engineering Standard & Field Guide layer (Wave S1 — Edge).
 * For EVERY calculator in the canonical registry (core/registry.ts) this file
 * provides the governing international standard, when-to-use guidance, design
 * interpretation rule and a field tip — in both Arabic and English. The UI
 * renders it next to the calculator runner on /engineering/[slug].
 * Constitution §4: keyed 1:1 to registry slugs; §11.3 spirit: professional
 * interpretation, not just numbers. tests/s1-edge-guides-and-freetools.test.ts
 * enforces 100% coverage + bilingual parity + zero empty fields.
 */

export interface EngineeringGuide {
  /** Must match CalculatorDefinition.slug exactly (registry.ts). */
  slug: string;
  /** Governing international standard(s), e.g. "IEC 60364-5-52", "NEC 210.19(A)". */
  standardRef: string;
  whenToUseAr: string;
  whenToUseEn: string;
  designGuidanceAr: string;
  designGuidanceEn: string;
  fieldTipAr: string;
  fieldTipEn: string;
}

const GUIDES: readonly EngineeringGuide[] = [
  {
    slug: "three-phase-power",
    standardRef: "IEEE Std 141 (Red Book) / IEC 60038",
    whenToUseAr: "حساب القدرة الفعالة والتفاعلية والظاهرية لأحمال ثلاثية الأطوار (محرّكات، لوحات توزيع، مكثفات) من جهد الخط وتيار الخط ومعامل القدرة.",
    whenToUseEn: "Compute active, reactive and apparent power for any three-phase load (motors, distribution boards, capacitor banks) from line voltage, line current and power factor.",
    designGuidanceAr: "قارن معامل القدرة المحسوب بحدود العقدة مع الشركة الموصّلة (عادة 0.90–0.95)؛ أي انخفاض عنه يعني غرامات وفاتورة أكبر. القدرة الظاهرية هي ما يحدد سعة القاطع والكابل وليس القدرة الفعالة.",
    designGuidanceEn: "Compare the computed power factor with the utility contract limit (typically 0.90–0.95); anything below it triggers penalties. Apparent power — not active power — sizes breakers and cables.",
    fieldTipAr: "في المحرّكات القديمة قِس التيار الفعلي بكماشة قياس تحت الحمل الكامل؛ لوحة البيانات تفقد دقتها بعد الإصلاحات وإعادة اللف.",
    fieldTipEn: "On older motors, clamp-meter the actual current at full load — nameplate values drift after rewinds and repairs.",
  },
  {
    slug: "voltage-drop",
    standardRef: "IEC 60364-5-52 / NEC 210.19(A) Informational Note",
    whenToUseAr: "التحقق من هبوط الجهد في أي مسار كابل (تغذية أو فرع) قبل الاعتماد، خاصة للمسافات الطويلة والأحمال الحساسة كالمحرّكات والإضاءة.",
    whenToUseEn: "Verify voltage drop on any feeder or branch run before sign-off — critical for long distances and sensitive loads like motors and lighting.",
    designGuidanceAr: "الحد الهندسي المقبول: 3% للمسار الفرعي و5% كحد أقصى مجمّع (فرعي + تغذية) عند نقطة الاستخدام. الهبوط الزائد يقلل عزم المحرّك بمربع الجهد تقريباً ويسخّن الكابل.",
    designGuidanceEn: "Accepted design limits: 3% for the branch and 5% combined (branch + feeder) at the point of use. Excess drop cuts motor torque roughly with voltage squared and heats the cable.",
    fieldTipAr: "إذا كان الهبوط على الحد، ارفع مقطع الكابل درجة واحدة بدلاً من تقليص الطول — التكلفة الإضافية أقل من تغيير المسار لاحقاً.",
    fieldTipEn: "When drop lands on the limit, go one cable size up instead of shortening the route — cheaper than re-routing later.",
  },
  {
    slug: "transformer-sizing",
    standardRef: "IEC 60076-1 / IEEE C57.12.00",
    whenToUseAr: "اختيار قدرة المحوّل (kVA) من مجموع الأحمال المستمرة والمتقطعة مع معاملات التزامن والنمو المستقبلي.",
    whenToUseEn: "Select transformer kVA from the sum of continuous and intermittent loads with diversity and future-growth factors.",
    designGuidanceAr: "لا تحمّل المحوّل أكثر من 80% من قدرته الاسمية في التشغيل المستمر، واترك هامش نمو 20–25% للتوسع؛ التحميل الزائد المستمر يقلل العمر الحراري للعزل إلى النصف كل 6–8 درجات زيادة.",
    designGuidanceEn: "Do not load beyond ~80% of nameplate continuously and keep a 20–25% growth margin; sustained overload halves insulation life for every extra 6–8 °C.",
    fieldTipAr: "راجع منحنى التحميل الفعلي بعد شهر من التشغيل — الأحمال المحسوبة نظرياً تنحرف كثيراً عن الواقع، واقرأ التيار في ذروة الصيف لا في الربيع.",
    fieldTipEn: "Review the actual load profile one month after commissioning — calculated loads drift from reality, and read current at summer peak, not spring.",
  },
  {
    slug: "power-factor-correction",
    standardRef: "IEC 60831 / IEEE Std 18",
    whenToUseAr: "حساب سعة مكثفات تصحيح معامل القدرة المطلوبة للانتقال من معامل القدرة الحالي إلى المستهدف (عادة 0.92–0.95) لتجنب غرامات الشركة الموصّلة.",
    whenToUseEn: "Compute the capacitor bank kvar needed to move the present power factor to the target (typically 0.92–0.95) and avoid utility penalties.",
    designGuidanceAr: "لا تصحح فوق 0.95 لتجنب التشغيل السالب (leading) وارتفاع الجهد عند الأحمال الخفيفة؛ مع المحرّكات ذات المحولات الترددية (VFD) استخدم بنوكاً مزودة بملفات رفض (detuned) لمقاومة التوافقيات.",
    designGuidanceEn: "Do not correct above 0.95 — leading operation raises voltage at light load; with VFD loads use detuned (reactor-equipped) banks to withstand harmonics.",
    fieldTipAr: "اقسم البنك إلى خطوات تحكم (3–6 خطوات) مع منظم أوتوماتيكي؛ بنك خطوة واحدة يسبب ارتفاعات جهد وانتقالات قدرة قاسية.",
    fieldTipEn: "Split the bank into 3–6 controlled steps with an automatic regulator — a single-step bank causes voltage spikes and harsh power swings.",
  },
  {
    slug: "cable-fault-current",
    standardRef: "IEC 60909-0 / NEC 110.10",
    whenToUseAr: "حساب تيار القصر المحتمل عند نقطة التغذية لاختيار قواطع وقواطع صمامات بسعة قطع (Icu) آمنة أعلى من تيار القصر المتاح.",
    whenToUseEn: "Estimate available short-circuit current at the supply point to select breakers and fuses with an interrupting rating (Icu) above the available fault current.",
    designGuidanceAr: "قدرة القطع لكل جهاز حماية يجب أن تتجاوز تيار القصر المتاح عند نقطة تركيبه — جهاز بقدرة قطع أقل ينفجر عند أول قصر حقيقي. القيم الكهربائية للحماية والتنسيق التتابعي (selectivity) تُراجع معاً.",
    designGuidanceEn: "Every protective device's interrupting rating must exceed the available fault current at its installation point — an underrated device can explode on the first real fault. Review AIC and selectivity together.",
    fieldTipAr: "خذ أسوأ حالة: أقصر مسار كابل وأكبر محوّل متاح. القياس الفعلي بمحلل جودة قدرة يكشف قيماً أعلى من الورقية عند الشبكات القديمة.",
    fieldTipEn: "Take the worst case: shortest cable run and largest transformer. A power-quality meter often reveals higher fault levels than paperwork on aged networks.",
  },
  {
    slug: "shaft-torque-power",
    standardRef: "ISO 6336 / AGMA 2001",
    whenToUseAr: "تحويل بين العزم والسرعة الدورانية والقدرة على عمود الدوران (محرّك، صندوق تروس، شافت نقل) لاختيار المحرّك أو التحقق من الحمل.",
    whenToUseEn: "Convert between torque, rotational speed and shaft power (motor, gearbox, drive shaft) to size the motor or verify the driven load.",
    designGuidanceAr: "راعِ عزم الإقلاع وحمل البدء، لا القدرة المستقرة فقط؛ محرّك يعمل على 100% من قدرته باستمرار يحتاج عامل خدمة 1.15 على الأقل، وعزم الإقلاع في الأحمال الطاردة يصل إلى 2–3 أضعاف العزم الاسمي.",
    designGuidanceEn: "Account for breakaway and starting torque, not just steady power; a continuously 100%-loaded motor needs a service factor of at least 1.15, and shock loads can demand 2–3× rated torque.",
    fieldTipAr: "العزم الزائد عن الحاجة يهدر طاقة ويكبّر المحرّك والتغذية؛ اختر السرعة والعزم من منحنى الحمل الفعلي للآلة لا من الاسمية وحدها.",
    fieldTipEn: "Oversizing wastes energy and inflates motor and feeder sizing — pick speed and torque from the machine's real load curve, not the nameplate alone.",
  },
  {
    slug: "pump-power",
    standardRef: "ANSI/HI 1.3 / ISO 9906",
    whenToUseAr: "حساب القدرة الهيدروليكية وقدرة عمود المضخة (brake power) من التدفق والضغط/الارتفاع والكفاءة لاختيار المحرّك الكهربائي.",
    whenToUseEn: "Compute hydraulic power and brake shaft power from flow, head and efficiency to select the electric motor for a pump.",
    designGuidanceAr: "القدرة الهيدروليكية ÷ الكفاءة تعطي قدرة العمود؛ أضف عامل خدمة للمحرّك 1.15 واراعِ أن الكفاءة في البيانات تنطبق عند نقطة التشغيل المعلنة فقط (BEP) — الانحراف عنها يرفع الاستهلاك ويبدأ بالتآكل الكفوي.",
    designGuidanceEn: "Hydraulic power ÷ efficiency gives shaft power; add a 1.15 motor service factor, and remember quoted efficiency applies only at the declared duty point (BEP) — off-BEP operation raises draw and starts cavitation-erosion wear.",
    fieldTipAr: "معظم المضخات تعمل أبعد من BEP في الواقع؛ لو انخفضت الكفاءة 10% عن البيانات فتحقق أولاً من خلوص الدوّار (wear ring) وارتفاع السحب.",
    fieldTipEn: "Most pumps drift off-BEP in service; if efficiency drops 10% below datasheet, check impeller clearance (wear ring) and suction head first.",
  },
  {
    slug: "belt-pulley-drive",
    standardRef: "ISO 4184 / RMA IP-20 (V-belts)",
    whenToUseAr: "حساب نسبة السرعة والقطر الفعال والطول الاسمي للحزام في ناقل الحركة بالأحزمة بين محرّك وآلة مدارة.",
    whenToUseEn: "Compute speed ratio, effective pulley diameter and nominal belt length for a V-belt drive between a motor and a driven machine.",
    designGuidanceAr: "نسبة التخفيض العملية للدرجة الواحدة تُبعد عن 8:1 لأن زاوية الاحتفاظ على البكرة الصغيرة تضعف؛ الالتفاف الأدنى على البكرات يجب ألا يقل عن 120 درجة وإلا زاد الانزلاق والحرارة.",
    designGuidanceEn: "Keep single-stage ratios well below 8:1 — wrap angle on the small sheave weakens; minimum wrap on pulleys should stay ≥120° or slip and heat build up.",
    fieldTipAr: "شدّ الحزام بشدادة الاهتزاز لا بالإحساس؛ الشد الزائد يقتل محامل المحرّك، والتفلطل يشعل الانزلاق — افحص الشد بعد أول 24 ساعة تشغيل.",
    fieldTipEn: "Tension belts with a frequency/deflection gauge, not by feel: over-tension kills motor bearings while slack breeds slip — re-check tension after the first 24 hours of running.",
  },
  {
    slug: "gear-train",
    standardRef: "ISO 6336 / AGMA 2001-D04",
    whenToUseAr: "حساب النسبة الإجمالية والسرعة النهائية وعزم الخرج في سلسلة تروس متدرجة (صندوق تروس، مخفض سرعة).",
    whenToUseEn: "Compute total ratio, final speed and output torque through a compound gear train (gearbox, speed reducer).",
    designGuidanceAr: "العزم يتراكم مع النسبة لكن الكفاءة تنقص بكل درجة (≈1–2% لكل مرحلة تروس أسطوانية)؛ اختبر قدرة الأسنان على التلامس والانحناء (contact/bending) لا النسبة فقط — الفشل المعتاد هو سن وليس سرعة.",
    designGuidanceEn: "Torque accumulates with ratio but every stage costs 1–2% efficiency (spur stages); verify tooth contact and bending capacity, not just ratio — the classic failure is a tooth, not speed.",
    fieldTipAr: "درجات النسب الكبيرة توزّعها على مراحل بمقدار √النسبة لكل مرحلة يقلل الحجم والضجيج؛ وافحص زيت صندوق التروس أول 500 ساعة للتحقق من التآكل.",
    fieldTipEn: "Split large ratios across stages sized near the √ratio per stage to cut size and noise, and sample gearbox oil at the first 500 hours to confirm wear behaviour.",
  },
  {
    slug: "bearing-l10-life",
    standardRef: "ISO 281 / ISO 76",
    whenToUseAr: "تقدير العمر الاسمي L10 (مليون دورة أو ساعات) للمحامل الكروية والدعامية من الحمل الديناميكي والحمل المطبق.",
    whenToUseEn: "Estimate basic rating life L10 (million revolutions or hours) for ball and roller bearings from dynamic load rating and applied load.",
    designGuidanceAr: "L10 يعني أن 10% من الدفعة ستفشل قبل هذا العمر — عمر التصميم العملي للمعدات الحرجية يُطلب عادة L10 ≥ 25–40 ألف ساعة؛ الحمل يتربع العمر (L∝(C/P)³ للكروية) فأي زيادة حمل صغيرة تختصر العمر جذرياً.",
    designGuidanceEn: "L10 means 10% of the batch fails first — for critical machinery specify L10 ≥ 25–40 thousand hours; life scales as (C/P)³ for ball bearings, so small load increases slash life drastically.",
    fieldTipAr: "معظم المحامل لا تموت من التعب بل من التلوث والتشحيم الخاطئ؛ لو كان العمر المحسوب أعلى بكثير من الواقع فافحص نظافة التركيب ومناسبة الشحم ودرجة حرارة التشغيل.",
    fieldTipEn: "Bearings rarely die of fatigue — contamination and wrong lubrication kill them first; if real life is far below the calculation, audit mounting cleanliness, grease fit and operating temperature.",
  },
  {
    slug: "pipe-head-loss",
    standardRef: "Darcy–Weisbach / Crane TP-410",
    whenToUseAr: "حساب فقد الرأس الاحتكاكي في مواسير الماء والسوائل من التدفق والقطر ومعامل الخشونة لاختيار المضخة وتحديد قطر المسار.",
    whenToUseEn: "Compute friction head loss in water/liquid piping from flow, diameter and roughness to size pumps and confirm pipe diameter.",
    designGuidanceAr: "السرعة الاقتصادية داخل المواسير 1–3 م/ث للسحب و3–4 م/ث للدفع؛ فقد الرأس يتدرج مع مربع السرعة فمضاعفة التدفق تضاعف الفقد أربع مرات تقريباً — اربط النتيجة بمنحنى النظام مقابل منحنى المضخة.",
    designGuidanceEn: "Economic velocities: 1–3 m/s suction, 3–4 m/s discharge; loss scales with velocity squared, so doubling flow quadruples friction — always match the result against system curve vs pump curve.",
    fieldTipAr: "لا تنسَ الفقد الموضعي (زوايا، صمامات، تفرعات) — كثيراً ما يضاهي الفقد الموضعي الاحتكاكي أو يزيده؛ أضف 10–20% كاحتياطي تصميم على الفقد المحسوب للمواسير القديمة.",
    fieldTipEn: "Do not ignore minor losses (elbows, valves, tees) — they often match or exceed pipe friction; add a 10–20% design allowance on aged networks.",
  },
  {
    slug: "hydraulic-cylinder",
    standardRef: "ISO 6020-2 / ISO 3320",
    whenToUseAr: "حساب قوة وقطر المكبس الهيدروليكي وضغط التشغيل المطلوب للحمل (دفع وسحب) في أنظمة القوى الهيدروليكية.",
    whenToUseEn: "Compute cylinder force, bore diameter and required operating pressure for the load (extend and retract) in hydraulic power systems.",
    designGuidanceAr: "قوة السحب أقل من الدفع بسبب عمود المكبس — راجع الحالتين؛ اترك هامش ضغط 20% فوق الحساب للتسريبات وديناميكية البدء، وتحقق من انبعاج العمود (buckling) في الأحمال الضاغطة الطويلة.",
    designGuidanceEn: "Retract force is lower than extend because of the rod — check both cases; keep a ~20% pressure margin for leakage and starting dynamics, and verify rod buckling on long compression strokes.",
    fieldTipAr: "القطر القياسي أذكى من القطر المحسوب بالضبط — اختر المقاس المتاح الأعلى مباشرة؛ المكابس المقاسة على الحد بالضبط تتعب المضخة وتسخن الزيت عند أول انحراف في الحمل.",
    fieldTipEn: "Prefer the next standard bore up rather than the exact computed one; cylinders sized exactly to the limit starve the pump and heat the oil at the first load deviation.",
  },
  {
    slug: "orifice-flow",
    standardRef: "ISO 5167-2 / ASME MFC-3M",
    whenToUseAr: "حساب التدفق عبر صفيحة الحاجز (orifice) من فرق الضغط والأبعاد، أو حساب الفرق المطلوب لتدفق معلوم في قياس التدفق.",
    whenToUseEn: "Compute flow through an orifice plate from differential pressure and geometry, or the differential needed for a known flow in flow measurement.",
    designGuidanceAr: "نسبة القطر β تعمل بدقة داخل 0.2–0.75، ويشترط معيار ISO مسافة مستقيمة أمام وبعد الصفيحة (≈20D و5D)؛ خارج هذه الشروط معامل التفريغ ينحرف والقياس يخطئ بصمت.",
    designGuidanceEn: "Beta ratio is accurate within 0.2–0.75, and ISO requires straight runs upstream/downstream (≈20D and 5D); outside these conditions the discharge coefficient drifts and measurement errs silently.",
    fieldTipAr: "حواف الصفيحة البالية أو المتراكمة تُغيّر القراءة أكثر من أي عامل آخر — افحص الحافة الدائرية (sharp edge) دورياً؛ المتراكقات الكلسية مشكلة أولى في مياه التبريد.",
    fieldTipEn: "A worn or fouled plate edge shifts the reading more than anything else — inspect the sharp edge periodically; scale build-up is the #1 culprit in cooling water service.",
  },
  {
    slug: "pump-npsha",
    standardRef: "ANSI/HI 9.6.1 / ISO 9906",
    whenToUseAr: "حساب NPSHA المتاح عند فم المضخة من الضغط الجوي والارتفاع والفقد والضغط البخاري ومقارنته بـ NPSHR لمنع التكهف (cavitation).",
    whenToUseEn: "Compute available NPSHA at the pump suction from atmospheric pressure, elevation, losses and vapour pressure, and compare with NPSHR to prevent cavitation.",
    designGuidanceAr: "القاعدة الهندسية: NPSHA ≥ NPSHR + هامش 0.5–1.0 م (وأكثر للسوائل الساخنة)؛ التكهف يدمر الدوّار تدريجياً بصوت الحصى ويُلغي الضمان — التسريب الخفيف عند السحب أو فلتر مسدود كفيل بإسقاط NPSHA تحت الحد.",
    designGuidanceEn: "Design rule: NPSHA ≥ NPSHR + 0.5–1.0 m margin (more for hot liquids); cavitation grinds the impeller away with a gravel sound and voids warranties — a leaking suction or clogged strainer alone can drop NPSHA below the limit.",
    fieldTipAr: "في الموقع استمع للمضخة: صوت خشخشة حصى = تكهف الآن. وقِس ضغط السحب بمقياس فعلي عند التدفق الكامل لا عند الصمام المغلق.",
    fieldTipEn: "On site, listen: a crackling-gravel sound is live cavitation. Measure suction pressure with a real gauge at full flow, not against a closed valve.",
  },
  {
    slug: "rc-beam-bending",
    standardRef: "ACI 318-19 (Ch. 9) / ECP 203",
    whenToUseAr: "التحقق من قدرة انحناء كمرات الخرسانة المسلحة (φMn ≥ Mu) وحساب مساحة حديد التسليح الشدي المطلوبة للعزم الأقصى.",
    whenToUseEn: "Verify flexural capacity of reinforced concrete beams (φMn ≥ Mu) and compute required tension reinforcement area for the maximum moment.",
    designGuidanceAr: "اجعل المقطع tension-controlled (ρ أقل من حد التوازن) لضمان مرونة هشاشة واضحة قبل الفشل؛ العمق الفعال d أهم من عرض الكمرة — زيادة العمق ترفع القدرة مربعاً تقريباً مقابل تربية حديد باهظة.",
    designGuidanceEn: "Keep the section tension-controlled (ρ below the balanced limit) for a ductile, visibly warned failure; effective depth d beats beam width — extra depth raises capacity near-quadratically versus costly extra steel.",
    fieldTipAr: "افحص الغطاء الخرساني والتغطية الفعلية للحديد في الموقع؛ 2 سم ناقصة في الغطاء تعني صدأ مبكر وقدرة أقل، وترتيب الأسياخ في المقطع يغيّر d الفعلي عن الحساب.",
    fieldTipEn: "Check cover and actual bar placement on site: 20 mm of lost cover means early corrosion and lower capacity, and bar stacking changes the real effective depth from the calculation.",
  },
  {
    slug: "concrete-mix-volume",
    standardRef: "ACI 211.1 / ASTM C94",
    whenToUseAr: "حساب أحجام الخرسانة المطلوبة للعناصر (قواعد، أعمدة، كممرات) وتحويلها إلى عدد خلاطات أو أمتار مكعبة للطلب.",
    whenToUseEn: "Compute concrete volumes for members (footings, columns, slabs) and convert to mixer loads or cubic metres for ordering.",
    designGuidanceAr: "أضف 5–10% فوق الحجم النظري للهدر والانضغاط والفوائض في القوالب؛ الطلب بالنقص يعني لحناً بارداً (cold joint) وسط المقطع وهو عيب بنيوي لا يُرمم بإعادة صب.",
    designGuidanceEn: "Add 5–10% above theoretical volume for waste, consolidation and form overflow; under-ordering means a cold joint mid-section — a structural defect no re-pour repairs.",
    fieldTipAr: "قِس أبعاد الحفر الفعلية في الموقع قبل الطلب — الحفر يخرج أكبر من المخطط دائماً؛ وراقب شهادة الخلاطة (batch ticket) للتأكد من النسبة المائية/الإسمنتية.",
    fieldTipEn: "Measure actual excavation dimensions before ordering — digs always come out larger than drawings; and check the truck batch ticket to confirm the water/cement ratio.",
  },
  {
    slug: "cooling-load",
    standardRef: "ASHRAE Handbook—Fundamentals (Ch. 17–18) / ACCA Manual J",
    whenToUseAr: "تقدير حمل التبريد للفراغات من الكسب الشمسي والإشغال والإضاءة والأجهزة واختيار وحدة التكييف المناسبة (BTU/h أو kW).",
    whenToUseEn: "Estimate space cooling load from solar gain, occupancy, lighting and equipment to select the right AC unit (BTU/h or kW).",
    designGuidanceAr: "لا تحمّل الجهاز فوق 100% من الحمل المحسوب ولا تفرّط بحساسية كبيرة — جهاز أكبر من الحمل يبرد سريعاً ولا يجفف الرطوبة فيشعر المستخدم بالبلل؛ الهامش الهندسي المعتاد 10–15% فقط.",
    designGuidanceEn: "Neither oversize the unit far above the load nor size it razor-thin — an oversized unit short-cycles, cools fast and leaves humidity high; the usual engineering margin is only 10–15%.",
    fieldTipAr: "أغلب الشكاوى الصيفية ليست في وحدة التكييف بل في تسريب القنوات ونوافذ بزجاج سيئ — قبل ترقية الجهاز افحص القنوات والزجاج والعزل؛ توفير يصل إلى 30% من الحمل.",
    fieldTipEn: "Most summer complaints trace to duct leaks and poor glazing, not the AC unit — audit ducts, glass and insulation before upsizing; savings can reach 30% of the load.",
  },
  {
    slug: "duct-sizing",
    standardRef: "ASHRAE Handbook—Fundamentals / SMACNA",
    whenToUseAr: "اختيار مقطع القنوات الهوائية من التدفق وحد السرعة المسموح بطريقة الاحتكاك المتساوي (equal friction) أو استرجاع الضغط الساكن.",
    whenToUseEn: "Size air ducts from flow and allowable velocity via the equal-friction or static-regain method.",
    designGuidanceAr: "حدود السرعة للضجيج: 4–5 م/ث في الفراغات المشغولة و6–8 م/ث في القنوات الرئيسية فوق الأسقف المستورة؛ قناة أصغر من الحد ترفع فقد الضغط وتستهلك مروحة أكبر طوال عمر المنشأة.",
    designGuidanceEn: "Noise-driven velocity limits: 4–5 m/s in occupied spaces and 6–8 m/s in concealed mains; undersized ducts raise pressure loss and force a bigger fan for the building's whole life.",
    fieldTipAr: "استخدم المقاطع القياسية (SMACNA) المتاحة تجارياً لا المقاسات المحسوبة بالضبط، وامنع الانحناءات الحادة المتلاصقة — كل 90° حادة تساوي أمتاراً من الاحتكاك المستقيم.",
    fieldTipEn: "Use commercially available standard sizes (SMACNA) rather than exact computed dimensions, and avoid stacked sharp bends — every tight 90° costs metres of straight-run friction.",
  },
  {
    slug: "oee-calculator",
    standardRef: "ISO 22400-2 / SEMI E79",
    whenToUseAr: "حساب الفعالية الإجمالية للمعدات OEE من التوفر والأداء والجودة لتقييم أداء خط إنتاج وتحديد مصادر الفاقد الستة الكبرى.",
    whenToUseEn: "Compute Overall Equipment Effectiveness (OEE) from availability, performance and quality to benchmark a production line and locate the six big losses.",
    designGuidanceAr: "OEE عالمياً ممتاز عند 85% ومعظم المصانع تعمل عند 60%؛ كشف المكوّن الأضعف (توفر؟ أداء؟ جودة؟) أهم من الرقم نفسه — النسبة المنخفضة بسبب الجودة تعالج بغير طريقة النسبة المنخفضة بسبب الأعطال.",
    designGuidanceEn: "World-class OEE is 85% while most plants run near 60%; finding the weakest component (availability? performance? quality?) matters more than the number — a quality-driven loss is fixed differently from a breakdown-driven one.",
    fieldTipAr: "ثبّت تعريف الأوقات (الوقت المخطط، التوقف المصغر) قبل القياس وإلا اختلفت النسب بين الورديات؛ سجل الأعطال الآلي أفضل 100 مرة من السجل اليدوي.",
    fieldTipEn: "Lock the time definitions (planned time, minor stops) before measuring or rates will differ between shifts; automated fault logging beats manual sheets by orders of magnitude.",
  },
  {
    slug: "mtbf-reliability",
    standardRef: "ISO 14224 / MIL-HDBK-217F",
    whenToUseAr: "حساب متوسط الفترة بين الأعطال MTBF ودرجة التوفر من زمن التشغيل وعدد الأعطال لتخطيط الصيانة الوقائية وقياس موثوقية الأصول.",
    whenToUseEn: "Compute Mean Time Between Failures (MTBF) and availability from operating time and failure count to plan preventive maintenance and benchmark asset reliability.",
    designGuidanceAr: "MTBF إحصائي لا تعاقدي: يصح لمجتمع أصول متشابهة على مدى زمني طويل، وهو مختلف تماماً عن العمر التصميمي؛ صيّغ خطة الوقاية على MTBF الفعلي المقاس لا على كتالوج الشركة المصنعة.",
    designGuidanceEn: "MTBF is statistical, not contractual: it applies to a population of similar assets over a long window and is not the design life; base preventive plans on measured MTBF, never on the vendor catalogue value.",
    fieldTipAr: "افصل الأعطال الحقيقية عن التوقفات المخططة في السجلات قبل الحساب — خلطهما يضخم MTBF زوراً؛ وتتبع الاتجاه عبر الأشهر: انخفاض MTBF المتحرك إنذار مبكر يستحق فحصاً جذرياً.",
    fieldTipEn: "Separate true failures from planned stops in the records before computing — mixing them inflates MTBF; and track the rolling trend: a falling moving-average MTBF is an early warning worth a root-cause review.",
  },
];

const BY_SLUG = new Map<string, EngineeringGuide>();
for (const guide of GUIDES) {
  if (BY_SLUG.has(guide.slug)) {
    throw new Error(`Duplicate engineering guide slug "${guide.slug}".`);
  }
  BY_SLUG.set(guide.slug, guide);
}

/** Guide lookup by calculator slug — `undefined` when the slug is unknown. */
export function getEngineeringGuide(slug: string): EngineeringGuide | undefined {
  return BY_SLUG.get(slug);
}

export function listEngineeringGuides(): readonly EngineeringGuide[] {
  return GUIDES;
}
