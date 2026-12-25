/**
 * Electrical protection & cable reference tables (ENG-PIPELINES-AND-ACADEMY).
 * Harvested from the staged corpus' tables.ts (real numeric rows preserved
 * verbatim; i18n-key rows completed with their governing-standard definitions)
 * plus the cable ampacity / voltage-drop data from the pipelines corpus.
 */

import type { StandardTable } from "./types";

export const protectionClassesTable: StandardTable = {
  id: "protection-classes",
  titleAr: "كلاسات الحماية IP و IK و NEMA",
  titleEn: "IP, IK and NEMA Protection Classes",
  descriptionAr: "دليل مرجعي لدرجات الحماية من دخول الأجسام والمياه (IP) والصدمات (IK) ومقابلات NEMA التقريبية.",
  standardRef: "IEC 60529 / IEC 62262 / NEMA 250",
  category: "protection",
  columns: ["الكود", "الوصف", "التفاصيل"],
  rows: [
    { cells: ["حماية IP — ضد الأجسام الصلبة"], isSectionHeader: true },
    { cells: ["IP0X", "بلا حماية", "لا حماية ضد التلامس أو دخول الأجسام"] },
    { cells: ["IP2X", "أجسام > 12.5 مم", "حماية ضد الأصابع"] },
    { cells: ["IP4X", "أجسام > 1 مم", "معظم الأسلاك والبراغي"] },
    { cells: ["IP5X", "محمي من الغبار", "دخول محدود لا يتعارض مع التشغيل"] },
    { cells: ["IP6X", "مغلق ضد الغبار", "لا دخول للغبار نهائياً"] },
    { cells: ["حماية IP — ضد المياه"], isSectionHeader: true },
    { cells: ["IPX3", "رش مائي", "رش بزاوية حتى 60° من العمودي"] },
    { cells: ["IPX4", "تطاير مائي", "رش من كل الاتجاهات"] },
    { cells: ["IPX5", "نفاثات مائية", "نفاثة 6.3 مم من أي اتجاه"] },
    { cells: ["IPX6", "نفاثات قوية", "نفاثة 12.5 مم بضغط عالٍ"] },
    { cells: ["IPX7", "غمر حتى 1م", "لدقائق 30 دون دخول ضار"] },
    { cells: ["IPX9", "نفاثات ضغط وحرارة عالية", "غسل قريب بضغط وحرارة عاليين"] },
    { cells: ["حماية IK — الصدمات الميكانيكية"], isSectionHeader: true },
    { cells: ["IK06", "طاقة صدم 1 جول", "0.5 كجم ساقط من 0.2 م"] },
    { cells: ["IK08", "طاقة صدم 5 جول", "1.7 كجم ساقط من 0.3 م"] },
    { cells: ["IK10", "طاقة صدم 20 جول", "أقصى حماية ميكانيكية قياسية"] },
    { cells: ["مقابلات NEMA ≈ IP"], isSectionHeader: true },
    { cells: ["NEMA 4 / 4X", "≈ IP66", "مقاومة رش وغسل"] },
    { cells: ["NEMA 12", "≈ IP52", "صناعي داخلي ضد الغبار والتنقيط"] },
    { cells: ["NEMA 6P", "≈ IP68", "غمر مستمر"] },
  ],
};

export const standardFuseClassesTable: StandardTable = {
  id: "standard-fuse-classes",
  titleAr: "كلاسات الصمامات القياسية",
  titleEn: "Standard Fuse Classes",
  descriptionAr: "فئات الصمامات الأمريكية والدولية مع جهودها ومداها الحالي وقدرتها قطع.",
  standardRef: "IEC 60269 / UL 248",
  category: "protection",
  columns: ["الفئة", "الجهد", "المدى الحالي", "قدرة القطع I_R", "الخصائص"],
  rows: [
    { cells: ["gG/gL", "500–690V", "0.5A – 1250A", "80–120kA", "حماية عامة للأكياس والأسلاك — منحنى بطيء-سريع"] },
    { cells: ["aM", "500–690V", "0.5A – 1250A", "100–120kA", "حماية المحركات — تأخير لحماية بدء التشغيل"] },
    { cells: ["Class J", "600V", "0 – 600A", "200kA", "حماية محدودة المساحة مع تقييد الطاقة المارة"] },
    { cells: ["Class L", "600V", "601A – 6000A", "200kA", "تيارات عالية للمحولات والتوزيع"] },
    { cells: ["Class CC", "600V", "0 – 30A", "200kA", "حماية أدوات التحكم — قطع سريع"] },
    { cells: ["Class T", "300–600V", "0 – 1200A", "200kA", "أسرع قطع — حماية أحمال غير خطية"] },
    { cells: ["Class RK1", "250–600V", "0 – 600A", "200kA", "تقييد طاقة عالٍ — توافقية مع قواطع قديمة"] },
    { cells: ["Class RK5", "250–600V", "0 – 600A", "200kA", "اقتصادية — تقييد طاقة أقل من RK1"] },
  ],
};

