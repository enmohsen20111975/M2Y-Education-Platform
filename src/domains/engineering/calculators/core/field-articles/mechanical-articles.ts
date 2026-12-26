/**
 * Deep field articles — mechanical discipline (Wave S2 — Edge).
 * Human-voice practical context, real plant war stories, fully worked
 * industrial cases and authentic engineer FAQs for the 5 mechanical
 * calculators of the canonical registry (core/registry.ts).
 */

import type { FieldArticle } from "./types";

export const MECHANICAL_FIELD_ARTICLES: readonly FieldArticle[] = [
  {
    slug: "shaft-torque-power",
    fieldContextAr: "شوف عمال الشارع وهم بيدفعوا عربية فول واقفة: اللي يقدر يحرّكها من السكون ده عزمه عالي، واللي بيمشي بيها بعد ما تتحرك ده قدرته عالية — نفس الحكاية على عمود الدوران بالظبط. العزم هو القوة اللي بتقلع الحمل من مكانه، والقدرة هي العزم مضروب في السرعة الدورانية، والثلاثة مرتبطين بعلاقة واحدة لا يمكن كسرها. لو حسبت القدرة المستقرة بس وقلبت الصفحة، أول عرقلة أو حمل مفاجئ هيقولك إن الرقم الورقي مش هو اللي بيختار الربط ولا العمود.",
    fieldContextEn: "Watch street porters struggling with a stalled cart: the one who can get it moving from standstill has torque, the one who keeps it rolling has power — exactly the same story on a rotating shaft. Torque is the force that breaks a load loose; power is torque multiplied by rotational speed. Size the drive on steady power alone and the first jam or shock load will show you that the paper number is not what chooses the coupling or survives the shaft.",
    plantWarStoryAr: "في كسارة أولية بمصنع أسمنت، اختير محرّك الكسارة على القدرة المستقرة المكتوبة في الكتالوج — والورقة كانت سليمة تماماً. الواقع إن كل عرقلة صخر كانت تطلب نحو 2.5 ضعف العزم الاسمي، فدبابيس الربط المرن بين المحرك والعمود بتتقطع مرة كل أسبوع تقريباً، وورديات الصيانة بتعرف موعد توقف الجمعة أسبوعاً بأسبوع. التشخيص أظهر أن الحساب الأصلي تجاهل عزم الإقلاع والعزم الصدمي خالص. الحل جاء في درجتين: ربط مصنّف على فئة عزم صدمي أعلى، وسوفت ستارت يمنع اندفاع البدء عن قص الحمل المفاجئ. سنة كاملة بعد التعديل بدون قطعة واحدة، واجتماع الصيانة الأسبوعي بقى بيتكلم في موضوعات تانية.",
    plantWarStoryEn: "At a primary crusher in a cement plant the motor was picked on the catalogue's steady-state power — the paperwork was flawless. Reality: every rock jam demanded roughly 2.5× rated torque, so the coupling pins between motor and shaft sheared about once a week, and the crew could predict the Friday stoppage by heart. The original calculation ignored breakaway and shock torque entirely. Two moves fixed it: a coupling rated one shock-torque class higher, plus a soft start to tame the start-up surge. A full year after the rework, zero sheared pins — and the weekly meeting finally moved on to other topics.",
    workedCaseAr: {
      title: "اختيار ربط مرن لناقل سير 45 kW",
      setup: "ناقل سير في خط مواد خشنة يقوده محرك 45 kW عند سرعة 1475 rpm عبر ربط مرن، والحمل متقطع مع احتمال عرقلة أثناء التغذية. المطلوب: حساب العزم الاسمي على عمود المحرك، ثم رفعه لعزم تصميم بعامل خدمة، واختيار فئة الربط المناسبة لعزم الصدمة.",
      steps: [
        { text: "ابدأ دائماً من العزم الاسمي على عمود المحرك بالقاعدة الثابتة $T = 9550\\,P/n$ حيث القدرة بالكيلوواط والسرعة بالدورة/الدقيقة:", latex: "T = 9550\\,\\frac{P}{n} = 9550 \\times \\frac{45}{1475} \\approx 291\\ \\text{N}{\\cdot}\\text{m}" },
        { text: "الناقل يعمل قرب الحمل الكامل باستمرارية، فأضف عامل خدمة 1.15 لعزم التصميم قبل أي اختيار:", latex: "T_{design} = 1.15 \\times 291 \\approx 335\\ \\text{N}{\\cdot}\\text{m}" },
        { text: "الحمل صدمي والعرقلة واردة، فرابط المرن يجب أن يتحمل 1.5 ضعف العزم الاسمي على الأقل، فننتقل إلى فئة أعلى:", latex: "T_{coupling} \\ge 1.5 \\times 291 \\approx 437\\ \\text{N}{\\cdot}\\text{m}" },
      ],
      conclusion: "الـ 291 N·m الورقية لم تكن يوماً الرقم الحقيقي؛ عزوم الإقلاع والعرقلة هي التي تختار الربط — فئة 560 N·m المطاطية هنا — والربط بدوره يحدد إيقاع اجتماع الصيانة الأسبوعي.",
    },
    workedCaseEn: {
      title: "Sizing an elastic coupling for a 45 kW conveyor drive",
      setup: "A belt conveyor on a coarse-material line is driven by a 45 kW motor at 1475 rpm through an elastic coupling; the duty is intermittent with a real chance of feed jams. Required: the rated torque on the motor shaft, a design torque with a service factor, then a coupling class that survives shock torque.",
      steps: [
        { text: "Start from the rated torque on the motor shaft with the fixed rule $T = 9550\\,P/n$, power in kW and speed in rpm:", latex: "T = 9550\\,\\frac{P}{n} = 9550 \\times \\frac{45}{1475} \\approx 291\\ \\text{N}{\\cdot}\\text{m}" },
        { text: "The conveyor runs continuously near full load, so apply a 1.15 service factor to the design torque before selecting anything:", latex: "T_{design} = 1.15 \\times 291 \\approx 335\\ \\text{N}{\\cdot}\\text{m}" },
        { text: "The duty is shock-loaded and jams are possible, so the elastic coupling must take at least 1.5× rated torque — one class up:", latex: "T_{coupling} \\ge 1.5 \\times 291 \\approx 437\\ \\text{N}{\\cdot}\\text{m}" },
      ],
      conclusion: "The 291 N·m on paper was never the real number; breakaway and jam torque choose the coupling — a 560 N·m elastomer class here — and the coupling in turn sets the rhythm of the weekly maintenance meeting.",
    },
    faqs: [
      { qAr: "كيف أحسب عزم المحرك من القدرة والسرعة؟", aAr: "القاعدة الثابتة: العزم بالـ N·m = 9550 × القدرة بالكيلوواط ÷ السرعة بالدورة/الدقيقة. محرّك 45 kW عند 1475 rpm يعطي نحو 291 N·m عند الحمل الكامل. وهذه القيمة اسمية فقط — عزم الإقلاع في الكتالوج عادة 2–3 أضعافها في المحركات القفصية.", qEn: "how to calculate torque from power and rpm", aEn: "The fixed rule: torque in N·m = 9550 × power in kW ÷ speed in rpm. A 45 kW motor at 1475 rpm delivers about 291 N·m at full load. Remember it is the rated value only — catalogue starting torque typically runs 2–3× higher on squirrel-cage motors." },
      { qAr: "ما الفرق بين عزم الإقلاع والعزم الاسمي؟", aAr: "العزم الاسمي هو القيمة المستمرة عند الحمل الكامل، أما عزم الإقلاع فهو ذروة ما ينتجه المحرك لحظة كسر السكون وينخفض تدريجياً مع اقترابه من السرعة الاسمية. الأحمال الطاردة تضيف عزم انفراج أعلى من الاثنين معاً، وهو الذي يجب أن يُصمم عليه الربط والعمود.", qEn: "starting torque vs rated torque motor", aEn: "Rated torque is the continuous full-load value; starting torque is the peak the motor produces the instant it breaks free from standstill, decaying as speed rises. Shock duties add a breakaway demand above both — and that is the value the coupling and shaft must survive." },
      { qAr: "لماذا تنكسر وصلات العمد المروحية بشكل متكرر؟", aAr: "السبب المعتاد اختيار الربط على العزم الاسمي فقط بينما الحمل صدمي — كل عرقلة تضرب الدبابيس بعزم أعلى بمرتين إلى ثلاث مرات. افحص أيضاً عدم الاستقامة واهتزاز المحامل، فكلاهما يضيف إجهاداً متكرراً. العلاج: فئة ربط أعلى مبنية على عزم الصدمة المقيس مع سوفت ستارت، لا كيس دبابيس احتياطي.", qEn: "why do coupling pins keep shearing", aEn: "Usually the coupling was chosen on rated torque alone while the duty is shock — every jam hits the pins at 2–3× nominal. Check misalignment and worn bearings too; both add repeated fatigue. The real fix is a higher shock-rated class plus a soft start, not a bigger bag of spares." },
    ],
  },
  {
    slug: "pump-power",
    fieldContextAr: "مضخة مكتوب في كتالوجها 55 kW وعلى الأميتر بتسحب 63 kW؟ دي مش غلطة قياس، ده واقع مكرر في أغلب المواقع: كفاءة البيانات صالحة عند نقطة التشغيل المعلنة فقط. لما ينحرف التشغيل عن BEP أو يهبط الجهد صيفاً، الاستهلاك بيزيد بصمت والهامش بين المحرك والحمل بيتاكل من غير ما حد يحس. عشان كده الحساب المحترم يبدأ من نقطة التشغيل الحقيقية على الأرض، مش من رقم الكتالوج.",
    fieldContextEn: "A pump whose catalogue says 55 kW quietly pulling 63 kW on the ammeter? Not a metering error — a repeated reality on most sites: datasheet efficiency is valid only at the declared duty point. When operation drifts off-BEP or voltage sags in summer, absorbed power creeps up and the margin between motor and load erodes without anyone noticing. Honest sizing starts from the real operating point on the floor, never from the catalogue figure.",
    plantWarStoryAr: "في مصنع نسيج، مضخة تغذية كانت مختارة على كفاءة BEP المصرح بها في البيانات — والورقة جميلة. منحنى النظام الحقيقي طلع أملس من المتوقع، فنقطة التشغيل انزاحت يمين منحنى المضخة نحو تدفق أعلى وكفاءة أقل — من 0.72 المصرح بها إلى نحو 0.64 مقاسة — ومع ذروة الصيف (ماء أدفأ وأقل كثافة) المحرك كان يفصل بالحمل الزائد كل يوم تقريباً بين الثانية والخامسة عصراً. الحل جاء على مرحلتين: تقليم الدوّار بنحو 8% من القطر لخفض القدرة المطلوبة، ثم تركيب VFD للتحكم في التدفق بدل خنق الصمام. بعد التعديل استقرت القراءة تحت الاسمية حتى في أشد أيام أغسطس. الدرس اللي اتدفع ثمنه: كفاءة الكتالوج لا تشتري لك حرية الانحراف عن نقطة التشغيل.",
    plantWarStoryEn: "In a textile mill, a feed pump was selected on the datasheet BEP efficiency — beautiful paperwork. The real system curve came out flatter than expected, sliding the duty right: more flow, less efficiency — from the declared 0.72 to a measured 0.64 — and through peak summer (hotter, less dense water) the motor tripped on overload almost daily in the afternoon. The fix came in two stages: trim about 8% off the impeller diameter to pull power down, then fit a VFD to control flow instead of throttling the valve. Afterwards the ammeter sat below nameplate even on the hottest days. Lesson paid for in trips: catalogue efficiency buys nothing once you leave the declared duty point.",
    workedCaseAr: {
      title: "اختيار محرك لمضخة 100 m³/h على ارتفاع 45 m",
      setup: "مضخة طرد مركزي في محطة مياه صناعية تدفع 100 m³/h ضد ارتفاع 45 m بماء نظيف في حرارة الغرفة، والكفاءة المصرح بها عند نقطة التشغيل المعلنة 0.72. المطلوب: قدرة عمود المضخة، ثم اختيار قدرة محرك قياسية بهامش خدمة مناسب.",
      steps: [
        { text: "ابدأ من القدرة الهيدروليكية النظرية — الطاقة الصافية لرفع الماء نفسه، وبتطلع بالكيلوواط مباشرة عند إدخال Q بالـ m³/h و H بالمتر:", latex: "P_{hyd} = \\frac{\\rho\\,g\\,Q\\,H}{3600} = \\frac{1000 \\times 9.81 \\times 100 \\times 45}{3600} \\approx 12.3\\ \\text{kW}" },
        { text: "الكفاءة هي الجسر من النظري إلى الحقيقي؛ اقسم القدرة الهيدروليكية على 0.72 لتحصل على قدرة العمود:", latex: "P_{shaft} = \\frac{12.3}{0.72} \\approx 17.0\\ \\text{kW}" },
        { text: "أضف هامش خدمة 15% للمحرك ثم اصعد إلى أقرب قدرة قياسية متاحة في السوق:", latex: "P_{motor} = 1.15 \\times 17.0 \\approx 19.6\\ \\text{kW} \\Rightarrow 22\\ \\text{kW}" },
      ],
      conclusion: "المحرك النهائي 22 kW، لكن الهامش يعيش ويموت مع نقطة التشغيل: التشغيل خارج BEP يأكله بصمت، وأدنى انحراف في المنحنى يظهر على الأميتر قبل أن يظهر في الورق.",
    },
    workedCaseEn: {
      title: "Selecting the motor for a 100 m³/h pump at 45 m head",
      setup: "A centrifugal pump in an industrial water station pushes 100 m³/h against 45 m of head with clean water at ambient temperature; the datasheet efficiency at the declared duty point is 0.72. Required: the pump shaft power, then a standard motor rating with a proper service margin.",
      steps: [
        { text: "Start from the theoretical hydraulic power — the net energy just to lift and press the water; with Q in m³/h and H in metres it lands directly in kW:", latex: "P_{hyd} = \\frac{\\rho\\,g\\,Q\\,H}{3600} = \\frac{1000 \\times 9.81 \\times 100 \\times 45}{3600} \\approx 12.3\\ \\text{kW}" },
        { text: "Efficiency is the bridge from theory to reality; divide the hydraulic power by 0.72 to get shaft power:", latex: "P_{shaft} = \\frac{12.3}{0.72} \\approx 17.0\\ \\text{kW}" },
        { text: "Add a 15% motor service margin and step up to the nearest standard rating on the market:", latex: "P_{motor} = 1.15 \\times 17.0 \\approx 19.6\\ \\text{kW} \\Rightarrow 22\\ \\text{kW}" },
      ],
      conclusion: "The final motor is 22 kW, but the margin lives or dies with the duty point: off-BEP operation eats it silently, and the smallest curve drift shows on the ammeter before it shows on paper.",
    },
    faqs: [
      { qAr: "كيف أحسب قدرة محرك المضخة؟", aAr: "احسب القدرة الهيدروليكية أولاً من ρ·g·Q·H (للماء تعادل تقريباً Q×H÷367 بالكيلوواط)، ثم اقسم على كفاءة المضخة لقدرة العمود، وبعدها اضرب في 1.15 واصعد لأقرب قدرة قياسية. مثالنا: 100 m³/h على 45 m بكفاءة 0.72 يعطي 17.0 kW عموداً و22 kW محركاً قياسياً.", qEn: "how to calculate pump motor power", aEn: "Compute hydraulic power from ρ·g·Q·H (for water roughly Q×H÷367 in kW), divide by pump efficiency for shaft power, multiply by 1.15 and step up to the next standard size. Our example: 100 m³/h at 45 m with η = 0.72 gives 17.0 kW shaft and a 22 kW motor." },
      { qAr: "لماذا يسخن محرك المضخة ويفصل عن الحمل؟", aAr: "الأسباب بالترتيب: تشغيل بعيد عن BEP نحو تدفق أكبر لأن قدرة المضخة الطاردة المركزية ترتفع مع التدفق، جهد شبكة منخفض في ذروة الصيف، خلوص متآكل في حلقات الاهتراج، وشحوم أو تبرير ضعيف للمحامل. ابدأ بقياس التيار والجهد تحت التشغيل الفعلي ثم قارن مع منحنى المضخة.", qEn: "why does pump motor overheat and trip", aEn: "The usual suspects, in order: running off-BEP toward higher flow (centrifugal power rises with flow), low summer grid voltage, worn wear-ring clearance, and poor bearing lubrication. Measure current and voltage at real duty first, then compare against the pump curve." },
      { qAr: "ما معنى نقطة الكفاءة القصوى BEP؟", aAr: "هي النقطة التي تبلغ فيها كفاءة المضخة أعلى قيمة، ويكون فيها الاهتزاز والأحمال الشعاعية على الدوّار في أدناهما. الكتالوج يصرح بالكفاءة عند هذه النقطة وحدها؛ أي تشغيل يميناً أو يساراً يخفض الكفاءة ويرفع الاهتزاز والتآكل الكفوي. ابقَ قدر الإمكان بين 70% و120% من تدفق BEP.", qEn: "what is pump BEP best efficiency point", aEn: "It is the duty point where pump efficiency peaks and vibration plus radial impeller loads are lowest. The catalogue quotes efficiency only there; operating left or right of it cuts efficiency and accelerates erosion. Rule of thumb: keep duty within roughly 70–120% of BEP flow." },
    ],
  },
  {
    slug: "belt-pulley-drive",
    fieldContextAr: "'السيور بتولّع وريحة الكاوتش وصلت للمكتب' — دي أول جملة بيقولها بلاتين الشيفت في بلاغ العطل، وقبل ما أشوف البكرات كان التشخيص مكتوب نصاً: الولع معناه انزلاق، والانزلاق إما شد ناقص أو هندسة خاطئة. بس الحكاية ليها وش تاني: الشد الزائد بالإحساس بيولّع محامل المحرك مش السيور. ثلاثة أرقام تحسم النقاش قبل شراء أي حزام: نسبة السرعة، وزاوية الالتفاف على البكرة الصغيرة، وسرعة الحزام نفسه.",
    fieldContextEn: "'The belts are smoking and the rubber smell reached the office' — the shift technician's opening line in every breakdown call, and the diagnosis is half-written before I see the pulleys: smoke means slip, and slip is either under-tension or bad geometry. The mirror side: over-tension done by feel burns the motor's bearings, not the belts. Three numbers settle it before anyone buys a belt: speed ratio, wrap on the small sheave, and belt speed.",
    plantWarStoryAr: "في مصنع أغذية، فني من مدرسة قديمة كان يشد سيور مروحة التهوية بوسادة حديد 'حتى تثبت اليد' — سيوره عمرها طويل جداً، لكن محامل نهاية القيادة للمحرك ماتت مرتين في سنة واحدة، المسافة بينهما نحو 8 أشهر فقط. تشريح المحامل أظهر تشققات تعب على الحلقة الخارجية وشحماً مضغوطاً جافاً من شد زائد يحمل المحامل فوق تصميمها بمراحل، بينما السيور نفسها سليمة تماماً. غيّرنا الطريقة إلى مقياس شد بالتردد/الانحراف حسب جدول الشركة المصنعة، مع إلزام إعادة الفحص بعد أول 24 ساعة تشغيل لأن السيور تستقر وتفلت قليلاً في أول يوم. منذ ذلك التعديل المحامل تمشي سنوات، والفني القديم نفسه صار من أشد المدافعين عن المقياس.",
    plantWarStoryEn: "In a food plant, an old-school technician tensioned fan belts with a steel crowbar 'until it feels right' — his belts lasted forever, yet the motor's drive-end bearing died twice in one year, about 8 months apart. The autopsies showed fatigue cracks on the outer race and grease squeezed dry: over-tension far beyond design while the belts were fine. We switched to a frequency/deflection gauge per vendor table, with a mandatory re-check after the first 24 hours, because belts relax on day one. Since then the bearings run for years — and the same technician is now the loudest defender of the gauge.",
    workedCaseAr: {
      title: "نقل حركة مروحة بنسبة 2:1 عبر سيور V",
      setup: "مروحة سحب هواء يقودها محرك 1450 rpm عبر سيور V: بكرة المحرك D1 = 200 mm وبكرة المروحة D2 = 400 mm والمسافة بين مركزي البكرتين C = 600 mm. المطلوب: سرعة المروحة وسرعة الحزام وزاوية الالتفاف على البكرة الصغيرة للتحقق من سلامة التشغيل.",
      steps: [
        { text: "نسبة السرعة تحددها أقطار البكرتين وحدها، والسرعة تتناسب عكسياً مع القطر:", latex: "i = \\frac{D_2}{D_1} = \\frac{400}{200} = 2 \\Rightarrow n_2 = \\frac{1450}{2} = 725\\ \\text{rpm}" },
        { text: "سرعة الحزام على محيط البكرة الصغيرة يجب أن تبقى تحت حد 25–30 m/s المعتمد لسيور V:", latex: "v = \\frac{\\pi D_1 n_1}{60} = \\frac{\\pi \\times 0.2 \\times 1450}{60} \\approx 15.2\\ \\text{m/s}" },
        { text: "زاوية الالتفاف على البكرة الصغيرة هي صمام الأمان ضد الانزلاق والحرارة، والحد الأدنى المقبول 120°:", latex: "\\theta = 180^\\circ - 2\\arcsin\\!\\left(\\frac{D_2 - D_1}{2C}\\right) \\approx 161^\\circ" },
      ],
      conclusion: "نسبة 2:1 ومروحة بسرعة 725 rpm وسرعة حزام 15.2 m/s وزاوية التفاف 161° — هندسة سليمة بالكامل؛ القاتل كان الشد بالإحساس لا الحسابات.",
    },
    workedCaseEn: {
      title: "A 2:1 fan drive on V-belts",
      setup: "An extraction fan is driven by a 1450 rpm motor on V-belts: motor sheave D1 = 200 mm, fan sheave D2 = 400 mm, centre distance C = 600 mm. Required: fan speed, belt speed and the wrap angle on the small sheave to confirm the drive is healthy before commissioning.",
      steps: [
        { text: "Speed ratio follows the sheave diameters alone, and speed is inversely proportional to diameter:", latex: "i = \\frac{D_2}{D_1} = \\frac{400}{200} = 2 \\Rightarrow n_2 = \\frac{1450}{2} = 725\\ \\text{rpm}" },
        { text: "Belt speed at the small sheave's rim must stay below the 25–30 m/s limit accepted for V-belts:", latex: "v = \\frac{\\pi D_1 n_1}{60} = \\frac{\\pi \\times 0.2 \\times 1450}{60} \\approx 15.2\\ \\text{m/s}" },
        { text: "Wrap angle on the small sheave is the safety valve against slip and heat; the accepted minimum is 120°:", latex: "\\theta = 180^\\circ - 2\\arcsin\\!\\left(\\frac{D_2 - D_1}{2C}\\right) \\approx 161^\\circ" },
      ],
      conclusion: "Ratio 2:1, a 725 rpm fan, 15.2 m/s belt speed and 161° of wrap — the geometry is fully healthy; what killed the bearings was tension by feel, not the numbers.",
    },
    faqs: [
      { qAr: "كيف أحسب نسبة السرعة بين البكرات؟", aAr: "النسبة تساوي قطر البكرة الكبيرة ÷ قطر الصغيرة، والسرعة تتناسب عكسياً معها: n2 = n1 × (D1/D2). بكرة 200 mm على محرك 1450 rpm تقود بكرة 400 mm فتعطي مروحة 725 rpm. الانزلاق الحقيقي يضيف 1–2% فقد سرعة فوق القيمة النظرية وهذا طبيعي ومقبول.", qEn: "how to calculate pulley speed ratio", aEn: "Ratio equals the large sheave diameter ÷ the small one, with speed inversely proportional: n2 = n1 × (D1/D2). A 200 mm motor sheave at 1450 rpm driving a 400 mm fan sheave yields 725 rpm. Real slip adds 1–2% speed loss above theory, which is normal and acceptable." },
      { qAr: "كيف أضبط شد الحزام الصحيح؟", aAr: "بالمقياس لا بالإحساس: مقياس التردد يقرأ تردد اهتزاز الحزام الحر ويقارنه بجدول الشركة المصنعة، أو مقياس الانحراف يطبق قوة قياسية في منتصف الحزام ويقيس النزول. بعد التركيب شغّل 24 ساعة وأعد الضبط لأن السيور تستقر وتفلت في أول يوم. الشد الزائد يقتل محامل المحرك أسرع من أي عيب آخر.", qEn: "correct v-belt tension deflection force", aEn: "Measure, never feel: a frequency gauge reads free-span vibration against the vendor table, or a deflection gauge applies a standard mid-span force and measures sag. Re-check after the first 24 hours — belts relax on day one. Over-tension kills motor bearings fastest of all." },
      { qAr: "ما أسباب انزلاق سيور النقل الحركي؟", aAr: "أولاً شد ناقص أو إطالة بعد أول تشغيل، ثانياً زاوية التفاف صغيرة على البكرة الصغيرة تحت 120°، ثالثاً غبار أو زيت على مجاري البكرات، وأخيراً بكرة أصغر من القطر التصميمي أو محرك أصغر من الحمل. عالج السبب قبل زيادة الشد — الحل السريع يتحول إلى محامل ميتة.", qEn: "causes of belt slippage in belt drives", aEn: "First, low tension or first-run stretch; second, a wrap angle under 120° on the small sheave; third, dust or oil in the sheave grooves; finally, a sheave smaller than design or an undersized motor. Fix the cause before adding tension — the quick fix ends as dead bearings." },
    ],
  },
  {
    slug: "gear-train",
    fieldContextAr: "في أغلب المصانع القديمة هتلاقي مخفض سرعة عمره 30 سنة ماشي بهدوء بجوار جديد عمره 3 سنين صرخ بالتآكل — الفرق مش في المعدن، الفرق في انضباط الزيت: مواعيد تغيير، سحب عينات، وسجل مكتوب على الحائط. حساب عجلات التروس نفسها واضح: النسب تتضاعف بالضرب، والعزم يتراكم معها، وكل مرحلة تدفع ضريبة كفاءة صغيرة 2–3%. اللي بيقرر العمر الحقيقي هو تلامس الأسنان والزيت اللي بينها، مش النسبة الورقية.",
    fieldContextEn: "In most old plants you will find a 30-year-old reducer running quiet next to a 3-year-old one screaming with wear — the difference is not metallurgy, it is oil discipline: change intervals, sampled oil, a written log. The gear arithmetic is plain: ratios multiply, torque accumulates, and every stage pays a small 2–3% efficiency tax. What decides the real service life is tooth contact and the oil film between the teeth, not the paper ratio.",
    plantWarStoryAr: "مخفض كوكبي (planetary) بنسبة 10:1 على سيور نقل في مصنع أسمنت استلم زيت بلزوجة ISO VG أخف من المطلوب لصيف الموقع — المواصفة وصلت من المقر في مناخ أبرد بكثير. أول عينة زيت عند 500 ساعة أظهرت حديداً بمعدل 480 ppm مع آثار scuffing على أسنان المرحلة الأولى، قبل أي صوت أو اهتزاز مقلق. تصرفنا فوراً: لزوجة مطابقة للحرارة المحيطة وجدول سحب عينات كل 500 ساعة، والمخفض كمّل عمره التصميمي كاملاً بدون فتح غطاء واحد. لو انتظرنا الأعراض لدفعنا ثمن ترس وعمود كوكبي كاملين. الدرس: النسبة والعزم نص التصميم، والنصف الآخر تلامس الأسنان وشحمها.",
    plantWarStoryEn: "A 10:1 planetary reducer in a cement plant got an ISO VG grade too thin for the summer heat — the spec came from head office in a cooler climate. The first oil sample at 500 hours showed iron at 480 ppm with scuffing on the first-stage teeth, before any alarming noise. We acted at once: viscosity matched to local ambient plus sampling every 500 hours, and the reducer completed its design life unopened. Had we waited for symptoms, we would have paid for a gear set and a planetary carrier. Lesson: ratio and torque are half the design — tooth contact and lubrication are the other half.",
    workedCaseAr: {
      title: "مخفض بمرحلتين: من 1450 rpm إلى نحو 181 rpm",
      setup: "مخفض سرعة بمرحلتين أسطوانيتين يقود ناقل مواد: الدخل 1450 rpm وقدرة 30 kW من المحرك، نسبة المرحلة الأولى 3.2 والثانية 2.5، وكفاءة كل مرحلة 0.97. المطلوب: النسبة الإجمالية وسرعة الخرج وعزم الخرج على العمود النهائي لاختيار الربط.",
      steps: [
        { text: "النسبة الإجمالية في السلسلة المتدرجة تتضاعف بالضرب، والسرعة تنقسم عليها:", latex: "i = 3.2 \\times 2.5 = 8 \\Rightarrow n_{out} = \\frac{1450}{8} \\approx 181\\ \\text{rpm}" },
        { text: "عزم الدخل من قدرة المحرك وسرعته بالقاعدة الثابتة:", latex: "T_{in} = 9550 \\times \\frac{30}{1450} \\approx 197.6\\ \\text{N}{\\cdot}\\text{m}" },
        { text: "عزم الخرج يتراكم مع النسبة ويخسر كفاءة المرحلتين معاً ($0.97^{2} = 0.9409$):", latex: "T_{out} = 197.6 \\times 8 \\times 0.9409 \\approx 1487\\ \\text{N}{\\cdot}\\text{m}" },
      ],
      conclusion: "كل مرحلة تجمع العزم وتدفع 2–3% من الكفاءة ثمناً؛ مجموع الخسائر الصغيرة هذا هو الذي يحدد الربط والخابور عند الخرج — وليس النسبة وحدها.",
    },
    workedCaseEn: {
      title: "Two-stage reducer: from 1450 rpm to roughly 181 rpm",
      setup: "A two-stage helical reducer drives a material conveyor: input 1450 rpm at 30 kW from the motor, first-stage ratio 3.2, second-stage ratio 2.5, with 0.97 efficiency per stage. Required: total ratio, output speed and output torque on the final shaft for coupling selection.",
      steps: [
        { text: "Total ratio in a compound train multiplies across stages, and speed divides by it:", latex: "i = 3.2 \\times 2.5 = 8 \\Rightarrow n_{out} = \\frac{1450}{8} \\approx 181\\ \\text{rpm}" },
        { text: "Input torque follows from motor power and speed with the fixed rule:", latex: "T_{in} = 9550 \\times \\frac{30}{1450} \\approx 197.6\\ \\text{N}{\\cdot}\\text{m}" },
        { text: "Output torque accumulates with the ratio and pays both stage efficiencies ($0.97^{2} = 0.9409$):", latex: "T_{out} = 197.6 \\times 8 \\times 0.9409 \\approx 1487\\ \\text{N}{\\cdot}\\text{m}" },
      ],
      conclusion: "Every stage gathers torque and pays a 2–3% efficiency toll; it is the sum of those small losses that sizes the downstream coupling and keyway — not the ratio alone.",
    },
    faqs: [
      { qAr: "كيف أحسب نسبة التروس وعزم الخرج؟", aAr: "اضرب نسب المراحل معاً لتحصل على النسبة الإجمالية، ثم اقسم سرعة الدخل عليها لسرعة الخرج. عزم الدخل = 9550 × القدرة ÷ السرعة، وعزم الخرج = عزم الدخل × النسبة × حاصل ضرب كفاءات المراحل. في مثالنا: 197.6 N·m دخلاً × 8 × 0.9409 ≈ 1487 N·m خرجاً.", qEn: "how to calculate gear train ratio and output torque", aEn: "Multiply the stage ratios for the total, then divide input speed by it. Input torque = 9550 × kW ÷ rpm; output torque = input torque × ratio × the product of stage efficiencies. In our case: 197.6 N·m in × 8 × 0.9409 ≈ 1487 N·m out." },
      { qAr: "ما هي كفاءة صندوق التروس لكل مرحلة؟", aAr: "المرحلة الأسطوانية بالأسنان المستقيمة أو المائلة تعطي 0.96–0.98 لكل مرحلة، والكوكبية 0.95–0.97، وخدمة الدودة الواحدة أقل بكثير (0.7–0.9 حسب زاوية الميلان). صندوق بثلاث مراحل أسطوانية يعطي إجمالي نحو 0.90–0.94. القيم الفعلية تتأثر بجودة التصنيع والتشحيم ودرجة الحرارة.", qEn: "gearbox efficiency per stage", aEn: "A spur or helical stage delivers 0.96–0.98, planetary stages 0.95–0.97, and single-start worm drives far less (0.7–0.9 depending on lead angle). A three-stage helical box lands near 0.90–0.94 overall. Real values depend on manufacturing quality, lubrication and temperature." },
      { qAr: "لماذا يتآكل سنون التروس مبكراً؟", aAr: "المرشحون الأولون: زيت بلزوجة خاطئة لحرارة الموقع أو ملوث بالماء والغبار، أحمال صدمية فوق التصميم، عدم استقامة بين العمودين، وخلوص أو مادة أسنان غير سليمة. تحليل الزيت في أول 500 ساعة يكشف معظم هذه الأسباب مبكراً — الحديد فوق نحو 200 ppm يستدعي فحص نمط التلامس على الأسنان فوراً.", qEn: "why do gear teeth wear prematurely", aEn: "The first suspects: wrong oil viscosity for the heat, water or dust contamination, shock loads beyond design, misaligned shafts, and faulty tooth material. An oil sample at 500 hours exposes most of these early — iron above ~200 ppm calls for a contact-pattern check." },
    ],
  },
  {
    slug: "bearing-l10-life",
    fieldContextAr: "الكتب بترسم المحامل كأنها بتموت تعباً بعد ملايين الدورات بالضبط، والموقع بيقول حكاية مختلفة: أغلب المحامل اللي فتحتها في عمري ماتت من الغبار، أو من شحم غلط، أو من تركيب بمطرقة عنيف — مش من تعب المعدن نفسه. حساب L10 بقى أهم من أي وقت، لكن بصفته أرضية انطلاق لا ضمان: الرقم بيفترض فيلم تشحيم نظيفاً وتركيباً سليماً وأختاماً صامدة، وأي تلوث يعيد كتابة الكلام من الصفر.",
    fieldContextEn: "Textbooks draw bearings dying of fatigue exactly after millions of revolutions; the plant tells a different story: most bearings I have opened in three decades died of dust, wrong grease or a hammer-driven fitting — not metal fatigue. The L10 calculation still matters, but as a starting floor, not a warranty: it assumes a clean lubricant film, correct fitting and intact seals, and contamination rewrites the whole conversation.",
    plantWarStoryAr: "محامل بكرة الرأس لناقل في مصنع أسمنت كان حسابها L10 نحو 9000 ساعة بالحمل المطبق — الورقة وعدت بعقود، والمحامل اتغيرت مرتين في 18 شهراً فقط. التشريح قال الحكاية كاملة: غبار أسمنت دخل من مانع لابرينث متآكل مع شحم بدرجة خاطئة، فانكسر الفيلم الحامي وبدأ التعب الحقيقي من الأسبوع الأول. غيّرنا المانع بالكامل، حددنا شحماً مقاوماً للغبار على جدول إعادة شحوم صارم، وأضفنا فحص عينات دوري للشحم. العمر المحسوب يعيش في بيئة نظيفة فقط — والتلوث يعيد كتابة كل الأرقام قبل أن يصل التعب النظري.",
    plantWarStoryEn: "Head-pulley bearings on a cement-plant conveyor calculated at L10 of roughly 9,000 h under the applied load — the paper promised decades, yet both bearings were replaced twice inside 18 months. The autopsy told the whole story: cement dust entering through a worn labyrinth seal combined with the wrong grease grade, so the protective film broke down and real fatigue began in week one. We renewed the labyrinth, fixed a dust-tolerant grease on a strict re-greasing schedule, and added periodic grease sampling. Rated life only lives in a clean environment — contamination rewrites every number.",
    workedCaseAr: {
      title: "رفع عمر محامل بكرة رأس ناقل إلى 40000 ساعة",
      setup: "بكرة رأس ناقل تعمل بمحامل كروية ذات مجرى عميق: الحمل المطبق على المحمل 8 kN وسرعة التشغيل 850 rpm، والحمل الديناميكي المصرح للمحمل الحالي 62 kN. هدف المنشأة عمر تصميمي 40000 ساعة للمحامل قبل أي تغيير.",
      steps: [
        { text: "ابدأ بالعمر الاسمي بالمليون دورة؛ للمحامل الكروية الأس ثلاثة:", latex: "L_{10} = \\left(\\frac{C}{P}\\right)^{3} = \\left(\\frac{62}{8}\\right)^{3} \\approx 465\\ \\text{million rev}" },
        { text: "حوّل المليونات دورة إلى ساعات تشغيل عند سرعة 850 rpm:", latex: "L_{10h} = \\frac{10^{6}}{60\\,n}\\left(\\frac{C}{P}\\right)^{3} = \\frac{465 \\times 10^{6}}{60 \\times 850} \\approx 9127\\ \\text{h}" },
        { text: "هدف الـ 40000 ساعة يعني رفع النسبة C/P عبر معكوس معادلة العمر، فننتقل إلى فئة تحمل أعلى:", latex: "\\frac{C}{P} \\approx 12.7 \\Rightarrow C \\approx 8 \\times 12.7 \\approx 102\\ \\text{kN}" },
      ],
      conclusion: "الانتقال من 9000 ساعة إلى نحو 40000 ساعة تحقق برفع الحمل الديناميكي المطلوب إلى نحو 102 kN، لأن العمر يتدرج مع مكعب النسبة — لكن القاتل الفعلي في الموقع كان الغبار داخل الشحم؛ عالج الاثنين معاً وإلا ستعود الحكاية نفسها.",
    },
    workedCaseEn: {
      title: "Pushing a conveyor head-pulley bearing to 40,000 h",
      setup: "A conveyor head pulley runs on deep-groove ball bearings: 8 kN applied on the bearing at 850 rpm, and the current bearing's dynamic load rating is 62 kN. The plant target is a 40,000-hour design life before any bearing change.",
      steps: [
        { text: "Start from rating life in millions of revolutions; for ball bearings the exponent is three:", latex: "L_{10} = \\left(\\frac{C}{P}\\right)^{3} = \\left(\\frac{62}{8}\\right)^{3} \\approx 465\\ \\text{million rev}" },
        { text: "Convert millions of revolutions into running hours at 850 rpm:", latex: "L_{10h} = \\frac{10^{6}}{60\\,n}\\left(\\frac{C}{P}\\right)^{3} = \\frac{465 \\times 10^{6}}{60 \\times 850} \\approx 9127\\ \\text{h}" },
        { text: "The 40,000-hour target raises the required C/P through the inverse of the life equation, so we step up the rating class:", latex: "\\frac{C}{P} \\approx 12.7 \\Rightarrow C \\approx 8 \\times 12.7 \\approx 102\\ \\text{kN}" },
      ],
      conclusion: "Moving from 9,000 h to roughly 40,000 h required stepping the dynamic rating from 62 kN up to about 102 kN, because life scales with the cube of the ratio — but the real killer on site was dust in the grease, and both must be fixed together or the story repeats.",
    },
    faqs: [
      { qAr: "كيف أحسب عمر المحمل L10؟", aAr: "للمحامل الكروية: العمر الاسمي بالمليون دورة = (C/P) مرفوعاً للأس ثلاثة، والساعات = $\\frac{10^{6}\\,(C/P)^{3}}{60\\,n}$. نسبة C/P = 7.75 عند 850 rpm تعطي نحو 465 مليون دورة أي 9127 ساعة. للمحامل الأسطوانية الأس 10/3 بدل الثلاثة، فالعمر أطول للحمل نفسه.", qEn: "how to calculate bearing L10 life hours", aEn: "For ball bearings: rating life in million revolutions is (C/P) cubed, and hours = $\\frac{10^{6}\\,(C/P)^{3}}{60\\,n}$. C/P = 7.75 at 850 rpm gives about 465 million revolutions, i.e. 9127 hours. For roller bearings the exponent is 10/3, so life is longer for the same load." },
      { qAr: "لماذا تفشل المحامل قبل عمرها الافتراضي؟", aAr: "النسب الحقيقية في الموقع: تلوث وشحوم غير مناسبة أول الأسباب، ثم تركيب خاطئ أو مطرقة مباشرة، ثم حمل زائد أو اهتزاز خارجي، وأخيراً التعب نفسه. حساب L10 يفترض فيلماً نظيفاً وتركيباً سليماً وأختاماً صامدة؛ أي شرط ينكسر وينهار العمر الحسابي. افحص الشحم والختم أولاً قبل استبدال المحمل.", qEn: "why do bearings fail before rated life", aEn: "Field reality: contamination and wrong grease top the list, then poor fitting, then overload and vibration — fatigue comes last. L10 assumes a clean film, correct fitting and intact seals; break one condition and calculated life collapses. Audit grease and seals first." },
      { qAr: "ما معنى الحمل الديناميكي C للمحامل؟", aAr: "C هو حمل ثابت مرجعي يعرّفه المصنع بحيث يبلغ المحمل عمر L10 بمليون دورة تحت هذا الحمل. القيمة مادة في الكتالوج لاختيار المحمل مقابل الحمل المطبق P، وليست الحمل الأقصى الآمن للتشغيل. النسبة C/P هي مفتاح العمر: أي زيادة صغيرة في P تختصر العمر بمكعبها في المحامل الكروية.", qEn: "bearing dynamic load rating C meaning", aEn: "C is the reference constant load at which the bearing achieves its L10 life of one million revolutions. Use it to select the bearing against the applied load P — it is not the maximum safe operating load. The ratio C/P is the key: a modest rise in P shortens life by the cube." },
    ],
  },
];
