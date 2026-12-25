#!/usr/bin/env node
/**
 * Wave HARVEST-CERT-DEEP — deterministic certification content harvester.
 *
 * Harvests the staged, verified 24-section scientific reference corpus from
 * `staging-sources/certifications-ref/*.ts` (read-only) and merges it into the
 * canonical certification content packs under `content/certifications/**`:
 *
 *   cmrp-*.ts (5 pillar files)      → content/certifications/cmrp/pillar-01..05.json
 *   cama*.ts (4 domain files)       → content/certifications/cama/{modules,exam-bank}.json
 *   cre*.ts (7 domain files)        → content/certifications/cre/{modules,exam-bank}.json
 *   pmp*.ts (3 domain files)        → content/certifications/pmp/{modules,exam-bank}.json
 *   six-sigma*.ts (4 domain files)  → content/certifications/six-sigma/{modules,exam-bank}.json
 *
 * Guarantees:
 *   - Deterministic & idempotent: same inputs → byte-identical outputs.
 *   - Merge-by-unique-slug / unique-question-text: existing Arabic content is
 *     never dropped or rewritten; harvested lessons append after existing ones.
 *   - Mapping into the canonical UX-1 lessonBlockSchema block types (heading,
 *     paragraph, list, callout, key-points, formula, worked-example, exam-tip).
 *   - TrueFalse staging questions are dropped (2 options cannot honestly fill
 *     the canonical 4-option MCQ contract — no fabricated distractors).
 *   - Every output pack is re-validated through the canonical Zod schemas
 *     (content-schema.ts / multi-cert-schema.ts, imported natively) plus the
 *     same cross-file invariants the runtime loaders enforce, before writing.
 *   - Zero new dependencies: uses the root node_modules `typescript` compiler
 *     to transpile the staging data modules into evaluatable CommonJS.
 *
 * Usage: node scripts/harvest-certifications.mjs [--dry-run]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STAGING_DIR = path.join(ROOT, "staging-sources", "certifications-ref");
const CONTENT_DIR = path.join(ROOT, "content", "certifications");
const DRY_RUN = process.argv.includes("--dry-run");

// ─────────────────────────── canonical schema contracts ───────────────────────────
// The canonical Zod schema modules are TypeScript files; they are transpiled
// with the same root-node_modules `typescript` compiler and evaluated with a
// require shim (`zod` resolves from root node_modules, relative schema imports
// resolve to the already-evaluated sibling). The harvester therefore validates
// with the exact same contracts the runtime loaders use — zero duplicated logic.

function loadTsModule(filePath, extraRequire = {}) {
  const source = fs.readFileSync(filePath, "utf8");
  const transpiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: filePath,
  });
  const moduleShell = { exports: {} };
  const localRequire = (name) => {
    if (Object.prototype.hasOwnProperty.call(extraRequire, name)) return extraRequire[name];
    return require(name);
  };
  const run = new Function("exports", "module", "require", transpiled.outputText);
  run(moduleShell.exports, moduleShell, localRequire);
  return moduleShell.exports;
}

const contentSchemaModule = loadTsModule(path.join(ROOT, "src/domains/certifications/content-schema.ts"));
const multiCertSchemaModule = loadTsModule(path.join(ROOT, "src/domains/certifications/multi-cert-schema.ts"), {
  "./content-schema": contentSchemaModule,
});
const { pillarContentSchema, validateContentInvariants } = contentSchemaModule;
const { multiCertManifestSchema, multiCertModulesSchema, multiCertExamBankSchema, multiCertStudyAidsSchema, multiCertLessonSchema } =
  multiCertSchemaModule;

// ─────────────────────────── certification configuration ───────────────────────────

/** Staging files per certification, in deterministic merge order. */
const CERT_SOURCES = {
  cmrp: [
    "cmrp-business-management.ts",
    "cmrp-manufacturing-process-reliability.ts",
    "cmrp-equipment-reliability.ts",
    "cmrp-organization-leadership.ts",
    "cmrp-work-management.ts",
  ],
  cama: ["cama.ts", "cama-aml.ts", "cama-ams.ts", "cama-pi.ts"],
  cre: [
    "cre.ts",
    "cre-reliability-modeling.ts",
    "cre-reliability-testing.ts",
    "cre-reliability-design.ts",
    "cre-maintenance-logistics.ts",
    "cre-probability-statistics.ts",
    "cre-production-operations.ts",
  ],
  pmp: ["pmp.ts", "pmp-process.ts", "pmp-business-environment.ts"],
  "six-sigma": ["six-sigma.ts", "six-sigma-define.ts", "six-sigma-improve.ts", "six-sigma-control.ts"],
};

const CERT_BOK = {
  cmrp: "SMRP Body of Knowledge",
  cama: "WPiAM CAMA Body of Knowledge",
  cre: "ASQ CRE Body of Knowledge",
  pmp: "PMI PMP Examination Content Outline",
  "six-sigma": "ASQ Six Sigma Body of Knowledge",
};

const CERT_QUESTION_ID_PREFIX = { cmrp: null, cama: "cama", cre: "cre", pmp: "pmp", "six-sigma": "ss" };

/** CMRP staging file → canonical pillar JSON file. */
const CMRP_FILE_TO_PILLAR = {
  "cmrp-business-management.ts": "pillar-01-business-management.json",
  "cmrp-manufacturing-process-reliability.ts": "pillar-02-manufacturing-process-reliability.json",
  "cmrp-equipment-reliability.ts": "pillar-03-equipment-reliability.json",
  "cmrp-organization-leadership.ts": "pillar-04-organization-leadership.json",
  "cmrp-work-management.ts": "pillar-05-work-management.json",
};

/** Staging lesson slug → canonical module slug (multi-cert packs). */
const LESSON_TO_MODULE = {
  // CAMA — staged domains → canonical modules
  "cama-asset-management-principles": "foundations",
  "cama-policy-and-strategy": "foundations",
  "cama-objectives-and-samp": "foundations",
  "cama-amp-development": "planning",
  "cama-asset-lifecycle-lcc": "planning",
  "cama-asset-risk-criticality": "planning",
  "ams-context-of-the-organization": "operation-optimization",
  "ams-leadership-support": "operation-optimization",
  "ams-operation-performance-evaluation": "operation-optimization",
  "pi-performance-monitoring-asset-kpis": "implementation-audit",
  "pi-internal-audit-management-review": "implementation-audit",
  "pi-continual-improvement-maturity": "implementation-audit",
  // CRE — staged domains → canonical modules
  "rf-reliability-concepts": "fundamentals",
  "rf-reliability-metrics": "fundamentals",
  "rf-failure-modes-effects": "fundamentals",
  "rf-reliability-program": "fundamentals",
  "rdd-design-for-reliability-dfr": "fundamentals",
  "rm-reliability-block-diagrams": "reliability-block-diagrams",
  "rm-fault-tree-analysis": "reliability-block-diagrams",
  "rm-redundancy-voting-moon": "reliability-block-diagrams",
  "rm-markov-state-transition": "reliability-block-diagrams",
  "rdd-reliability-allocation-apportionment": "reliability-block-diagrams",
  "rt-test-planning-dvpr": "reliability-testing",
  "rt-accelerated-life-testing": "reliability-testing",
  "rt-halt-hass": "reliability-testing",
  "rt-demonstration-success-run": "reliability-testing",
  "rdd-reliability-prediction-dvpr": "reliability-testing",
  "ml-maintenance-strategies-rcm": "maintenance-strategies",
  "ml-spare-parts-logistics-lora": "maintenance-strategies",
  "ml-maintainability-supportability": "maintenance-strategies",
  "ps-probability-distributions-reliability": "data-analysis",
  "ps-statistical-inference-confidence-intervals": "data-analysis",
  "ps-bayesian-reliability-data-analysis": "data-analysis",
  "rpo-production-reliability-oee": "data-analysis",
  "rpo-field-data-fracas": "data-analysis",
  "rpo-process-fmea-continuous-improvement": "data-analysis",
  // PMP — staged domains → canonical modules
  "ppl-leading-a-team": "people",
  "ppl-managing-conflict": "people",
  "ppl-coaching-mentoring": "people",
  "ppl-building-shared-vision": "people",
  "prc-schedule-management": "process",
  "prc-cost-management-evm": "process",
  "prc-risk-management": "process",
  "prc-quality-integration-management": "process",
  "be-strategic-alignment": "business-environment",
  "be-compliance-standards": "business-environment",
  "be-business-value-benefits": "business-environment",
  // Six Sigma — staged domains → canonical modules
  "d-project-charter-ctq": "define",
  "d-voc-sipoc": "define",
  "d-stakeholder-scope": "define",
  "ss-process-capability": "analyze",
  "ss-hypothesis-testing": "analyze",
  "ss-regression-correlation": "analyze",
  "ss-design-of-experiments": "improve-control",
  "ss-response-surface-methods": "improve-control",
  "ss-poka-yoke-mistake-proofing": "improve-control",
  "c-spc-charts": "improve-control",
  "c-control-plan-sop": "improve-control",
  "c-continuous-improvement-visual": "improve-control",
};