export const circuitBreakerCurvesTable: StandardTable = {
  id: "breaker-trip-curves",
  titleAr: "منحنيات فصل القواطع (B/C/D/K/Z)",
  titleEn: "Circuit Breaker Trip Curves",
  descriptionAr: "مضاعفات الفصل المغناطيسي الفوري لكل نوع قاطع وتطبيقاته النموذجية.",
  standardRef: "IEC 60898-1",
  category: "protection",
  columns: ["النوع", "الفصل الفوري", "التطبيق النموذجي"],
  rows: [
    { cells: ["B", "3–5 × In", "أحمال مقاومة وإنارة — دوائر سكنية"] },
    { cells: ["C", "5–10 × In", "أحمال مختلطة ومحركات صغيرة"] },
    { cells: ["D", "10–20 × In", "محركات وأحمال بتيار بدء عالٍ"] },
    { cells: ["K", "10–14 × In", "محركات وملفات — حماية أحمال حثية"] },
    { cells: ["Z", "2.4–3.6 × In", "دوائر إلكترونية حساسة — قطع سريع جداً"] },
  ],
};

export const hazardousAreaClassificationsTable: StandardTable = {
  id: "hazardous-areas",
  titleAr: "تصنيفات المناطق الخطرة",
  titleEn: "Hazardous Area Classifications",
  descriptionAr: "منهجيتا NEC (الفئات/الأقسام) وIEC (المناطق) لتصنيف البيئات القابلة للانفجار.",
  standardRef: "NEC 500 / IEC 60079",
  category: "protection",
  columns: ["المنهجية", "التصنيف", "الوصف"],
  rows: [
    { cells: ["NEC", "Class I", "غازات وأبخرة قابلة للاشتعال"] },
    { cells: ["NEC", "Class II", "غبار قابل للاشتعال"] },
    { cells: ["NEC", "Class III", "ألياف وشراشب قابلة للاشتعال"] },
    { cells: ["NEC", "Division 1", "الخطورة موجودة في التشغيل الطبيعي"] },
    { cells: ["NEC", "Division 2", "الخطورة فقط في العطل أو الصيانة"] },
    { cells: ["IEC", "Zone 0", "جو غازي انفجاري مستمر أو لفترات طويلة"] },
    { cells: ["IEC", "Zone 1", "احتمال وقوعي في التشغيل العادي"] },
    { cells: ["IEC", "Zone 2", "غير محتمل في التشغيل العادي وقصير المدى"] },
    { cells: ["IEC", "Zone 20/21/22", "غبار: مستمر / احتمالي / غير محتمل"] },
  ],
};

export const cableAmpacityTable: StandardTable = {
  id: "cable-ampacity-b2",
  titleAr: "أمبيرية كابلات النحاس (طريقة B2)",
  titleEn: "Copper Cable Ampacity (Method B2)",
  descriptionAr: "التيار المسموح للمقاطع القياسية — PVC عند 30°م، مواسير في الحائط؛ للـ XLPE اضرب في ≈1.25.",
  standardRef: "IEC 60364-5-52 Table B.52.3",
  category: "cables",
  columns: ["المقطع (مم²)", "الأمبيرية الأساسية (A) — PVC/B2", "الأمبيرية التقديرية XLPE (A)"],
  rows: [
    { cells: ["1.5", "17.5", "21.9"] },
    { cells: ["2.5", "24", "30"] },
    { cells: ["4", "32", "40"] },
    { cells: ["6", "41", "51.3"] },
    { cells: ["10", "57", "71.3"] },
    { cells: ["16", "76", "95"] },
    { cells: ["25", "101", "126.3"] },
    { cells: ["35", "125", "156.3"] },
    { cells: ["50", "151", "188.8"] },
    { cells: ["70", "192", "240"] },
    { cells: ["95", "232", "290"] },
    { cells: ["120", "269", "336.3"] },
    { cells: ["150", "309", "386.3"] },
    { cells: ["185", "353", "441.3"] },
    { cells: ["240", "415", "518.8"] },
    { cells: ["300", "477", "596.3"] },
    { cells: ["400", "560", "700"] },
  ],
};

