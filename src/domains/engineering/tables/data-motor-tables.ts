/**
 * Motor reference tables (ENG-PIPELINES-AND-ACADEMY): insulation classes,
 * NEMA starter sizes, standard power ratings, standard voltages, IEC
 * utilization categories and appliance classes — numeric rows preserved from
 * the staged corpus; i18n-key descriptions completed with the governing
 * standard definitions (IEC 60085 / NEMA ICS / IEC 60947 / IEC 61140).
 */

import type { StandardTable } from "./types";

export const insulationClassesTable: StandardTable = {
  id: "insulation-classes",
  titleAr: "كلاسات العزل الحرارية",
  titleEn: "Thermal Insulation Classes",
  descriptionAr: "أقصى حرارة تشغيل مستمرة لكل كلاس عزل والمواد النموذجية.",
  standardRef: "IEC 60085",
  category: "motors",
  columns: ["الكلاس", "أقصى حرارة", "المواد النموذجية"],
  rows: [
    { cells: ["Y", "90 °م", "قطن وورق وسيلولوز غير معالج"] },
    { cells: ["A", "105 °م", "قطن مشبع بريزين، ورق مشبع"] },
    { cells: ["E", "120 °م", "راتنجات فينيلية وبعض اللاكيهات"] },
    { cells: ["B", "130 °م", "ميكا وألياف زجاج براتنجات B"] },
    { cells: ["F", "155 °م", "ميكا وألياف زجاج براتنجات F — الأشيع للمحركات"] },
    { cells: ["H", "180 °م", "سيليكون وأسميدات — بيئات حارة"] },
    { cells: ["C", "> 180 °م", "خزف وزجاج وسيليكا"] },
  ],
};

export const nemaMotorStarterSizesTable: StandardTable = {
  id: "nema-motor-starter-sizes",
  titleAr: "مقاسات مشغلات NEMA",
  titleEn: "NEMA Motor Starter Sizes",
  descriptionAr: "التيار الأقصى والقدرات المقابلة لكل مقاس مشغل NEMA عند الجهود المختلفة.",
  standardRef: "NEMA ICS 2",
  category: "motors",
  columns: ["المقاس", "أقصى تيار", "200/230V", "460/575V", "2300V"],
  rows: [
    { cells: ["00", "9A", "1.5 HP", "2 HP", "—"] },
    { cells: ["0", "18A", "3 HP", "5 HP", "—"] },
    { cells: ["1", "27A", "7.5 HP", "10 HP", "—"] },
    { cells: ["2", "45A", "15 HP", "25 HP", "—"] },
    { cells: ["3", "90A", "30 HP", "50 HP", "—"] },
    { cells: ["4", "135A", "50 HP", "100 HP", "—"] },
    { cells: ["5", "270A", "100 HP", "200 HP", "—"] },
    { cells: ["6", "540A", "200 HP", "400 HP", "700 HP"] },
    { cells: ["7", "810A", "300 HP", "600 HP", "1250 HP"] },
  ],
};

export const standardMotorPowerRatingsTable: StandardTable = {
  id: "standard-motor-power-ratings",
  titleAr: "قدرات المحركات القياسية (IEC ↔ NEMA)",
  titleEn: "Standard Motor Power Ratings",
  descriptionAr: "المطابقة القياسية بين قدرة IEC بالكيلوواط و NEMA بالحصان.",
  standardRef: "IEC 60072 / NEMA MG-1",
  category: "motors",
  columns: ["IEC (kW)", "NEMA (HP)"],
  rows: [
    { cells: ["0.37", "1/2"] },
    { cells: ["0.55", "3/4"] },
    { cells: ["0.75", "1"] },
    { cells: ["1.1", "1.5"] },
    { cells: ["1.5", "2"] },
    { cells: ["2.2", "3"] },
    { cells: ["4", "5"] },
    { cells: ["5.5", "7.5"] },
    { cells: ["7.5", "10"] },
    { cells: ["11", "15"] },
    { cells: ["15", "20"] },
    { cells: ["18.5", "25"] },
    { cells: ["22", "30"] },
    { cells: ["30", "40"] },
    { cells: ["37", "50"] },
    { cells: ["45", "60"] },
    { cells: ["55", "75"] },
    { cells: ["75", "100"] },
    { cells: ["90", "125"] },
    { cells: ["110", "150"] },
    { cells: ["132", "200"] },
    { cells: ["160", "250"] },
    { cells: ["200", "300"] },
    { cells: ["250", "400"] },
  ],
};