// ─────────────────────────── Arabic-first labels ───────────────────────────

const AR_SECTION_LABELS = {
  learning_objectives: "أهداف التعلم",
  prerequisites: "المتطلبات السابقة",
  introduction: "المقدمة العلمية",
  terminology: "المصطلحات الأساسية",
  detailed_explanation: "الشرح التفصيلي",
  core_principles: "المبادئ الجوهرية",
  components: "المكوّنات الرئيسة",
  process: "الخطوات والإجراءات",
  formula_calculation: "المعادلات والحسابات",
  industrial_example: "مثال صناعي",
  case_study: "دراسة حالة",
  visual_explanation: "التصور البصري",
  simulation_opportunity: "فرصة المحاكاة",
  common_mistakes: "الأخطاء الشائعة",
  limitations: "الحدود والاعتبارات",
  comparison: "المقارنات المرجعية",
  practical_application: "التطبيق العملي",
  decision_scenario: "سيناريو القرار",
  practice_questions: "أسئلة تدريبية",
  certification_questions: "نصائح الامتحان",
  summary: "الخلاصة",
  key_takeaways: "النقاط الرئيسة",
};

/** Authored Arabic-first summaries for every harvested lesson (slug → summaryAr). */
const AR_LESSON_SUMMARIES = {
  // CAMA — AMP / AML / AMS / PI domains
  "cama-asset-management-principles":
    "يؤسس هذا الدرس لمبادئ إدارة الأصول وفق ISO 55000 ويربط القيمة والمنفعة للمنشأة بقرارات دورة حياة الأصول، مع أصولية الأصل وأسس نظام إدارة الأصول ومصطلحاته الأساسية.",
  "cama-policy-and-strategy":
    "يشرح صياغة سياسة إدارة الأصول واستراتيجيتها وارتباطهما بأهداف المنشأة، ودور القيادة والالتزام المؤسسي في ترجمة السياسة إلى خطط تنفيذية قابلة للقياس.",
  "cama-objectives-and-samp":
    "يغطي اشتقاق أهداف إدارة الأصول وخطة إدارة الأصول الاستراتيجية SAMP وأساليب مواءمتها مع مخرجات الأعمال ومتطلبات ISO 55001 القابلة للتدقيق.",
  "cama-amp-development":
    "يقدم خطوات تطوير خطة إدارة الأصول AMP من التحليل إلى الاعتماد، وربط التكتيكات بالأهداف، ومتطلبات المراجعة والتحديث الدوري للخطة وفق ISO 55001.",
  "cama-asset-lifecycle-lcc":
    "يحلل مراحل دورة حياة الأصل من الاقتناء إلى التخلص، وأسلوب تكلفة دورة الحياة LCC في اتخاذ قرارات رأسمالية متوازنة ومبررة اقتصادياً بمثال محلول.",
  "cama-asset-risk-criticality":
    "يبني إطار تقييم المخاطر والحرجية للأصول باستخدام مصفوفات الاحتمالية والأثر، وتحديد أولويات الاستثمار والصيانة وفق مستويات المخاطر المقبولة.",
  "ams-context-of-the-organization":
    "يغطي تحديد السياق الداخلي والخارجي لنظام إدارة الأصول وفق ISO 55001 البند 4، وأصحاب المصلحة ونطاق النظام والمتطلبات القانونية والتنظيمية.",
  "ams-leadership-support":
    "يشرح دور القيادة والالتزام والدعم في نظام إدارة الأصول وفق البندين 5 و7، من السياسة والأدوار إلى الموارد والكفاءة والوعي والاتصال.",
  "ams-operation-performance-evaluation":
    "يغطي التشغيل والتحكم التشغيلي لنظام إدارة الأصول وتقييم الأداء وفق البندين 8 و9، مع مؤشرات المراقبة والقياس والتدقيق الداخلي والتقارير.",
  "pi-performance-monitoring-asset-kpis":
    "يبني منظومة مراقبة الأداء ومؤشرات الأصول الرئيسة وفق ISO 55001 البند 9.1 وربطها بأهداف المنشأة ودورات التحسين المستمر.",
  "pi-internal-audit-management-review":
    "يغطي التدقيق الداخلي لنظام إدارة الأصول ومراجعة الإدارة وفق البندين 9.2 و9.3، مع خطط التدقيق وعدم المطابقة والإجراءات التصحيحية.",
  "pi-continual-improvement-maturity":
    "يقدم التحسين المستمر والنضج وفق ISO 55001 البند 10، ونماذج نضج إدارة الأصول، وإدارة الانحرافات والإجراءات التصحيحية والوقائية.",
  // CMRP — Business Management
  "bm-business-management":
    "يربط الصيانة والموثوقية بالقيمة التجارية للمنشأة عبر تكلفة عدم الاعتمادية وتكلفة الملكية الكلية والعائد على الاستثمار بمثال صناعي محلول خطوة بخطوة.",
  "bm-strategy":
    "يغطي صياغة استراتيجية الصيانة والموثوقية ودورة حياة الأصول واختيار استراتيجية الصيانة الملائمة باستخدام مصفوفات القرار ومعايير الاختيار العملية.",
  "bm-quality":
    "يشرح مبادئ إدارة الجودة من ديمينج ودورة PDCA إلى الجودة الشاملة وتكلفة الجودة وارتباطها المباشر بموثوقية العمليات والمعدات في المصانع.",
  "bm-economics":
    "يقدم اقتصاديات القرارات الهندسية للصيانة: القيمة الحالية الصافية ومعدل العائد الداخلي وتكلفة دورة الحياة وتحليل المنفعة والتكلفة بمثال محلول.",
  "bm-human-resources":
    "يغطي تخطيط القوى العاملة وأطر الكفاءات والمهارات في إدارات الصيانة، ومقاييس الاندماج والاحتفاظ، وربط تطوير الناس بأداء الأصول.",
  // CMRP — Manufacturing Process Reliability
  "mpr-process-design":
    "يشرح تصميم العمليات للموثوقية والقابلية للصيانة الفطرية من مرحلة التصور، ومعايير اختيار التقنية، ودور هندسة RAM في المواصفات والقبول.",
  "mpr-installation-commissioning":
    "يغطي تركيب الأصول واختبارات القبول والتشغيل التجريبي وضمان تحقيق الموثوقية المصممة قبل التشغيل الصناعي الكامل بمثال صناعي مفصل.",
  "mpr-reliability-maintainability":
    "يقدم هندسة الموثوقية والتوافر وقابلية الصيانة للعمليات: مخططات الموثوقية ونمذجة الاعتمادية والزيادة والاحتياط مع معادلات الحساب ومثال محلول.",
  "mpr-maintenance-technologies":
    "يغطي اختيار وتطبيق تقنيات الصيانة عبر العملية من الوقائي والتنبؤي إلى التصحيحي، ومصفوفة اختيار التقنية وفق حرجية الأصل ونمط الفشل.",
  // CMRP — Equipment Reliability
  "er-equipment-reliability":
    "يؤسس هندسة موثوقية المعدات من أنماط الأعطال ومنحنى حوض الاستحمام إلى الصيانة المركزة على الموثوقية وتحليل الأنماط والتأثيرات مع معادلات ومثال محلول.",
  "er-condition-monitoring-diagnostics":
    "يغطي تصميم برنامج المراقبة الشرطية والتشخيص: التحليل الاهتزازي والحرارة والزيوت والأمواج فوق الصوتية، وعتبات الإنذار ومعايير اتخاذ القرار.",
  "er-work-zone-analysis":
    "يشرح تحليل منطقة العمل وتحسين بيئة التنفيذ وزمن المفتاح ومصادر الفاقد من الانتظار والبحث والتنقل وكيفية قياسها وتحسينها ميدانياً.",
  "er-equipment-history":
    "يغطي بناء سجل تاريخ المعدات وتحليلات الموثوقية من بيانات نظام إدارة الصيانة: اتجاهات الأعطال، الأصول سيئة السمعة، وتحليل باريتو لدعم القرار.",
  // CMRP — Organization & Leadership
  "ol-organizational-structures":
    "يحلل هياكل تنظيم الصيانة والموثوقية والأدوار ومصفوفة المسؤوليات، ومزايا كل هيكل من المركزي إلى اللامركزي مع معايير الاختيار العملية.",
  "ol-leadership":
    "يغطي قيادة وظائف وفرق الصيانة والموثوقية: أساليب القيادة، بناء الفريق، وإدارة العلاقات مع الإنتاج والهندسة والإدارة العليا بمهارات عملية.",
  "ol-organizational-behavior":
    "يشرح بناء ثقافة الموثوقية والدافعية وديناميكيات الفريق، ونماذج تغيير السلوك، وقياس المناخ التنظيمي المؤيد للاعتمادية في المصانع.",
  "ol-change-management":
    "يقدم قيادة التغيير واستدامته وفق خطوات كوتر الثمانية مطبقة على تحولات الصيانة والموثوقية مع مثال صناعي وخطة تواصل مفصلة.",
  "ol-training-development":
    "يغطي تطوير المهارات وبرامج الشهادات الداخلية والعائد على التدريب ومصفوفات الكفاءة ومسارات التقدم الوظيفي لفنيي ومهندسي الصيانة.",
  // CMRP — Work Management
  "wm-planning":
    "يغطي تخطيط أوامر العمل وعناصر حزمة العمل السباعية وتقدير الجهد ومعامل التخطيط مع مثال محلول كامل لاستبدال رولمان إلبير في مضخة طرد مركزي.",
  "wm-scheduling":
    "يشرح جدولة العمل وإدارة التراكم والاجتماع الأسبوعي للجدولة ومقاييس الالتزام بالجدول وتحسين التنسيق مع الإنتاج لرفع زمن المفتاح.",
  "wm-work-execution":
    "يغطي تنفيذ العمل والإغلاق وقياس زمن المفتاح وتحليل الفاقد التشغيلي من الانتظار والبحث والتنقل، ودورة التحسين على الأداء الفعلي للورش.",
  "wm-cmms":
    "يقدم نموذج بيانات نظام إدارة الصيانة المحوسب ودورة حياة أمر العمل والتقارير، وبناء التسلسل الهرمي للأصول وقوائم المواد ودعم القرارات بالبيانات.",
  "wm-mro-materials":
    "يغطي إدارة مواد الصيانة من قطع الغيار والمستودع إلى استراتيجيات المخزون وسياسات الطلب ونقاط إعادة الطلب وتحليل تكلفة النقص والتخزين.",
  "wm-measurements-reporting":
    "يغطي مؤشرات أداء الصيانة والموثوقية: الفعالية الكلية للمعدات ومتوسط الزمن بين الأعطال والتراكم ونسبة العمل المخطط ولوحات القيادة للإدارة.",
  // CRE — Reliability Fundamentals
  "rf-reliability-concepts":
    "يؤسس مفاهيم الموثوقية والمصطلحات الأساسية: دالة الموثوقية ومعدل الفشل وأنماط الفشل الميكانيكية والإلكترونية ومراحل حياة المنتج.",
  "rf-reliability-metrics":
    "يغطي مقاييس الموثوقية الأساسية: متوسط الزمن بين الأعطال وزمن الإصلاح والاعتمادية والتوافر مع علاقاتها الرياضية ومثال حسابي محلول.",
  "rf-failure-modes-effects":
    "يشرح تحليل أنماط الفشل وتأثيراتها وحساب رقم أولوية المخاطر وشجرة الأخطاء والفرق بين التحليل النوعي والكمي مع مثال عملي مفصل.",
  "rf-reliability-program":
    "يغطي بناء برنامج الموثوقية المتكامل: التخصيص والتنبؤ وخطة التحقق التصميمي ومنحنى نمو الموثوقية ومسؤوليات مهندس الموثوقية.",
  "rdd-reliability-allocation-apportionment":
    "يقدم أساليب تخصيص وتوزيع موثوقية النظام على المكونات الفرعية: التخصيص المتساوي والموزون وأسلوب AGREE مع مثال حسابي محلول.",
  "rdd-reliability-prediction-dvpr":
    "يغطي التنبؤ بالموثوقية بالأساليب الجزئية والمماثلة وفق معايير MIL-HDBK-217 وTelcordia وبناء خطة التحقق التصميمي ووثائقها.",
  "rdd-design-for-reliability-dfr":
    "يشرح منهجية التصميم من أجل الموثوقية من تحديد المتطلبات إلى التحقق، وأدوات التصميم القوي واكتشاف الهشاشة ومراجعات الموثوقية.",
  // CRE — Reliability Modeling
  "rm-reliability-block-diagrams":
    "يغطي بناء وتحليل مخططات الموثوقية للسلاسل والتوازي والشبكات المعقدة مع حساب الاعتمادية الكلية وتحويل المخطط إلى معادلات قابلة للحل.",
  "rm-fault-tree-analysis":
    "يقدم تحليل شجرة الأخطاء من البوابات المنطقية إلى حساب الاحتمال القمي والقطعات الحرجة والتحليل الكمي والنوعي مع مثال نظام كامل.",
  "rm-redundancy-voting-moon":
    "يحلل أنظمة الاحتياط والتصويت من نوع MooN واحتساب اعتماديتها وتكلفة التعقيد، والفرق بين الاحتياط النشط والخامل مع مثال محلول.",
  "rm-markov-state-transition":
    "يغطي نمذجة ماركوف وانتقال الحالات لأنظمة الإصلاح والاحتياط، ومصفوفات الانتقال وحساب الاعتمادية اللحظية والتوافر المستقر.",
  // CRE — Reliability Testing
  "rt-test-planning-dvpr":
    "يغطي تخطيط اختبارات الموثوقية ووثيقة خطة التحقق: أهداف الاختبار والعينات ومعايير القبول وجدولة أنشطة التحقق التصميمي.",
  "rt-accelerated-life-testing":
    "يقدم اختبار الحياة المعجل بنماذج أرهينيوس وآيرينغ وكوفين-مانسون والقدرة العكسية مع تقدير معاملات النموذج وتحويل الإجهاد إلى زمن.",
  "rt-halt-hass":
    "يشرح اختبارات الحياة والتحري المعجل لاكتشاف حدود التصميم والهشاشة التشغيلية وبناء غرفة الاهتزاز الحراري وتحديد شروط التشغيل.",
  "rt-demonstration-success-run":
    "يغطي إثبات الموثوقية باختبار النجاح الخالي من الأعطال باستخدام إحصاء مربع كاي لبناء فترات ثقة متوسط الزمن بين الأعطال والاختبار المتتالي.",
  // CRE — Maintenance Logistics
  "ml-maintenance-strategies-rcm":
    "يغطي استراتيجيات الصيانة والصيانة المركزة على الموثوقية من تحليل أنماط الفشل وآثارها إلى اختيار مهمة الصيانة الأنسب لكل نمط.",
  "ml-spare-parts-logistics-lora":
    "يقدم لوجستيات قطع الغيار وتحليل مستوى الإصلاح لاتخاذ قرار الإصلاح مقابل الاستبدال على مستويات الصيانة المختلفة اقتصادياً وتقنياً.",
  "ml-maintainability-supportability":
    "يغطي مقاييس قابلية الصيانة والدعم: زمن الإصلاح والوصولية وقابلية التشخيص ومعايير التصميم الصيانة ومتطلبات الدعم اللوجستي.",
  // CRE — Probability & Statistics
  "ps-probability-distributions-reliability":
    "يقدم التوزيعات الاحتمالية المستخدمة في الموثوقية: الأسي وويبل واللوغاريتمي الطبيعي مع دوالها الرياضية وتطبيقاتها على بيانات الأعطال.",
  "ps-statistical-inference-confidence-intervals":
    "يغطي الاستدلال الإحصائي وبناء فترات الثقة لمقاييس الموثوقية من البيانات المختصرة مع طرق التقدير الرسومية والعددية.",
  "ps-bayesian-reliability-data-analysis":
    "يشرح تحليل بايزي في الموثوقية: تحديث المعتقدات المسبقة ببيانات الاختبار وتوزيعات غاما وتطبيقاتها في تقدير معدل الفشل والاعتمادية.",
  // CRE — Production Operations
  "rpo-production-reliability-oee":
    "يغطي موثوقية الإنتاج والفعالية الكلية للمعدات ومكوناتها التوافر والأداء والجودة مع حسابها وربطها بتحسين خطوط الإنتاج.",
  "rpo-field-data-fracas":
    "يقدم نظام الإبلاغ والتحليل والتصحيح للأعطال من جمع بيانات الميدان إلى الإجراءات التصحيحية وإغلاق الدورة وتغذية التصميم الراجع.",
  "rpo-process-fmea-continuous-improvement":
    "يشرح تحليل أنماط فشل العمليات وربطه بدورة التحسين المستمر ومعايير الأولوية وخطة الضبط وثائق عملية التحسين.",
  // PMP — People
  "ppl-leading-a-team":
    "يغطي قيادة فريق المشروع وفق مثلث مواهب إدارة المشاريع: نظريات القيادة التحويلية والخدمية ودور مدير المشروع في بناء الأداء العالي.",
  "ppl-managing-conflict":
    "يشرح نموذج توماس-كيلمان لاستراتيجيات حل النزاع الخمس، ومصادر النزاع في فرق المشاريع، والذكاء العاطفي في إدارة المواقف الحرجة.",
  "ppl-coaching-mentoring":
    "يغطي التدريب والإرشاد بنموذج GROW وملاحظات SBI والقيادة الخادمة في تطوير أعضاء الفريق ورفع الأداء الفردي والجماعي بمثال تطبيقي.",
  "ppl-building-shared-vision":
    "يقدم بناء رؤية المشروع المشتركة وميثاق الفريق والسلامة النفسية كأسس للأداء العالي في بيئات المشاريع الرشيقة والتنبؤية.",
  // PMP — Process
  "prc-schedule-management":
    "يغطي إدارة الجدول من هيكل تقسيم العمل إلى المسار الحرج وتقدير PERT الثلاثي والفواصل وضغط الجدول بالتسريع والتعجيل بمثال محلول.",
  "prc-cost-management-evm":
    "يقدم إدارة القيمة المكتسبة كاملة: القيمة المخططة والمكتسبة والتكلفة الفعلية ومؤشرات الأداء والتنبؤ النهائي مع مثال حسابي شامل.",
  "prc-risk-management":
    "يغطي دورة إدارة المخاطر من السجل والتحليل النوعي إلى التحليل الكمي بالقيمة النقدية المتوقعة وأشجار القرار ومحاكاة مونتي كارلو واستراتيجيات الاستجابة.",
  "prc-quality-integration-management":
    "يشرح إدارة الجودة والتكامل: التخطيط والضمان والضبط بالأدوات السبع وضبط التغيير والتكوين وميثاق المشروع والإغلاق المنظم.",
  // PMP — Business Environment
  "be-strategic-alignment":
    "يغطي التوافق الاستراتيجي واختيار المشاريع بالقيمة الحالية الصافية ومعدل العائد الداخلي وفترة الاسترداد ومواءمة المحفظة ومؤشرات الأداء المتوازن.",
  "be-compliance-standards":
    "يشرح الامتثال للوائح والمعايير: تحليل الفجوة وفق ISO 45001 والمعايير البيئية والاجتماعية والحوكمة وخصوصية البيانات والصحة والسلامة المهنية.",
  "be-business-value-benefits":
    "يغطي قيمة الأعمال وتحقيق الفوائد: دورة إدارة الفوائد وتتبع القيمة وتحليل العائد وتكلفة الملكية بعد تسليم المشروع.",
  // Six Sigma — Define
  "d-project-charter-ctq":
    "يغطي ميثاق مشروع التحسين وشجرة خصائص الجودة الحرجة لترجمة صوت العميل إلى مواصفات قابلة للقياس وحدود المشروع وحساب منفعته.",
  "d-voc-sipoc":
    "يشرح صوت العميل وخرائط المورد-المدخل-العملية-المخرج-العميل وترجمة مرحلة التعريف إلى القياس وتكلفة الجودة الرديئة بأمثلة عملية.",
  "d-stakeholder-scope":
    "يغطي تحليل أصحاب المصلحة ومصفوفة المسؤوليات وضبط النطاق وإدارة التغيير في مرحلة التعريف من مشاريع التحسين.",
  // Six Sigma — Analyze
  "ss-process-capability":
    "يقدم قدرة العملية بمؤشراتها ومستوى سيجما وحساب العيوب لكل مليون فرصة مع مثال تفريز CNC محلول وتفسير الفرق بين المدى القصير والطويل.",
  "ss-hypothesis-testing":
    "يغطي اختبار الفرضيات الصفرية والبديلة وقيمة الاحتمال ومستوى المعنوية واختبارات t ومربع كاي مع اختيار الاختبار الصحيح لكل مقارنة.",
  "ss-regression-correlation":
    "يشرح الانحدار الخطي والارتباط بمعامل بيرسون ونموذج الانحدار ومعامل التحديد وتحليل البواقي للتحقق من افتراضات النموذج.",
  // Six Sigma — Improve
  "ss-design-of-experiments":
    "يقدم تصميم التجارب بالتصاميم العاملية الكاملة وتحليل التباين لاكتشاف العوامل المؤثرة وتفاعلاتها بأقل عدد من التجارب.",
  "ss-response-surface-methods":
    "يغطي منهجية سطح الاستجابة بالتصاميم المركزية المركبة وطريقة الصعود الأكثر انحداراً للوصول إلى أمثلية العملية وتحسين متانتها.",
  "ss-poka-yoke-mistake-proofing":
    "يشرح منع الأخطاء وفق شينغو: الأنواع الثلاثة لضبط الجودة وجيدوكا وأمثلة صناعية لمنع الخلط والأخطاء قبل حدوثها.",
  // Six Sigma — Control
  "c-spc-charts":
    "يغطي الضبط الإحصائي للعمليات بخرائط شيوهارت وقواعد التشغيل والمجموعات الجزئية العقلانية واختيار الخريطة المناسبة لنوع البيانات.",
  "c-control-plan-sop":
    "يقدم خطة الضبط وإجراءات التشغيل القياسية والعمل القياسي وخطة الاستجابة لتثبيت مكاسب التحسين ومنع التراجع إلى السلوك القديم.",
  "c-continuous-improvement-visual":
    "يغطي ثقافة الاستدامة بدورتا PDCA وSDCA والكايزن والفرز الخمس ولوحات كانبان والأندون واجتماعات الفرق المتدرجة.",
};

