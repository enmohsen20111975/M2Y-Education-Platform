import { describe, expect, it } from "vitest";
import {
  SUBJECT_META,
  countAnswered,
  estimateLessonMinutes,
  formatScorePct,
  initialPracticeAnswers,
  schoolLessonToBlocks,
  unitCounts,
} from "@/app/school/school-ui-helpers";
import type { Lesson, SchoolUnit } from "@/domains/school/core/types";

/**
 * Unit tests for the school UI helpers (Wave W6 UI): the LessonViewer block
 * adaptation, the documented reading-time estimator and the practice
 * helpers — all pure functions consumed by the school pages.
 */

const SAMPLE_LESSON: Lesson = {
  slug: "quadratic-formula",
  titleAr: "القانون العام وحل المعادلة التربيعية",
  titleEn: "The Quadratic Formula",
  objectivesAr: [
    "استخراج جذور المعادلة التربيعية بالقانون العام.",
    "تحديد طبيعة الجذور من قيمة المميز.",
  ],
  formulasLatex: ["x = \\frac{-b \\pm \\sqrt{b^{2}-4ac}}{2a}", "\\Delta = b^{2} - 4ac"],
  workedExamples: [
    {
      problemAr: "حل المعادلة: x² − 5x + 6 = 0",
      stepsAr: ["المميز: Δ = 25 − 24 = 1.", "التطبيق: x = (5 ± 1)/2.", "الجذران: 3 و 2."],
      finalAnswerAr: "x = 3 أو x = 2",
    },
  ],
  keyNotesAr: ["إذا كان Δ < 0 فالجذران مركبان.", "تحقق من الحل بالتعويض دائماً."],
};

const SAMPLE_QUESTIONS = [
  {
    id: "alg-quad-1",
    promptAr: "حل المعادلة: 2x² − 8 = 0",
    optionsAr: ["x = ±4", "x = ±2", "x = ±√2", "x = ±8"],
    correctIndex: 1,
    explanationStepsAr: ["2x² = 8", "x² = 4", "x = ±2"],
  },
  {
    id: "alg-quad-2",
    promptAr: "مميز المعادلة x² + 4x + 4 = 0؟",
    optionsAr: ["موجب", "سالب", "صفر", "غير معرَّف"],
    correctIndex: 2,
    explanationStepsAr: ["Δ = 16 − 16 = 0"],
  },
];

const SAMPLE_UNIT: SchoolUnit = {
  slug: "quadratic-equations",
  titleAr: "المعادلات التربيعية",
  titleEn: "Quadratic Equations",
  summaryAr: "الحل العام للمعادلة التربيعية والمميز.",
  lessons: [SAMPLE_LESSON],
  practice: SAMPLE_QUESTIONS,
};

describe("SUBJECT_META — canonical subject presentation", () => {
  it("covers both school subjects with Arabic-first labels", () => {
    expect(Object.keys(SUBJECT_META).sort()).toEqual(["math", "physics"]);
    expect(SUBJECT_META.math.labelAr).toBe("الرياضيات");
    expect(SUBJECT_META.physics.labelAr).toBe("الفيزياء");
    expect(SUBJECT_META.math.labelEn).toBe("Mathematics");
    expect(SUBJECT_META.physics.labelEn).toBe("Physics");
  });
});

