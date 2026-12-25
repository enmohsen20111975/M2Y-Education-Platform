/**
 * Five ready-to-run industrial PLC presets (Wave SIM-PLC-ARMY) — ported from
 * the reference simulator's fallback latch logic and classic automation
 * patterns. Each preset declares its I/O legend so the lab panels label the
 * toggles/LEDs in Arabic. Pure data — no logic beyond the ladder itself.
 */
import type { PlcPreset } from "./types";

/** 1) Start/Stop seal-in latch — the canonical motor starter rung. */
const startStopLatch: PlcPreset = {
  id: "start-stop-latch",
  nameAr: "قفل بدء/إيقاف المحرك (Seal-In)",
  descriptionAr:
    "الأنموذج الكلاسيكي لمشغل محرك: ضغطة زر البدء تشعل الملف، وتماس Q0.0 الموازي لزر البدء يحفظ الإشعال بعد رفع اليد، وزر الإيقاف (مغلق طبيعيًا) يكسر القفل.",
  program: {
    id: "start-stop-latch",
    nameAr: "Seal-In Starter",
    descriptionAr: "Start OR seal-in, AND stop NC → coil.",
    rungs: [
      {
        id: "R1",
        commentAr: "بدء موازٍ مع التثبيت الذاتي مع إيقاف NC",
        elements: [
          {
            kind: "branch",
            paths: [
              [{ kind: "contact", mode: "xic", address: "I0.0", labelAr: "زر البدء" }],
              [{ kind: "contact", mode: "xic", address: "Q0.0", labelAr: "تثبيت ذاتي" }],
            ],
          },
          { kind: "contact", mode: "xio", address: "I0.1", labelAr: "زر الإيقاف NC" },
          { kind: "coil", mode: "ote", address: "Q0.0", labelAr: "كونتاكتور المحرك" },
        ],
      },
    ],
  },
  inputs: [
    { address: "I0.0", labelAr: "زر البدء (لحظي)" },
    { address: "I0.1", labelAr: "زر الإيقاف NC" },
  ],
  outputs: [{ address: "Q0.0", labelAr: "كونتاكتور المحرك M" }],
};

/** 2) Motor Star-Delta timer starter. */
const starDelta: PlcPreset = {
  id: "star-delta",
  nameAr: "تشغيل محرك نجمة/دلتا بمؤقت",
  descriptionAr:
    "يبدأ المحرك على توصيل النجمة لتقليل تيار البدء، وبعد بلوغ المؤقت زمنه (3 ثوانٍ) يفصل النجمة ويوصل الدلتا للتشغيل الكامل — مع قفل أمر التشغيل وفكه بزر الإيقاف.",
  program: {
    id: "star-delta",
    nameAr: "Star-Delta Timer",
    descriptionAr: "Latched run command, TON, star coil then delta coil.",
    rungs: [
      {
        id: "R1",
        commentAr: "قفل أمر التشغيل",
        elements: [
          { kind: "contact", mode: "xic", address: "I0.0", labelAr: "زر التشغيل" },
          { kind: "coil", mode: "otl", address: "M0.0", labelAr: "أمر التشغيل" },
        ],
      },
      {
        id: "R2",
        commentAr: "فك القفل بالإيقاف",
        elements: [
          { kind: "contact", mode: "xic", address: "I0.1", labelAr: "زر الإيقاف" },
          { kind: "coil", mode: "otu", address: "M0.0", labelAr: "أمر التشغيل" },
        ],
      },
      {
        id: "R3",
        commentAr: "مؤقت الانتقال TON 3s",
        elements: [
          { kind: "contact", mode: "xic", address: "M0.0", labelAr: "أمر التشغيل" },
          { kind: "timer", mode: "ton", address: "T0", presetMs: 3000, labelAr: "مؤقت النجمة→دلتا" },
        ],
      },
      {
        id: "R4",
        commentAr: "تماس النجمة قبل انتهاء المؤقت",
        elements: [
          { kind: "contact", mode: "xic", address: "M0.0", labelAr: "أمر التشغيل" },
          { kind: "contact", mode: "xio", address: "T0", labelAr: "المؤقت مكتمل" },
          { kind: "coil", mode: "ote", address: "Q0.0", labelAr: "تماس النجمة KM1" },
        ],
      },
      {
        id: "R5",
        commentAr: "تماس الدلتا بعد المؤقت",
        elements: [
          { kind: "contact", mode: "xic", address: "M0.0", labelAr: "أمر التشغيل" },
          { kind: "contact", mode: "xic", address: "T0", labelAr: "المؤقت مكتمل" },
          { kind: "coil", mode: "ote", address: "Q0.1", labelAr: "تماس الدلتا KM2" },
        ],
      },
    ],
  },
  inputs: [
    { address: "I0.0", labelAr: "زر التشغيل" },
    { address: "I0.1", labelAr: "زر الإيقاف" },
  ],
  outputs: [
    { address: "Q0.0", labelAr: "تماس النجمة KM1" },
    { address: "Q0.1", labelAr: "تماس الدلتا KM2" },
  ],
};