/** Arabic fallback template (deterministic, used only if a slug lacks an authored summary). */
function fallbackSummaryAr(certAr, domainAr, titleAr) {
  return `يتعمق هذا الدرس في «${titleAr}» ضمن محور ${domainAr} لشهادة ${certAr}: شرح علمي وافٍ، ومعادلات، ومثال محلول، وأخطاء شائعة، ونصائح امتحانية، ودراسة حالة صناعية.`;
}

const CERT_AR = { cmrp: "CMRP", cama: "CAMA", cre: "CRE", pmp: "PMP", "six-sigma": "Six Sigma" };

// ─────────────────────────── text utilities ───────────────────────────

const PLACEHOLDER_PATTERN = /TODO|Lorem|قريباً|قريبا|\.\.\.باقي|XXX/;
const TS_LEAK_PATTERN = /export\s+const|import\s+\{|Prisma|db\.|RefLesson|RefQuestion|knowledgeObject/;

/**
 * Converts staging prose into canonical block-safe text:
 *  - money `$185` → `USD 185` (any `$` breaks the KaTeX inline-math contract);
 *  - strips markdown bold/italic markers and stray headers;
 *  - collapses whitespace while keeping paragraph breaks.
 */
function sanitizeText(raw) {
  let text = String(raw ?? "");
  if (text === "NOT_APPLICABLE") return "";
  text = text.replace(/US\$\s?(\d)/g, "USD $1");
  text = text.replace(/\$\s?(\d)/g, "USD $1");
  text = text.replace(/\$/g, "");
  text = text.replace(/\*\*/g, "");
  text = text.replace(/\*/g, "");
  text = text.replace(/(^|\n)#{1,6}\s+/g, "$1");
  text = text.replace(/\u00a0/g, " ");
  text = text.replace(/[ \t]+/g, " ");
  text = text.replace(/\n{3,}/g, "\n\n");
  return text.trim();
}

/** Detects bullet lines: `- item`, `* item`, `• item`, `1. item` / `1) item`. */
const BULLET_PATTERN = /^\s*(?:[-•*]\s+|\d+[.)]\s+)/;

function looksLikeBullet(text) {
  return BULLET_PATTERN.test(text);
}

/** Splits a staging section into clean list items (bullet lines only). */
function splitBulletItems(raw) {
  const lines = String(raw ?? "").split("\n");
  const items = [];
  let buffer = "";
  for (const line of lines) {
    if (BULLET_PATTERN.test(line)) {
      if (buffer.trim()) items.push(buffer.trim());
      buffer = line.replace(BULLET_PATTERN, "");
    } else if (line.trim() === "") {
      if (buffer.trim()) items.push(buffer.trim());
      buffer = "";
    } else {
      buffer += ` ${line.trim()}`;
    }
  }
  if (buffer.trim()) items.push(buffer.trim());
  return items.map(sanitizeText).filter((item) => item.length > 0);
}

function isNumberedList(raw) {
  return /^\s*\d+[.)]\s+/.test(String(raw ?? "").split("\n").find((line) => line.trim()) ?? "");
}