describe("schoolLessonToBlocks — school lesson → shared LessonViewer blocks", () => {
  const blocks = schoolLessonToBlocks(SAMPLE_LESSON);

  it("opens with an objectives heading followed by the objectives list", () => {
    expect(blocks[0]).toEqual({ type: "heading", level: 2, text: "أهداف الدرس" });
    expect(blocks[1]).toEqual({ type: "list", items: SAMPLE_LESSON.objectivesAr });
  });

  it("presents the canonical formulas as KaTeX formula blocks under a dedicated heading", () => {
    const headingIndex = blocks.findIndex((block) => block.type === "heading" && block.text === "القوانين الأساسية");
    expect(headingIndex).toBeGreaterThan(0);
    const formulaBlocks = blocks.slice(headingIndex + 1, headingIndex + 1 + SAMPLE_LESSON.formulasLatex.length);
    expect(formulaBlocks).toEqual(
      SAMPLE_LESSON.formulasLatex.map((latex) => ({ type: "formula", latex })),
    );
  });

  it("renders each worked example as heading + ordered steps + final-answer callout", () => {
    const exampleHeading = blocks.find(
      (block) => block.type === "heading" && block.text === "مثال 1: حل المعادلة: x² − 5x + 6 = 0",
    );
    expect(exampleHeading).toBeDefined();
    const headingIndex = blocks.indexOf(exampleHeading!);
    expect(blocks[headingIndex + 1]).toEqual({ type: "list", items: SAMPLE_LESSON.workedExamples[0].stepsAr, ordered: true });
    expect(blocks[headingIndex + 2]).toEqual({
      type: "callout",
      variant: "tip",
      title: "الإجابة النهائية",
      text: SAMPLE_LESSON.workedExamples[0].finalAnswerAr,
    });
  });

  it("closes with the key notes list", () => {
    const last = blocks[blocks.length - 2];
    const notesList = blocks[blocks.length - 1];
    expect(last).toEqual({ type: "heading", level: 2, text: "ملاحظات مهمة" });
    expect(notesList).toEqual({ type: "list", items: SAMPLE_LESSON.keyNotesAr });
  });

  it("keeps all source content intact (no dropped or rewritten text)", () => {
    const listTexts = blocks
      .filter((block) => block.type === "list")
      .flatMap((block) => (block.type === "list" ? block.items : []));
    const formulaTexts = blocks
      .filter((block) => block.type === "formula")
      .map((block) => (block.type === "formula" ? block.latex : ""));
    expect(listTexts).toContain("استخراج جذور المعادلة التربيعية بالقانون العام.");
    expect(formulaTexts).toContain("x = \\frac{-b \\pm \\sqrt{b^{2}-4ac}}{2a}");
    expect(listTexts).toContain("الجذران: 3 و 2.");
    expect(listTexts).toContain("تحقق من الحل بالتعويض دائماً.");
  });
});

describe("estimateLessonMinutes — deterministic, documented reading-time estimate", () => {
  it("is deterministic for identical lessons", () => {
    expect(estimateLessonMinutes(SAMPLE_LESSON)).toBe(estimateLessonMinutes(SAMPLE_LESSON));
  });

  it("floors short lessons at the 5-minute minimum instead of inventing zero", () => {
    const tiny: Lesson = {
      ...SAMPLE_LESSON,
      objectivesAr: ["هدف واحد قصير."],
      formulasLatex: ["y = x"],
      keyNotesAr: ["ملاحظة."],
      workedExamples: [],
    };
    expect(estimateLessonMinutes(tiny)).toBe(5);
  });

  it("grows with content volume and never exceeds the 90-minute ceiling", () => {
    const long: Lesson = {
      ...SAMPLE_LESSON,
      workedExamples: Array.from({ length: 20 }, (_, index) => ({
        problemAr: `مسألة طويلة رقم ${index} مع نص شرح مطول لزيادة حجم المحتوى الفعلي للدرس.`,
        stepsAr: Array.from({ length: 6 }, (_, step) => `خطوة رقم ${step} من المسألة ${index} بتفصيل إضافي كافٍ.`),
        finalAnswerAr: "إجابة نهائية مطولة لزيادة عدد الكلمات الفعلي في المحتوى.",
      })),
    };
    const minutes = estimateLessonMinutes(long);
    expect(minutes).toBeGreaterThan(estimateLessonMinutes(SAMPLE_LESSON));
    expect(minutes).toBeLessThanOrEqual(90);
  });
});

describe("practice helpers — explicit empty start, honest counting", () => {
  it("starts every practice attempt with zero pre-filled answers", () => {
    expect(initialPracticeAnswers()).toEqual({});
  });

  it("counts only real integer selections", () => {
    expect(countAnswered({ "alg-quad-1": 1 })).toBe(1);
    expect(countAnswered({ "alg-quad-1": 3, "alg-quad-2": 0 })).toBe(2);
    expect(countAnswered({})).toBe(0);
    expect(countAnswered({ "alg-quad-1": -1 })).toBe(0);
  });

  it("rounds server scores for display", () => {
    expect(formatScorePct(66.666)).toBe("67%");
    expect(formatScorePct(100)).toBe("100%");
    expect(formatScorePct(0)).toBe("0%");
  });

  it("derives unit card counts from the real unit payload", () => {
    expect(unitCounts(SAMPLE_UNIT)).toEqual({ lessons: 1, practice: 2 });
  });
});