/** 3) Conveyor bottle counter with box-full output and manual reset. */
const conveyorCounter: PlcPreset = {
  id: "conveyor-counter",
  nameAr: "عدّاد زجاجات السير الناقل",
  descriptionAr:
    "حساس زجاجة عند I0.2 يولّد نبضة لكل زجاجة يعدّها عدّاد CTU، وعند بلوغ 12 زجاجة تشتعل لمبة اكتمال الصندوق، وزر التصفير I0.3 يعيد العدّاد للصفر لصندوق جديد.",
  program: {
    id: "conveyor-counter",
    nameAr: "Bottle Counter",
    descriptionAr: "CTU on sensor pulses, done lamp, manual OTU reset.",
    rungs: [
      {
        id: "R1",
        commentAr: "عدّ نبضات الحساس",
        elements: [
          { kind: "contact", mode: "xic", address: "I0.2", labelAr: "حساس زجاجة" },
          { kind: "counter", mode: "ctu", address: "C0", preset: 12, labelAr: "عدّاد الصندوق" },
        ],
      },
      {
        id: "R2",
        commentAr: "لمبة اكتمال الصندوق",
        elements: [
          { kind: "contact", mode: "xic", address: "C0", labelAr: "العدّ مكتمل" },
          { kind: "coil", mode: "ote", address: "Q0.2", labelAr: "اكتمال الصندوق" },
        ],
      },
      {
        id: "R3",
        commentAr: "تصفير العدّاد",
        elements: [
          { kind: "contact", mode: "xic", address: "I0.3", labelAr: "زر التصفير" },
          { kind: "coil", mode: "otu", address: "C0", labelAr: "تصفير العدّاد" },
        ],
      },
    ],
  },
  inputs: [
    { address: "I0.2", labelAr: "حساس زجاجة (نبضة)" },
    { address: "I0.3", labelAr: "زر تصفير العدّاد" },
  ],
  outputs: [{ address: "Q0.2", labelAr: "لمبة اكتمال الصندوق" }],
};