/** Splits prose into paragraphs on blank lines (schema-safe: ≥1 char each). */
function splitParagraphs(raw) {
  return String(raw ?? "")
    .split(/\n{2,}/)
    .map((part) => sanitizeText(part))
    .filter((part) => part.length > 0);
}

const LATEX_TEXT_ESCAPES = {
  "\\": "\\textbackslash ",
  "{": "\\{",
  "}": "\\}",
  "%": "\\%",
  "&": "\\&",
  "#": "\\#",
  "_": "\\_",
  "$": "\\$",
  "^": "\\textasciicircum ",
  "~": "\\textasciitilde ",
};

function escapeLatexText(text) {
  let out = "";
  for (const character of text) {
    out += LATEX_TEXT_ESCAPES[character] ?? character;
  }
  // Strip combining diacritics (σ̂ → σ) — KaTeX text mode renders the base letter.
  return out.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * Converts one plain-text formula line into pure LaTeX (no `$` delimiters,
 * balanced braces). Simple `X = A / B` shapes become real `\frac` fractions;
 * everything else falls back to safe text-mode LaTeX.
 */
function toLatex(raw) {
  let line = String(raw ?? "").replace(/^[-•*]\s*/, "").replace(/\*\*(.+?)\*\*/g, "$1").trim();
  if (line.length === 0) return null;
  if (line.length > 200) return null;
  // Split a trailing parenthetical into the note.
  const parenIndex = line.lastIndexOf(" (");
  let note;
  if (parenIndex > 0 && line.endsWith(")")) {
    note = line.slice(parenIndex + 2, -1).trim();
    line = line.slice(0, parenIndex).trim();
  }
  const eqIndex = line.indexOf("=");
  const colonIndex = line.indexOf(":");
  if (eqIndex <= 0 || (colonIndex >= 0 && colonIndex < eqIndex)) return null;
  const lhs = line.slice(0, eqIndex).trim();
  const rhs = line.slice(eqIndex + 1).trim();
  if (!lhs || !rhs) return null;
  let latex = `\\text{${escapeLatexText(lhs)}} = `;
  const fraction = rhs.match(/^([^()=]+?)\s*\/\s*([^()=]+?)$/);
  if (fraction) {
    latex += `\\frac{\\text{${escapeLatexText(fraction[1].trim())}}}{\\text{${escapeLatexText(fraction[2].trim())}}}`;
  } else {
    latex += `\\text{${escapeLatexText(rhs)}}`;
  }
  return { latex, note: note ? sanitizeText(note) : undefined };
}

/** Extracts formula candidates from keyFormulas / formula_calculation sections. */
function extractFormulas(lesson) {
  const out = [];
  const seen = new Set();
  const candidates = [];
  if (lesson.keyFormulas) {
    for (const line of String(lesson.keyFormulas).split("\n")) {
      const cleaned = line.replace(/^[-•*]\s*/, "").trim();
      if (cleaned) candidates.push(cleaned);
    }
  }
  const section = lesson.sections?.formula_calculation;
  if (section && section !== "NOT_APPLICABLE") {
    for (const line of String(section).split("\n")) {
      const cleaned = line.replace(/^[-•*]\s*/, "").trim();
      if (!cleaned) continue;
      if (/^(Variables|Formulas|Constants|Assumptions|Notes)\b/i.test(cleaned)) continue;
      if (cleaned.startsWith("Where ") || cleaned.startsWith("Interpretation:")) continue;
      candidates.push(cleaned);
    }
  }
  for (const candidate of candidates) {
    const converted = toLatex(candidate);
    if (!converted) continue;
    const key = converted.latex;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(converted);
    if (out.length >= 6) break;
  }
  return out;
}

/**
 * Parses a staging `worked_example` section (bold-labeled segments) into a
 * canonical worked-example block. Returns null when the structure is not
 * parseable — the caller then falls back to plain paragraph blocks.
 */
function parseWorkedExample(lesson) {
  const raw = lesson.sections?.worked_example;
  if (!raw || raw === "NOT_APPLICABLE" || raw.length < 120) return null;
  const segments = [];
  const segmentPattern = /\*\*(.+?)\*\*([\s\S]*?)(?=\*\*|$)/g;
  let match;
  while ((match = segmentPattern.exec(raw)) !== null) {
    segments.push({ label: match[1].trim(), body: match[2].trim() });
  }
  if (segments.length < 2) return null;
  const first = segments[0];
  const title =
    sanitizeText(first.label.replace(/^(Problem|Scenario|Exercise|Case|Example|Worked example)[.:]?\s*/i, "")) ||
    sanitizeText(lesson.titleAr ?? lesson.title ?? "مثال محلول");
  const givenSegment = segments.find((segment) => /^(Given|Data|Inputs|Situation)/i.test(segment.label)) ?? first;
  const given = givenSegment.body
    .split(/[\n;]+/)
    .map((part) => sanitizeText(part))
    .filter((part) => part.length > 0)
    .slice(0, 8);
  if (given.length === 0) given.push(sanitizeText(givenSegment.body).slice(0, 400));
  const stepSegments = segments.filter((segment) => /^(Step|Phase|Pass|Stage)\b/i.test(segment.label));
  const rawSteps = stepSegments.length > 0 ? stepSegments : segments.slice(1, -1);
  const steps = rawSteps
    .map((segment) => ({ label: sanitizeText(segment.label), detail: sanitizeText(segment.body) }))
    .filter((step) => step.label.length > 0 && step.detail.length > 0)
    .slice(0, 12)
    .map((step) => (step.detail.length > 1200 ? { ...step, detail: `${step.detail.slice(0, 1200)}…` } : step));
  const resultSegment = segments[segments.length - 1];
  const result = sanitizeText(resultSegment.body) || sanitizeText(resultSegment.label);
  if (!title || given.length === 0 || steps.length === 0 || !result) return null;
  return { type: "worked-example", title, given, steps, result };
}

// ─────────────────────────── block builder ───────────────────────────

function pushList(arr, items, ordered, minItems = 2) {
  const clean = items.filter((item) => item.length > 0);
  if (clean.length >= minItems) {
    arr.push(ordered ? { type: "list", items: clean, ordered: true } : { type: "list", items: clean });
    return true;
  }
  return false;
}

function pushKeyPoints(arr, items) {
  const clean = items.filter((item) => item.length > 0);
  if (clean.length >= 3) {
    arr.push({ type: "key-points", items: clean });
    return true;
  }
  return pushList(arr, clean, false);
}

/** Text-or-structured emitter: bullets → list, prose → paragraphs. */
function pushSection(arr, raw, ordered = false) {
  const text = sanitizeText(raw);
  if (!text) return false;
  if (looksLikeBullet(text)) {
    const items = splitBulletItems(raw);
    if (items.length >= 2) return pushList(arr, items, ordered || isNumberedList(raw));
    arr.push({ type: "paragraph", text });
    return true;
  }
  const paragraphs = splitParagraphs(raw);
  if (paragraphs.length === 0) return false;
  for (const paragraph of paragraphs) arr.push({ type: "paragraph", text: paragraph });
  return true;
}

/**
 * Builds the canonical lesson blocks for one staging lesson, following the
 * Arabic-first reading order used by the existing authored packs.
 */
function buildBlocks(lesson) {
  const blocks = [];
  const sections = lesson.sections ?? {};
  const arLabel = AR_SECTION_LABELS;
  const heading = (label) => blocks.push({ type: "heading", text: label, level: 3 });

  blocks.push({ type: "heading", text: sanitizeText(lesson.titleAr ?? lesson.title), level: 2 });

  const intro = sanitizeText(lesson.conceptIntroduction);
  if (intro.length >= 40) blocks.push({ type: "paragraph", text: intro });

  if (sections.learning_objectives && sections.learning_objectives !== "NOT_APPLICABLE") {
    heading(arLabel.learning_objectives);
    pushSection(blocks, sections.learning_objectives);
  }
  if (sections.prerequisites && sections.prerequisites !== "NOT_APPLICABLE") {
    heading(arLabel.prerequisites);
    pushSection(blocks, sections.prerequisites);
  }
  if (sections.introduction && sections.introduction !== "NOT_APPLICABLE") {
    heading(arLabel.introduction);
    pushSection(blocks, sections.introduction);
  }
  if (sections.detailed_explanation && sections.detailed_explanation !== "NOT_APPLICABLE") {
    heading(arLabel.detailed_explanation);
    pushSection(blocks, sections.detailed_explanation);
  }
  if (sections.terminology && sections.terminology !== "NOT_APPLICABLE") {
    heading(arLabel.terminology);
    if (!pushSection(blocks, sections.terminology)) blocks.pop();
  }
  if (sections.core_principles && sections.core_principles !== "NOT_APPLICABLE") {
    heading(arLabel.core_principles);
    if (!pushKeyPoints(blocks, splitBulletItems(sections.core_principles))) blocks.pop();
  }
  if (sections.components && sections.components !== "NOT_APPLICABLE") {
    heading(arLabel.components);
    if (!pushSection(blocks, sections.components)) blocks.pop();
  }
  if (sections.process && sections.process !== "NOT_APPLICABLE") {
    heading(arLabel.process);
    if (!pushSection(blocks, sections.process, true)) blocks.pop();
  }
  const formulas = extractFormulas(lesson);
  if (formulas.length > 0) {
    heading(arLabel.formula_calculation);
    for (const formula of formulas) {
      blocks.push({ type: "formula", latex: formula.latex, ...(formula.note ? { note: formula.note } : {}) });
    }
  }
  const workedExample = parseWorkedExample(lesson);
  if (workedExample) {
    blocks.push(workedExample);
  } else if (sections.worked_example && sections.worked_example !== "NOT_APPLICABLE") {
    heading(arLabel.worked_example ?? "مثال محلول");
    pushSection(blocks, sections.worked_example);
  }
  if (sections.industrial_example && sections.industrial_example !== "NOT_APPLICABLE") {
    heading(arLabel.industrial_example);
    pushSection(blocks, sections.industrial_example);
  }
  if (sections.case_study && sections.case_study !== "NOT_APPLICABLE") {
    blocks.push({ type: "callout", variant: "info", title: arLabel.case_study, text: sanitizeText(sections.case_study) });
  }
  if (sections.visual_explanation && sections.visual_explanation !== "NOT_APPLICABLE") {
    heading(arLabel.visual_explanation);
    pushSection(blocks, sections.visual_explanation);
  }
  if (sections.simulation_opportunity && sections.simulation_opportunity !== "NOT_APPLICABLE") {
    blocks.push({ type: "callout", variant: "tip", title: arLabel.simulation_opportunity, text: sanitizeText(sections.simulation_opportunity) });
  }
  if (sections.common_mistakes && sections.common_mistakes !== "NOT_APPLICABLE") {
    heading(arLabel.common_mistakes);
    if (!pushSection(blocks, sections.common_mistakes)) blocks.pop();
  }
  if (sections.limitations && sections.limitations !== "NOT_APPLICABLE") {
    heading(arLabel.limitations);
    pushSection(blocks, sections.limitations);
  }
  if (sections.comparison && sections.comparison !== "NOT_APPLICABLE") {
    heading(arLabel.comparison);
    pushSection(blocks, sections.comparison);
  }
  if (sections.practical_application && sections.practical_application !== "NOT_APPLICABLE") {
    heading(arLabel.practical_application);
    pushSection(blocks, sections.practical_application);
  }
  if (sections.decision_scenario && sections.decision_scenario !== "NOT_APPLICABLE") {
    heading(arLabel.decision_scenario);
    pushSection(blocks, sections.decision_scenario);
  }
  if (sections.practice_questions && sections.practice_questions !== "NOT_APPLICABLE") {
    heading(arLabel.practice_questions);
    if (!pushSection(blocks, sections.practice_questions)) blocks.pop();
  }
  const mistakes = sections.common_mistakes ? splitBulletItems(sections.common_mistakes) : [];
  if (sections.certification_questions && sections.certification_questions !== "NOT_APPLICABLE") {
    blocks.push({
      type: "exam-tip",
      title: arLabel.certification_questions,
      tip: sanitizeText(sections.certification_questions),
      ...(mistakes.length > 0 ? { commonMistake: mistakes[0] } : {}),
    });
  }
  if (sections.key_takeaways && sections.key_takeaways !== "NOT_APPLICABLE") {
    heading(arLabel.key_takeaways);
    if (!pushKeyPoints(blocks, splitBulletItems(sections.key_takeaways))) blocks.pop();
  }
  if (sections.summary && sections.summary !== "NOT_APPLICABLE") {
    heading(arLabel.summary);
    const summaryBlocksBefore = blocks.length;
    pushSection(blocks, sections.summary);
    if (blocks.length === summaryBlocksBefore) blocks.pop();
  }

  // Schema guard: drop a trailing heading left without a following block.
  while (blocks.length > 0 && blocks[blocks.length - 1].type === "heading") blocks.pop();
  return blocks;
}

// ─────────────────────────── question builder ───────────────────────────

const DIFFICULTY_MAP = { Easy: "foundation", Medium: "exam", Hard: "hard" };

function composeExplanation(question) {
  const whyCorrect = sanitizeText(question.whyCorrect ?? "");
  const whyOthersWrong = (question.whyOthersWrong ?? [])
    .map((entry) => sanitizeText(entry))
    .filter((entry) => entry.length > 0);
  const parts = [
    sanitizeText(question.explanation ?? ""),
    whyCorrect ? `لماذا الإجابة الصحيحة: ${whyCorrect}` : "",
    whyOthersWrong.length > 0
      ? `لماذا الخيارات الأخرى خاطئة: ${whyOthersWrong.map((entry, index) => `(${index + 1}) ${entry}`).join(" ")}`
      : "",
  ];
  return parts.filter((part) => part.length > 0).join("\n\n");
}

function composeReference(cert, pillarTitleEn, competencyName, sources) {
  const competency = competencyName ?? "General";
  const sourceTitle = sources?.[0]?.title ?? CERT_BOK[cert];
  if (cert === "cmrp") {
    return `SMRP Body of Knowledge — ${pillarTitleEn} pillar: ${competency} | ${sourceTitle}`;
  }
  return `${CERT_BOK[cert]} — ${competency} | ${sourceTitle}`;
}

/**
 * Converts staging questions to the canonical MCQ contract. TrueFalse staging
 * questions (2 options) are dropped honestly — the canonical contract demands
 * exactly 4 options and fabricating distractors would be dishonest content.
 */
function buildQuestions(lesson, cert, pillarTitleEn, sources) {
  const out = [];
  for (const question of lesson.questions ?? []) {
    if (question.type !== "MultipleChoice") continue;
    const textAr = sanitizeText(question.stem);
    if (textAr.length < 20) continue;
    const options = (question.options ?? []).map((option) => sanitizeText(option.text));
    if (options.length !== 4 || options.some((option) => option.length === 0)) continue;
    const correctIndex = (question.options ?? []).findIndex((option) => option.isCorrect);
    if (correctIndex < 0) continue;
    const explanationAr = composeExplanation(question);
    if (explanationAr.length < 60) continue;
    const competencyName = question.competencyName ?? lesson.competencyName;
    out.push({
      textAr,
      options,
      correctIndex,
      explanationAr,
      reference: composeReference(cert, pillarTitleEn, competencyName, sources),
      difficulty: DIFFICULTY_MAP[question.difficulty] ?? "exam",
    });
  }
  return out;
}

// ─────────────────────────── staging extraction ───────────────────────────

/** Transpiles one staging TS data module to CommonJS and evaluates it safely. */
function parseStagingFile(filePath) {
  const source = fs.readFileSync(filePath, "utf8");
  const cleaned = source.replace(/^import\s.*$/gm, "");
  const constNames = [
    ...new Set([...cleaned.matchAll(/const\s+([A-Z0-9_]*_LESSONS)\s*[:=]/g)].map((entry) => entry[1])),
  ];
  const transpiled = ts.transpileModule(cleaned, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    fileName: filePath,
  });
  const epilogue = constNames
    .map(
      (name) =>
        `try{module.exports.__all.push(typeof ${name} !== "undefined" ? ${name} : module.exports.${name});}catch(error){}`,
    )
    .join("");
  const moduleShell = { exports: { __all: [] } };
  const run = new Function("exports", "module", "require", `${transpiled.outputText}\nmodule.exports.__all=[];\n${epilogue}`);
  run(moduleShell.exports, moduleShell, () => {
    throw new Error(`staging module must not resolve runtime requires: ${filePath}`);
  });
  const lessons = moduleShell.exports.__all.flat();
  const sourcesKey = Object.keys(moduleShell.exports).find((key) => key.endsWith("_SOURCES") && Array.isArray(moduleShell.exports[key]));
  return { lessons, sources: sourcesKey ? moduleShell.exports[sourcesKey] : [] };
}