describe("schoolLessonToBlocks — rich textbook order (HARVEST-SCHOOL-MASTER)", () => {
  const RICH_LESSON: Lesson = {
    ...SAMPLE_LESSON,
    analogyAr: "القانون العام زي آلة تعبئة آلية: تدخل المعاملات وتخرج الجذور — والمميز هو مفتاح تحديد شكل العبوة.",
    deepExplanationAr: [
      "الفقرة الأولى من الشرح المعمق تشرح اشتقاق الفكرة من إكمال المربع خطوة بخطوة.",
      "الفقرة الثانية تفسر معنى المميز Δ في تحديد طبيعة الجذور وربطها بالرسم البياني.",
    ],
    blocks: [{ type: "exam-tip", tip: "في أسئلة المميز اكتب قيم a و b و c بإشارتها الصحيحة قبل التعويض." }],
  };

  it("opens with the analogy tip callout before the objectives (rich lessons only)", () => {
    const blocks = schoolLessonToBlocks(RICH_LESSON);
    expect(blocks[0]).toEqual({
      type: "callout",
      variant: "tip",
      title: "تشبيه يقرّب الفكرة",
      text: RICH_LESSON.analogyAr,
    });
    expect(blocks[1]).toEqual({ type: "heading", level: 2, text: "أهداف الدرس" });
  });

  it("renders deep explanation paragraphs between objectives and formulas", () => {
    const blocks = schoolLessonToBlocks(RICH_LESSON);
    const deepHeading = blocks.find(
      (block) => block.type === "heading" && block.text === "شرح معمّق خطوة بخطوة",
    );
    expect(deepHeading).toBeDefined();
    const deepHeadingIndex = blocks.indexOf(deepHeading!);
    expect(blocks[deepHeadingIndex + 1]).toEqual({ type: "paragraph", text: RICH_LESSON.deepExplanationAr![0] });
    expect(blocks[deepHeadingIndex + 2]).toEqual({ type: "paragraph", text: RICH_LESSON.deepExplanationAr![1] });
    const formulasHeading = blocks.find(
      (block) => block.type === "heading" && block.text === "القوانين الأساسية",
    );
    expect(blocks.indexOf(formulasHeading!)).toBeGreaterThan(deepHeadingIndex);
  });

  it("passes optional pedagogical blocks through between formulas and worked examples", () => {
    const blocks = schoolLessonToBlocks(RICH_LESSON);
    const examTip = blocks.find((block) => block.type === "exam-tip");
    expect(examTip).toBeDefined();
    const formulasHeading = blocks.find(
      (block) => block.type === "heading" && block.text === "القوانين الأساسية",
    );
    const firstExampleHeading = blocks.find(
      (block) => block.type === "heading" && block.text!.startsWith("مثال 1"),
    );
    expect(blocks.indexOf(examTip!)).toBeGreaterThan(blocks.indexOf(formulasHeading!));
    expect(blocks.indexOf(examTip!)).toBeLessThan(blocks.indexOf(firstExampleHeading!));
  });

  it("keeps lessons without rich fields in the original order (backward compatible)", () => {
    const blocks = schoolLessonToBlocks(SAMPLE_LESSON);
    expect(blocks[0]).toEqual({ type: "heading", level: 2, text: "أهداف الدرس" });
    expect(blocks.some((block) => block.type === "callout" && block.title === "تشبيه يقرّب الفكرة")).toBe(false);
    expect(blocks.some((block) => block.type === "heading" && block.text === "شرح معمّق خطوة بخطوة")).toBe(false);
  });

  it("counts deep-explanation paragraphs toward the reading-time estimate", () => {
    expect(estimateLessonMinutes(RICH_LESSON)).toBeGreaterThanOrEqual(estimateLessonMinutes(SAMPLE_LESSON));
  });
});