/** 4) Tank level auto-pump with hysteresis latch. */
const tankAutoPump: PlcPreset = {
  id: "tank-auto-pump",
  nameAr: "ضخ تلقائي لحظة انخفاض المستوى",
  descriptionAr:
    "عند نزول المستوى تحت الحساس السفلي تعمل المضخة وتُثبَّت، وتستمر حتى يبلوغ الماء الحساس العلوي فيتوقف الضخ ويفتح صمام التفريغ — عقلانية الهستيريسيس تمنع التذبذب.",
  program: {
    id: "tank-auto-pump",
    nameAr: "Tank Auto-Pump",
    descriptionAr: "Low-level seal + high-level cutout, drain valve on high.",
    rungs: [
      {
        id: "R1",
        commentAr: "قفل المضخة بين المستويين",
        elements: [
          {
            kind: "branch",
            paths: [
              [{ kind: "contact", mode: "xic", address: "I0.4", labelAr: "مستوى منخفض" }],
              [{ kind: "contact", mode: "xic", address: "M0.1", labelAr: "تثبيت المضخة" }],
            ],
          },
          { kind: "contact", mode: "xio", address: "I0.5", labelAr: "مستوى أعلى NC" },
          { kind: "coil", mode: "ote", address: "M0.1", labelAr: "أمر المضخة" },
        ],
      },
      {
        id: "R2",
        commentAr: "تشغيل المضخة",
        elements: [
          { kind: "contact", mode: "xic", address: "M0.1", labelAr: "أمر المضخة" },
          { kind: "coil", mode: "ote", address: "Q0.3", labelAr: "مضخة التعبئة" },
        ],
      },
      {
        id: "R3",
        commentAr: "صمام التفريغ عند الامتلاء",
        elements: [
          { kind: "contact", mode: "xic", address: "I0.5", labelAr: "مستوى أعلى" },
          { kind: "coil", mode: "ote", address: "Q0.4", labelAr: "صمام التفريغ" },
        ],
      },
    ],
  },
  inputs: [
    { address: "I0.4", labelAr: "حساس المستوى المنخفض" },
    { address: "I0.5", labelAr: "حساس المستوى الأعلى" },
  ],
  outputs: [
    { address: "Q0.3", labelAr: "مضخة التعبئة" },
    { address: "Q0.4", labelAr: "صمام التفريغ" },
  ],
};

/** 5) Safety interlock E-Stop circuit. */
const estopInterlock: PlcPreset = {
  id: "estop-interlock",
  nameAr: "قفل أمان زر الطوارئ والحارس",
  descriptionAr:
    "إذن التشغيل لا يُعطى إلا بشرطين معًا: زر الطوارئ غير مضغوط (تماس NC) وحارس الحماية مغلق — وأي ضغط لزر الطوارئ يُشعل مباشرة لمبة العطل الحمراء ويقطع الإذن في المسار نفسه.",
  program: {
    id: "estop-interlock",
    nameAr: "E-Stop Interlock",
    descriptionAr: "E-stop NC AND guard closed → enable; E-stop → fault lamp.",
    rungs: [
      {
        id: "R1",
        commentAr: "إذن التشغيل الآمن",
        elements: [
          { kind: "contact", mode: "xio", address: "I0.6", labelAr: "زر الطوارئ NC" },
          { kind: "contact", mode: "xic", address: "I0.7", labelAr: "حارس مغلق" },
          { kind: "coil", mode: "ote", address: "Q0.5", labelAr: "إذن التشغيل الآمن" },
        ],
      },
      {
        id: "R2",
        commentAr: "لمبة العطل عند ضغط الطوارئ",
        elements: [
          { kind: "contact", mode: "xic", address: "I0.6", labelAr: "زر الطوارئ مضغوط" },
          { kind: "coil", mode: "ote", address: "Q0.6", labelAr: "لمبة عطل الطوارئ" },
        ],
      },
    ],
  },
  inputs: [
    { address: "I0.6", labelAr: "زر الطوارئ (مضغوط = 1)" },
    { address: "I0.7", labelAr: "مفتاح حارس الحماية" },
  ],
  outputs: [
    { address: "Q0.5", labelAr: "إذن التشغيل الآمن" },
    { address: "Q0.6", labelAr: "لمبة عطل الطوارئ" },
  ],
};

/** All presets in showcase order. */
export const PLC_PRESETS: readonly PlcPreset[] = [
  startStopLatch,
  starDelta,
  conveyorCounter,
  tankAutoPump,
  estopInterlock,
];

/** Finds a preset by id, or throws loudly (Constitution §11). */
export function findPreset(id: string): PlcPreset {
  const preset = PLC_PRESETS.find((item) => item.id === id);
  if (!preset) {
    throw new Error(`plc: لا يوجد إعداد جاهز بالمعرف «${id}»`);
  }
  return preset;
}

/** The watched-signal list for the oscilloscope across a preset's I/O. */
export function presetWatchSignals(preset: PlcPreset): string[] {
  return [
    ...preset.inputs.map((entry) => entry.address),
    ...preset.outputs.map((entry) => entry.address),
  ];
}