function parseStagingCorpus() {
  const corpus = { lessons: [], byCert: {} };
  for (const [cert, files] of Object.entries(CERT_SOURCES)) {
    corpus.byCert[cert] = [];
    for (const file of files) {
      const filePath = path.join(STAGING_DIR, file);
      if (!fs.existsSync(filePath)) throw new Error(`missing staging source: ${file}`);
      const { lessons, sources } = parseStagingFile(filePath);
      for (const lesson of lessons) {
        corpus.lessons.push(lesson);
        corpus.byCert[cert].push({ file, lesson, sources });
      }
    }
  }
  return corpus;
}

// ─────────────────────────── canonical content builders ───────────────────────────

function buildCanonicalLesson(entry, cert) {
  const lesson = entry.lesson;
  const slug = String(lesson.slug ?? "");
  if (!/^[a-z0-9-]+$/.test(slug) || slug.length < 3) {
    throw new Error(`invalid staging lesson slug "${slug}" (${entry.file})`);
  }
  const titleAr = sanitizeText(lesson.titleAr) || sanitizeText(lesson.title);
  const titleEn = sanitizeText(lesson.title) || sanitizeText(lesson.titleAr);
  const summaryAr =
    AR_LESSON_SUMMARIES[slug] ?? fallbackSummaryAr(CERT_AR[cert], entry.file.replace(/\.ts$/, ""), titleAr);
  const blocks = buildBlocks(lesson);
  if (blocks.length < 5) {
    throw new Error(`lesson ${slug} produced only ${blocks.length} blocks`);
  }
  const estimatedMinutes = Math.min(240, Math.max(20, Math.round(Number(lesson.durationMin ?? 30))));
  const canonical = { slug, titleAr, titleEn, estimatedMinutes, summaryAr, blocks };
  const parsed = multiCertLessonSchema.safeParse(canonical);
  if (!parsed.success) {
    throw new Error(`lesson ${slug} failed canonical lesson schema: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  }
  return canonical;
}

// ─────────────────────────── pack merging ───────────────────────────

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), "utf8"));
}

function writeJsonPreservingTrailingNewline(relativePath, data) {
  const absolutePath = path.join(ROOT, relativePath);
  const hadTrailingNewline = fs.existsSync(absolutePath)
    ? fs.readFileSync(absolutePath, "utf8").endsWith("\n")
    : false;
  const json = `${JSON.stringify(data, null, 2)}\n`;
  fs.writeFileSync(absolutePath, hadTrailingNewline ? json : json.trimEnd());
}

function assertNoLeaks(data, label) {
  const raw = JSON.stringify(data);
  if (TS_LEAK_PATTERN.test(raw)) {
    throw new Error(`raw TypeScript/DB syntax leak detected in ${label}`);
  }
  if (PLACEHOLDER_PATTERN.test(raw)) {
    throw new Error(`placeholder text detected in ${label}`);
  }
}

function mergeMultiCertPack(cert, entries, report) {
  const packDir = path.join(CONTENT_DIR, cert);
  const modulesFile = JSON.parse(fs.readFileSync(path.join(packDir, "modules.json"), "utf8"));
  const examBank = JSON.parse(fs.readFileSync(path.join(packDir, "exam-bank.json"), "utf8"));
  const manifest = JSON.parse(fs.readFileSync(path.join(packDir, "manifest.json"), "utf8"));
  const studyAids = JSON.parse(fs.readFileSync(path.join(packDir, "study-aids.json"), "utf8"));

  const before = {
    modules: modulesFile.modules.length,
    lessons: modulesFile.modules.reduce((sum, moduleEntry) => sum + moduleEntry.lessons.length, 0),
    questions: examBank.questions.length,
    blocks: modulesFile.modules.reduce(
      (sum, moduleEntry) => sum + moduleEntry.lessons.reduce((inner, lesson) => inner + lesson.blocks.length, 0),
      0,
    ),
  };

  const existingSlugs = new Set(modulesFile.modules.flatMap((moduleEntry) => moduleEntry.lessons.map((lesson) => lesson.slug)));
  const existingTexts = new Set(examBank.questions.map((question) => question.textAr));
  const existingIds = new Set(examBank.questions.map((question) => question.id));
  const existingStagingTexts = new Set();

  const prefix = CERT_QUESTION_ID_PREFIX[cert];
  let questionCounter = 0;
  let addedLessons = 0;
  let addedQuestions = 0;
  let addedBlocks = 0;
  let droppedTf = 0;
  let droppedDupes = 0;

  for (const entry of entries) {
    const lesson = entry.lesson;
    droppedTf += (lesson.questions ?? []).filter((question) => question.type !== "MultipleChoice").length;
    if (existingSlugs.has(lesson.slug)) {
      droppedDupes += 1;
      continue;
    }
    const moduleSlug = LESSON_TO_MODULE[lesson.slug];
    if (!moduleSlug) {
      throw new Error(`no canonical module mapping for staging lesson "${lesson.slug}" (${entry.file})`);
    }
    const moduleEntry = modulesFile.modules.find((module) => module.slug === moduleSlug);
    if (!moduleEntry) {
      throw new Error(`canonical module "${moduleSlug}" not found in ${cert}/modules.json`);
    }
    const canonicalLesson = buildCanonicalLesson(entry, cert);
    existingSlugs.add(lesson.slug);
    moduleEntry.lessons.push(canonicalLesson);
    addedLessons += 1;
    addedBlocks += canonicalLesson.blocks.length;

    for (const question of buildQuestions(lesson, cert, moduleEntry.titleEn, entry.sources)) {
      if (existingTexts.has(question.textAr) || existingStagingTexts.has(question.textAr)) {
        droppedDupes += 1;
        continue;
      }
      existingStagingTexts.add(question.textAr);
      let id = `${prefix}-hv-${String(questionCounter + 1).padStart(3, "0")}`;
      while (existingIds.has(id)) {
        questionCounter += 1;
        id = `${prefix}-hv-${String(questionCounter + 1).padStart(3, "0")}`;
      }
      questionCounter += 1;
      existingIds.add(id);
      existingTexts.add(question.textAr);
      examBank.questions.push({
        id,
        moduleSlug,
        difficulty: question.difficulty,
        textAr: question.textAr,
        options: question.options,
        correctIndex: question.correctIndex,
        explanationAr: question.explanationAr,
        reference: question.reference,
      });
      addedQuestions += 1;
    }
  }

  const after = {
    modules: modulesFile.modules.length,
    lessons: modulesFile.modules.reduce((sum, moduleEntry) => sum + moduleEntry.lessons.length, 0),
    questions: examBank.questions.length,
    blocks: modulesFile.modules.reduce(
      (sum, moduleEntry) => sum + moduleEntry.lessons.reduce((inner, lesson) => inner + lesson.blocks.length, 0),
      0,
    ),
  };

  // ── canonical validation (exact runtime contracts) ──
  const parsedModules = multiCertModulesSchema.safeParse(modulesFile);
  if (!parsedModules.success) {
    throw new Error(`${cert}/modules.json failed multiCertModulesSchema: ${parsedModules.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  }
  const parsedExam = multiCertExamBankSchema.safeParse(examBank);
  if (!parsedExam.success) {
    throw new Error(`${cert}/exam-bank.json failed multiCertExamBankSchema: ${parsedExam.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  }
  const parsedManifest = multiCertManifestSchema.safeParse(manifest);
  if (!parsedManifest.success) {
    throw new Error(`${cert}/manifest.json failed multiCertManifestSchema: ${parsedManifest.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  }
  const parsedAids = multiCertStudyAidsSchema.safeParse(studyAids);
  if (!parsedAids.success) {
    throw new Error(`${cert}/study-aids.json failed multiCertStudyAidsSchema: ${parsedAids.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  }

  // ── cross-file invariants (mirrors validatePackInvariants) ──
  const errors = [];
  if (manifest.slug !== cert) errors.push(`manifest slug mismatch: ${manifest.slug} !== ${cert}`);
  const moduleSlugs = new Set(modulesFile.modules.map((module) => module.slug));
  if (moduleSlugs.size !== modulesFile.modules.length) errors.push("duplicate module slugs");
  const packLessonSlugs = modulesFile.modules.flatMap((module) => module.lessons.map((lesson) => lesson.slug));
  if (new Set(packLessonSlugs).size !== packLessonSlugs.length) errors.push("duplicate lesson slugs in pack");
  const packQuestionIds = examBank.questions.map((question) => question.id);
  if (new Set(packQuestionIds).size !== packQuestionIds.length) errors.push("duplicate question ids in pack");
  const packQuestionTexts = examBank.questions.map((question) => question.textAr);
  if (new Set(packQuestionTexts).size !== packQuestionTexts.length) errors.push("duplicate question texts in pack");
  for (const question of examBank.questions) {
    if (!moduleSlugs.has(question.moduleSlug)) errors.push(`question ${question.id} references unknown moduleSlug ${question.moduleSlug}`);
  }
  if (errors.length > 0) {
    throw new Error(`${cert} pack invariants violated:\n- ${errors.join("\n- ")}`);
  }
  assertNoLeaks({ modulesFile, examBank }, cert);

  report.push({ cert, before, after, addedLessons, addedQuestions, addedBlocks, droppedTf, droppedDupes });

  if (!DRY_RUN) {
    writeJsonPreservingTrailingNewline(`content/certifications/${cert}/modules.json`, modulesFile);
    writeJsonPreservingTrailingNewline(`content/certifications/${cert}/exam-bank.json`, examBank);
  }
}

function mergeCmrpPillars(entries, report) {
  const pillarFiles = [...new Set(entries.map((entry) => CMRP_FILE_TO_PILLAR[entry.file]))];
  const pillars = [];
  const before = { lessons: 0, questions: 0, blocks: 0 };
  const after = { lessons: 0, questions: 0, blocks: 0 };
  let addedLessons = 0;
  let addedQuestions = 0;
  let addedBlocks = 0;
  let droppedTf = 0;
  let droppedDupes = 0;
  const existingSlugs = new Set();
  const existingTexts = new Set();

  for (const pillarFile of pillarFiles) {
    const relativePath = `content/certifications/cmrp/${pillarFile}`;
    const pillar = JSON.parse(fs.readFileSync(path.join(ROOT, relativePath), "utf8"));
    before.lessons += pillar.lessons.length;
    before.questions += pillar.questions.length;
    before.blocks += pillar.lessons.reduce((sum, lesson) => sum + lesson.blocks.length, 0);
    for (const lesson of pillar.lessons) existingSlugs.add(lesson.slug);
    for (const question of pillar.questions) existingTexts.add(question.textAr);
    pillars.push({ relativePath, pillar, file: pillarFile });
  }

  for (const entry of entries) {
    const pillarFile = CMRP_FILE_TO_PILLAR[entry.file];
    if (!pillarFile) throw new Error(`no CMRP pillar mapping for ${entry.file}`);
    const lesson = entry.lesson;
    droppedTf += (lesson.questions ?? []).filter((question) => question.type !== "MultipleChoice").length;
    if (existingSlugs.has(lesson.slug)) {
      droppedDupes += 1;
      continue;
    }
    const canonicalLesson = buildCanonicalLesson(entry, "cmrp");
    existingSlugs.add(lesson.slug);
    const target = pillars.find((item) => item.file === pillarFile);
    target.pillar.lessons.push(canonicalLesson);
    addedLessons += 1;
    addedBlocks += canonicalLesson.blocks.length;
    const pillarTitleEn = target.pillar.pillar.titleEn;
    for (const question of buildQuestions(lesson, "cmrp", pillarTitleEn, entry.sources)) {
      if (existingTexts.has(question.textAr)) {
        droppedDupes += 1;
        continue;
      }
      existingTexts.add(question.textAr);
      target.pillar.questions.push({
        textAr: question.textAr,
        options: question.options,
        correctIndex: question.correctIndex,
        explanationAr: question.explanationAr,
        reference: question.reference,
      });
      addedQuestions += 1;
    }
  }

  for (const item of pillars) {
    after.lessons += item.pillar.lessons.length;
    after.questions += item.pillar.questions.length;
    after.blocks += item.pillar.lessons.reduce((sum, lesson) => sum + lesson.blocks.length, 0);
    const parsed = pillarContentSchema.safeParse(item.pillar);
    if (!parsed.success) {
      throw new Error(`${item.relativePath} failed pillarContentSchema: ${parsed.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
    }
  }

  // Canonical cross-pillar invariants with the seed-loader minimums.
  validateContentInvariants(
    pillars.map((item) => item.pillar),
    { minLessonsPerPillar: 2, minQuestionsPerPillar: 6 },
  );
  assertNoLeaks(pillars.map((item) => item.pillar), "cmrp pillars");

  report.push({ cert: "cmrp", before, after, addedLessons, addedQuestions, addedBlocks, droppedTf, droppedDupes });

  if (!DRY_RUN) {
    for (const item of pillars) {
      writeJsonPreservingTrailingNewline(item.relativePath, item.pillar);
    }
  }
}

// ─────────────────────────── global integrity gates ───────────────────────────

const ALL_PACKS = ["cama", "cre", "pmp", "six-sigma", "mlt", "crl"];

function collectGlobalLessonSlugs() {
  const slugs = [];
  for (const pack of ALL_PACKS) {
    const modulesFile = readJson(`content/certifications/${pack}/modules.json`);
    for (const moduleEntry of modulesFile.modules) {
      for (const lesson of moduleEntry.lessons) slugs.push(lesson.slug);
    }
  }
  for (const pillarFile of Object.values(CMRP_FILE_TO_PILLAR)) {
    const pillar = readJson(`content/certifications/cmrp/${pillarFile}`);
    slugs.push(...pillar.lessons.map((lesson) => lesson.slug));
  }
  return slugs;
}

function collectGlobalQuestionTexts() {
  const texts = [];
  for (const pack of ALL_PACKS) {
    const bank = readJson(`content/certifications/${pack}/exam-bank.json`);
    texts.push(...bank.questions.map((question) => question.textAr));
  }
  for (const pillarFile of Object.values(CMRP_FILE_TO_PILLAR)) {
    const pillar = readJson(`content/certifications/cmrp/${pillarFile}`);
    texts.push(...pillar.questions.map((question) => question.textAr));
  }
  return texts;
}

function countOccurrences(values) {
  const counts = new Map();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}

/**
 * Snapshot of the pre-harvest global state. The repo already ships one
 * cross-pack duplicate question text on main (cama-q02 ↔ cmrp pillar-01);
 * the harvest must not introduce NEW duplicates but must not "fix" existing
 * Arabic content either (zero unrelated diffs). Deterministic check: any text
 * or slug whose occurrence count grows after the merge fails the run.
 */
function snapshotGlobalState() {
  return {
    slugs: countOccurrences(collectGlobalLessonSlugs()),
    texts: countOccurrences(collectGlobalQuestionTexts()),
  };
}

function verifyGlobalIntegrity(snapshot) {
  const slugs = collectGlobalLessonSlugs();
  for (const slug of slugs) {
    if (!/^[a-z0-9-]+$/.test(slug)) throw new Error(`invalid lesson slug format: ${slug}`);
  }
  const slugCounts = countOccurrences(slugs);
  const newDuplicateSlugs = [...slugCounts.entries()]
    .filter(([slug, count]) => count > 1 && count > (snapshot.slugs.get(slug) ?? 0))
    .map(([slug]) => slug);
  if (newDuplicateSlugs.length > 0) {
    throw new Error(`harvest introduced duplicate lesson slugs: ${newDuplicateSlugs.join(", ")}`);
  }

  const textCounts = countOccurrences(collectGlobalQuestionTexts());
  const newDuplicateTexts = [...textCounts.entries()]
    .filter(([text, count]) => count > 1 && count > (snapshot.texts.get(text) ?? 0))
    .map(([text]) => text.slice(0, 60));
  if (newDuplicateTexts.length > 0) {
    throw new Error(`harvest introduced duplicate question texts: ${newDuplicateTexts.length}\n- ${newDuplicateTexts.join("\n- ")}`);
  }
}

// ─────────────────────────── main ───────────────────────────

function main() {
  console.log("HARVEST-CERT-DEEP — deterministic certification content harvester");
  if (DRY_RUN) console.log("(dry-run: no files will be written)");
  const corpus = parseStagingCorpus();
  const snapshot = snapshotGlobalState();
  const report = [];

  for (const cert of ["cama", "cre", "pmp", "six-sigma"]) {
    mergeMultiCertPack(cert, corpus.byCert[cert], report);
  }
  mergeCmrpPillars(corpus.byCert.cmrp, report);
  verifyGlobalIntegrity(snapshot);

  console.log("\nBefore/after per certification (lessons / questions / narrative blocks):");
  console.log(
    "cert        | before (L/Q/B)   | after (L/Q/B)     | +L  | +Q  | +B  | TF-dropped | dupes-dropped",
  );
  for (const row of report) {
    const before = `${row.before.lessons}/${row.before.questions}/${row.before.blocks}`;
    const after = `${row.after.lessons}/${row.after.questions}/${row.after.blocks}`;
    console.log(
      `${row.cert.padEnd(11)} | ${before.padEnd(16)} | ${after.padEnd(17)} | ${String(row.addedLessons).padEnd(3)} | ${String(row.addedQuestions).padEnd(3)} | ${String(row.addedBlocks).padEnd(3)} | ${String(row.droppedTf).padEnd(10)} | ${row.droppedDupes}`,
    );
  }
  const totals = report.reduce(
    (sum, row) => ({
      lessons: sum.lessons + row.addedLessons,
      questions: sum.questions + row.addedQuestions,
      blocks: sum.blocks + row.addedBlocks,
    }),
    { lessons: 0, questions: 0, blocks: 0 },
  );
  console.log(
    `\nTotals: +${totals.lessons} lessons, +${totals.questions} questions, +${totals.blocks} narrative blocks across 5 certifications.`,
  );
  console.log(DRY_RUN ? "DRY-RUN complete — nothing written." : "Harvest complete — packs validated & written.");
}

main();