export const voltageDropLimitsTable: StandardTable = {
  id: "voltage-drop-limits",
  titleAr: "حدود هبوط الجهد ومعاملات k",
  titleEn: "Voltage Drop Limits and k Factors",
  descriptionAr: "الحدود المسموحة لهبوط الجهد وفق IEC ومعاملات k للفحص الأديباتيكي حسب العزل.",
  standardRef: "IEC 60364-5-52 § 525 / IEC 60364-4-43",
  category: "cables",
  columns: ["الحالة", "الحد/القيمة", "المرجع"],
  rows: [
    { cells: ["إضاءة — دائرة فرعية", "≤ 3%", "IEC 60364-5-52 § 525 (توصية A)"] },
    { cells: ["قوة — من المنشأ لأبعد نقطة", "≤ 5%", "IEC 60364-5-52 § 525 (توصية C)"] },
    { cells: ["هبوط كلي مع المنبع (ممارسة الكود المصري)", "≤ 2.5% محلي", "الكود المصري — ممارسة التوزيع"] },
    { cells: ["معامل k للنحاس/PVC (70→160°م)", "115 A·s^0.5/mm²", "IEC 60364-4-43 § 434.3.2"] },
    { cells: ["معامل k للنحاس/XLPE (90→250°م)", "143 A·s^0.5/mm²", "IEC 60364-4-43 § 434.3.2"] },
    { cells: ["معامل تصحيح حرارة الوسط عند 40°م (PVC)", "0.87", "Table B.52.14"] },
    { cells: ["معامل تجميع دائرتين", "0.80", "Table B.52.17"] },
    { cells: ["مقاومة النحاس عند 70°م", "ρ = 0.0225 Ω·مم²/م", "IEC 60228"] },
    { cells: ["مفاعلة نموذجية لكابلات LV", "X ≈ 0.08 Ω/km", "قيم كتالوجات المصنعين"] },
  ],
};

export const cableTrayFillTable: StandardTable = {
  id: "cable-tray-fill",
  titleAr: "امتلاء صواني الكابلات",
  titleEn: "Cable Tray Fill",
  descriptionAr: "قواعد امتلاء الصواني وفق NEC 392 للأنواع المختلفة من الكابلات.",
  standardRef: "NEC Article 392",
  category: "cables",
  columns: ["نوع الكابل", "القاعدة", "نسبة الامتلاء"],
  rows: [
    { cells: ["Multiconductor 4/0 AWG فأكثر", "امتلاء عمودي ≤ مجموع أقطار الكابلات", "≤ عرض الصينية"] },
    { cells: ["Multiconductor أصغر من 4/0", "مجموع المساحات المقطعية", "≤ 40–50% حسب العرض"] },
    { cells: ["كابل مفرد > 4/0", "أفقي في صينية سلمية/مهواة", "قاعدة العرض الفردي"] },
    { cells: ["أسلاك تحكم", "مجموع المساحات", "≤ 50% مع تباعد 1.5× القطر"] },
    { cells: ["كابلات متصلة", "قاعدة مماثلة للـ multiconductor", "حسب العرض والتباعد"] },
  ],
};

export const cableGlandSizesTable: StandardTable = {
  id: "cable-gland-sizes",
  titleAr: "مقاسات الوصلات (Cable Glands)",
  titleEn: "Cable Gland Sizes",
  descriptionAr: "مطابقة المقاسات المترية مع PG ومدى الكابل وقطر الثقب المطلوب.",
  standardRef: "EN 62444 / ممارسة الصناعة",
  category: "cables",
  columns: ["المتري", "PG المكافئ", "مدى قطر الكابل (مم)", "قطر الثقب (مم)"],
  rows: [
    { cells: ["M12×1.5", "PG7", "3 – 6.5", "12.5"] },
    { cells: ["M16×1.5", "PG9", "4 – 8", "16.5"] },
    { cells: ["M20×1.5", "PG11, PG13.5", "6 – 12", "20.5"] },
    { cells: ["M25×1.5", "PG16, PG21", "10 – 17", "25.5"] },
    { cells: ["M32×1.5", "PG29", "15 – 22", "32.5"] },
    { cells: ["M40×1.5", "PG36", "19 – 28", "40.5"] },
    { cells: ["M50×1.5", "PG42", "25 – 35", "50.5"] },
    { cells: ["M63×1.5", "PG48", "32 – 45", "63.5"] },
  ],
};