export const standardMotorVoltagesTable: StandardTable = {
  id: "standard-motor-voltages",
  titleAr: "جهود المحركات القياسية",
  titleEn: "Standard Motor Voltages",
  descriptionAr: "الجهود والترددات القياسية لأنظمة IEC و NEMA والجهد المتوسط.",
  standardRef: "IEC 60038 / NEMA MG-1",
  category: "motors",
  columns: ["النظام", "الجهد", "التردد"],
  rows: [
    { cells: ["IEC ثلاثي — جهد منخفض"], isSectionHeader: true },
    { cells: ["IEC 3-Phase", "230/400V", "50 Hz"] },
    { cells: ["IEC 3-Phase", "400/690V", "50 Hz"] },
    { cells: ["IEC 3-Phase", "500V", "50 Hz"] },
    { cells: ["NEMA ثلاثي — جهد منخفض"], isSectionHeader: true },
    { cells: ["NEMA 3-Phase", "208V", "60 Hz"] },
    { cells: ["NEMA 3-Phase", "230/460V", "60 Hz"] },
    { cells: ["NEMA 3-Phase", "575V", "60 Hz"] },
    { cells: ["جهد متوسط"], isSectionHeader: true },
    { cells: ["IEC/NEMA MV", "2300/4160V", "50/60 Hz"] },
    { cells: ["IEC/NEMA MV", "3300V", "50 Hz"] },
    { cells: ["IEC/NEMA MV", "6600V", "50 Hz"] },
  ],
};

export const iecUtilizationCategoriesTable: StandardTable = {
  id: "iec-utilization-categories",
  titleAr: "فئات الاستخدام IEC للكونتاكتورات",
  titleEn: "IEC Utilization Categories",
  descriptionAr: "فئات الاستخدام AC/DC وحسب طبيعة الحمل وشدته عند الإغلاق والفتح.",
  standardRef: "IEC 60947-4-1",
  category: "motors",
  columns: ["الفئة", "نوع الحمل", "التطبيق النموذجي"],
  rows: [
    { cells: ["تيار متردد AC"], isSectionHeader: true },
    { cells: ["AC-1", "أحمال مقاومة أو أملس", "تسخين وتوزيع — عامل قدرة ≈ 0.8"] },
    { cells: ["AC-2", "محركات قفص حلقي — بدء وفصل", "رافعات ومطاحن"] },
    { cells: ["AC-3", "محركات قفص — بدء ثم فصل عند السرعة", "الأشيع للمضخات والمراوح والضواغط"] },
    { cells: ["AC-4", "محركات قفص — بدء/عكس/فرملة متكررة", "رافعات شوكية ورفع سريع"] },
    { cells: ["AC-5a", "إضاءة تفريغ غازي", "تدوير وتشغيل لمبات التفريغ"] },
    { cells: ["AC-6a", "مكثفات تصحيح معامل القدرة", "بنوك المكثفات"] },
    { cells: ["AC-7a", "أحمال منزلية مختلطة", "أجهزة منزلية خفيفة"] },
    { cells: ["AC-8a/b", "ضواغط هواء مبرد/تكييف", "كوماتيسورات مغلقة"] },
    { cells: ["تيار مستمر DC"], isSectionHeader: true },
    { cells: ["DC-1", "أحمال مقاومة", "تسخين DC"] },
    { cells: ["DC-3", "محركات DC — بدء/عكس/فرملة", "أحمال ديناميكية سريعة"] },
    { cells: ["DC-5", "محركات DC — فصل عند السرعة", "أحمال ثقيلة"] },
  ],
};

export const iecApplianceClassesTable: StandardTable = {
  id: "iec-appliance-classes",
  titleAr: "كلاسات الأجهزة الكهربائية IEC",
  titleEn: "IEC Appliance Classes",
  descriptionAr: "كلاسات العزل الوقائي للأجهزة ومتطلبات التأريض لكل كلاس.",
  standardRef: "IEC 61140",
  category: "motors",
  columns: ["الكلاس", "الرمز", "الوصف", "متطلبات الحماية"],
  rows: [
    { cells: ["Class 0", "لا رمز", "عزل أساسي فقط بلا تأريض", "محظورة في التركيبات الحديثة"] },
    { cells: ["Class I", "⏚", "عزل أساسي + توصيل تأريضي للأجزاء الموصلة", "تأريض إلزامي + قاطع تفاضلي"] },
    { cells: ["Class II", "⧉", "عزل مضاعف أو معزز — Double insulated", "لا تحتاج تأريضاً"] },
    { cells: ["Class III", "⎓", "جهد آمن منخفض SELV ≤ 50V", "مصدر عزل أمان وفق IEC 61558"] },
  ],
};
