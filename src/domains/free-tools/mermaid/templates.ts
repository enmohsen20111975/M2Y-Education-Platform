import { type MermaidTemplate } from "./types";

/**
 * The 10 ready Mermaid templates (S3-OPERA): maintenance, electrical,
 * education and project diagrams hand-written for Mermaid 11 strict mode.
 * All labels are quoted where needed; no HTML, no click callbacks.
 */

export const MERMAID_TEMPLATES: readonly MermaidTemplate[] = [
  {
    id: "rcm-workflow",
    nameAr: "دورة الصيانة المتمركزة على الموثوقية RCM",
    nameEn: "RCM Maintenance Workflow",
    categoryAr: "الصيانة",
    categoryEn: "Maintenance",
    descriptionAr: "شجرة قرار كاملة من تحليل أنماط الفشل FMEA إلى اختيار استراتيجية الصيانة المناسبة لكل فشل.",
    descriptionEn: "Decision tree from FMEA failure-mode analysis to the right maintenance strategy per failure.",
    code: `flowchart TD
  A["Failure mode analysis - FMEA"] --> B{"Safety consequence?"}
  B -- "Yes" --> C["Mandatory preventive tasks"]
  B -- "No" --> D{"Production or cost impact?"}
  D -- "Yes" --> E["Predictive - condition based"]
  D -- "No" --> F["Run to failure - RTF"]
  C --> G["Schedule and document"]
  E --> G
  F --> G`,
  },
  {
    id: "single-line-block",
    nameAr: "المخطط الأحادي الكهربائي",
    nameEn: "Electrical Single-Line Block",
    categoryAr: "الكهرباء",
    categoryEn: "Electrical",
    descriptionAr: "تدفق القدرة من المولد عبر المحول إلى القضبان والمغذيات والأحمال — كتلة توضيحية للمخطط الأحادي.",
    descriptionEn: "Power flow from generator through transformer to busbars, feeders and loads.",
    code: `flowchart LR
  GT["Generator 11 kV"] --> TX["Step-up transformer 11/22 kV"]
  TX --> BUS["Main busbar 22 kV"]
  BUS --> F1["Feeder 1 - pumps"]
  BUS --> F2["Feeder 2 - compressors"]
  F1 --> P["Centrifugal pumps"]
  F2 --> M["Induction motors"]`,
  },
  {
    id: "pump-troubleshooting",
    nameAr: "مخطط تشخيص أعطال المضخة",
    nameEn: "Pump Troubleshooting Flowchart",
    categoryAr: "الصيانة",
    categoryEn: "Maintenance",
    descriptionAr: "تسلسل تشخيص عملي لمضخة طردية: من عدم التدفق إلى فحص التهيئة والمرشح والخلوص الداخلي.",
    descriptionEn: "Practical pump diagnosis sequence: no-flow, priming, strainer and internal clearance checks.",
    code: `flowchart TD
  S["Pump fault reported"] --> Q1{"Is the pump delivering flow?"}
  Q1 -- "No" --> Q2{"Priming OK?"}
  Q2 -- "No" --> R1["Re-prime and vent air"]
  Q2 -- "Yes" --> Q3{"Suction strainer clean?"}
  Q3 -- "No" --> R2["Clean the strainer"]
  Q3 -- "Yes" --> R3["Check NPSH margin and impeller"]
  Q1 -- "Low flow" --> Q4{"Discharge pressure high?"}
  Q4 -- "Yes" --> R4["Check valve throttling"]
  Q4 -- "No" --> R5["Inspect wear-ring clearance"]`,
  },
  {
    id: "startup-sequence",
    nameAr: "مخطط تسلسل بدء تشغيل المضخة",
    nameEn: "Pump Start-up Sequence Diagram",
    categoryAr: "التحكم",
    categoryEn: "Control",
    descriptionAr: "تفاعل المشغل والمتحكم PLC ومشغل التردد والمحرك أثناء بدء التشغيل — رسائل طلب واستجابة واضحة.",
    descriptionEn: "Operator, PLC, VFD and motor interactions during start-up — explicit request/response messages.",
    code: `sequenceDiagram
  participant O as Operator
  participant PLC as PLC controller
  participant VFD as VFD drive
  participant M as Pump motor
  O->>PLC: Start command
  PLC->>VFD: Enable + speed setpoint
  VFD->>M: Ramp 0 to 50 Hz
  M-->>VFD: Current feedback
  VFD-->>PLC: Running status
  PLC-->>O: Start-up confirmed`,
  },
  {
    id: "plc-states",
    nameAr: "آلة حالة PLC للمحرك",
    nameEn: "PLC Motor State Machine",
    categoryAr: "التحكم",
    categoryEn: "Control",
    descriptionAr: "حالات المحرك في المتحكم: خامل، بدء، تشغيل، إنذار، توقف — مع انتقالات الأوامر والأعطال.",
    descriptionEn: "Motor states inside the controller: idle, starting, running, alarm, stopping with transitions.",
    code: `stateDiagram-v2
  [*] --> Idle
  Idle --> Starting: Start command
  Starting --> Running: Ramp complete
  Running --> Alarm: Fault detected
  Alarm --> Idle: Reset acknowledged
  Running --> Stopping: Stop command
  Stopping --> Idle: Ramp-down complete`,
  },
  {
    id: "overhaul-gantt",
    nameAr: "جدولة مشروع إصلاح شامل",
    nameEn: "Overhaul Project Gantt",
    categoryAr: "المشاريع",
    categoryEn: "Projects",
    descriptionAr: "جدول زمني Gantt لإصلاح مضخة: التصاريح والعزل، الفك والفحص، موازنة الدوار، المحاذاة وبدء التشغيل.",
    descriptionEn: "Gantt schedule for a pump overhaul: permits and LOTO, disassembly, rotor balance, alignment and start-up.",
    code: `gantt
  title Pump overhaul project
  dateFormat YYYY-MM-DD
  section Preparation
  Permits and LOTO           :a1, 2026-01-05, 3d
  Spare parts kitting        :a2, after a1, 4d
  section Execution
  Disassembly and inspection :b1, after a2, 5d
  Rotor dynamic balance      :b2, after b1, 3d
  section Close-out
  Alignment and start-up     :c1, after b2, 2d
  Performance test report    :c2, after c1, 2d`,
  },
  {
    id: "reliability-mindmap",
    nameAr: "خريطة ذهنية للموثوقية",
    nameEn: "Reliability Mindmap",
    categoryAr: "المشاريع",
    categoryEn: "Projects",
    descriptionAr: "خريطة ذهنية سريعة لفروع إدارة الموثوقية: وقائية وتصحيحية وتحسينية وتفاصيل كل فرع.",
    descriptionEn: "Quick mindmap of reliability branches: preventive, corrective, improvement and their details.",
    code: `mindmap
  root((Reliability))
    Preventive
      Time-based tasks
      Condition monitoring
    Corrective
      Emergency repair
      Root cause analysis
    Improvement
      FMEA review
      Spares optimization`,
  },
  {
    id: "maintenance-er",
    nameAr: "قاعدة بيانات أوامر العمل",
    nameEn: "Work-Order Database ER",
    categoryAr: "المشاريع",
    categoryEn: "Projects",
    descriptionAr: "مخطط كيانات وعلاقات لنظام صيانة: المعدات وأوامر العمل والمهام والفنيين وقطع الغيار.",
    descriptionEn: "ER model for a maintenance system: equipment, work orders, tasks, technicians and spares.",
    code: `erDiagram
  EQUIPMENT ||--o{ WORK_ORDER : generates
  WORK_ORDER ||--|{ TASK : contains
  TECHNICIAN ||--o{ WORK_ORDER : executes
  SPARE_PART }o--|| STORE : "stocked in"
  EQUIPMENT {
    string tag
    string description
    int criticality
  }`,
  },
  {
    id: "physics-decision",
    nameAr: "شجرة قرار مسائل الفيزياء",
    nameEn: "Physics Decision Tree",
    categoryAr: "التعليم",
    categoryEn: "Education",
    descriptionAr: "شجرة قرار عربية لطالب الثانوية: كيف تختار قانون الحل بين نيوتن والطاقة والحركة الدائرية.",
    descriptionEn: "Arabic decision tree for students: choosing between Newton, energy and circular-motion laws.",
    code: `flowchart TD
  Q{"What does the problem ask for?"} --> A["Newton laws"]
  Q --> B["Work and energy"]
  Q --> C["Circular motion"]
  A --> A1{"Is the body at rest?"}
  A1 -- "Yes" --> A2["Equilibrium: ΣF = 0"]
  A1 -- "No" --> A3["ΣF = m a"]
  B --> B1["W = F d cos θ"]
  C --> C1["F = m v² / r"]`,
  },
  {
    id: "dmaic",
    nameAr: "دورة Six Sigma DMAIC",
    nameEn: "Six Sigma DMAIC Cycle",
    categoryAr: "التعليم",
    categoryEn: "Education",
    descriptionAr: "دورة تحسين العمليات الخمس: التعريف والقياس والتحليل والتحسين والضبط — مع حلقة مشاريع جديدة.",
    descriptionEn: "Five-step process improvement cycle: Define, Measure, Analyze, Improve, Control with the loop back.",
    code: `flowchart LR
  D["Define - the problem"] --> M["Measure - baseline data"]
  M --> A["Analyze - root causes"]
  A --> I["Improve - implement fixes"]
  I --> C["Control - sustain gains"]
  C -.->|new project| D`,
  },
];
