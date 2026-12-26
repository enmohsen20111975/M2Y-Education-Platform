/**
 * School UI helpers (Wave W6 UI, Constitution §3/§4 — pure adaptation layer).
 * Maps the canonical school curriculum contract into the shared LessonViewer
 * presentation and provides small pure helpers for the practice UI.
 * No React, no fetch, no business logic — fully unit-testable in node.
 */

import type { LessonBlock } from "@/domains/certifications/content-schema";
import type {
  Lesson,
  SchoolSubject,
  SchoolUnit,
} from "@/domains/school/core/types";
import { schoolText } from "@/lib/school-i18n";
import type { Locale } from "@/lib/i18n";

// ─────────────────────────── Subject metadata ───────────────────────────

export interface SubjectMeta {
  subject: SchoolSubject;
  labelAr: string;
  labelEn: string;
  taglineAr: string;
}

export const SUBJECT_META: Record<SchoolSubject, SubjectMeta> = {
  math: {
    subject: "math",
    labelAr: "الرياضيات",
    labelEn: "Mathematics",
    taglineAr: "الجبر والمعادلات والتفاضل والتكامل والهندسة — للصف الثالث الثانوي علمي رياضة.",
  },
  physics: {
    subject: "physics",
    labelAr: "الفيزياء",
    labelEn: "Physics",
    taglineAr: "الميكانيكا والكهربية والفيزياء الحديثة — للصف الثالث الثانوي علمي رياضة.",
  },
};

// ─────────────────────────── Lesson adaptation ───────────────────────────

const WORDS_PER_MINUTE = 180;
const MIN_MINUTES = 5;
const MAX_MINUTES = 90;

function countWords(texts: readonly string[]): number {
  return texts.reduce((sum, text) => sum + text.trim().split(/\s+/).filter(Boolean).length, 0);
}

/**
 * Deterministic reading-time estimate for one school lesson, derived from its
 * real content volume (objectives, formulas, worked examples, notes) at a
 * documented 180 words-per-minute reading rate — never a hardcoded fake.
 */
export function estimateLessonMinutes(lesson: Lesson): number {
  const texts = [
    ...(lesson.analogyAr ? [lesson.analogyAr] : []),
    ...lesson.objectivesAr,
    ...(lesson.deepExplanationAr ?? []),
    ...lesson.formulasLatex,
    ...lesson.keyNotesAr,
    ...lesson.workedExamples.flatMap((example) => [example.problemAr, ...example.stepsAr, example.finalAnswerAr]),
  ];
  const words = countWords(texts);
  const minutes = Math.round(words / WORDS_PER_MINUTE);
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, minutes));
}

/**
 * Maps one canonical school lesson into shared LessonViewer blocks (same
 * block renderer used by CMRP lessons — one presentation path, Constitution
 * §3). Rich textbook order (HARVEST-SCHOOL-MASTER): analogy callout →
 * objectives → deep-explanation paragraphs → KaTeX formula blocks → optional
 * pedagogical blocks (mind-map/diagram/exam-tip) → worked examples → key
 * notes. Lessons without the optional rich fields render exactly as before —
 * 100% backward-compatible.
 */
export function schoolLessonToBlocks(lesson: Lesson, locale?: Locale): LessonBlock[] {
  const tr = locale ? schoolText(locale) : null;
  const blockTitle = (ar: string, key: Parameters<ReturnType<typeof schoolText>>[0]) => (tr ? tr(key) : ar);
  const blocks: LessonBlock[] = [];
  if (lesson.analogyAr) {
    blocks.push({
      type: "callout",
      variant: "tip",
      title: blockTitle("تشبيه يقرّب الفكرة", "blockAnalogy"),
      text: lesson.analogyAr,
    });
  }
  blocks.push(
    { type: "heading", level: 2, text: blockTitle("أهداف الدرس", "blockObjectives") },
    { type: "list", items: [...lesson.objectivesAr] },
  );
  if (lesson.deepExplanationAr && lesson.deepExplanationAr.length > 0) {
    blocks.push({ type: "heading", level: 2, text: blockTitle("شرح معمّق خطوة بخطوة", "blockDeepExplanation") });
    for (const paragraph of lesson.deepExplanationAr) {
      blocks.push({ type: "paragraph", text: paragraph });
    }
  }
  blocks.push({ type: "heading", level: 2, text: blockTitle("القوانين الأساسية", "blockFormulas") });
  for (const latex of lesson.formulasLatex) {
    blocks.push({ type: "formula", latex });
  }
  if (lesson.blocks && lesson.blocks.length > 0) {
    blocks.push(...lesson.blocks);
  }
  lesson.workedExamples.forEach((example, index) => {
    blocks.push({ type: "heading", level: 3, text: `${blockTitle("مثال", "blockExample")} ${index + 1}: ${example.problemAr}` });
    blocks.push({ type: "list", items: [...example.stepsAr], ordered: true });
    blocks.push({
      type: "callout",
      variant: "tip",
      title: blockTitle("الإجابة النهائية", "blockFinalAnswer"),
      text: example.finalAnswerAr,
    });
  });
  blocks.push({ type: "heading", level: 2, text: blockTitle("ملاحظات مهمة", "blockKeyNotes") });
  blocks.push({ type: "list", items: [...lesson.keyNotesAr] });
  return blocks;
}

// ─────────────────────────── Practice helpers ───────────────────────────

/** questionId → chosen option index. Starts empty (never pre-filled). */
type PracticeAnswers = Record<string, number>;
export type { PracticeAnswers };

export function initialPracticeAnswers(): PracticeAnswers {
  return {};
}

export function countAnswered(answers: PracticeAnswers): number {
  return Object.values(answers).filter((value) => Number.isInteger(value) && value >= 0).length;
}

/** Rounds the server score for display, e.g. 66.666… → "67%". */
export function formatScorePct(scorePct: number): string {
  return `${Math.round(scorePct)}%`;
}

/** Unit summary used by subject hub cards (counts from real data only). */
export function unitCounts(unit: SchoolUnit): { lessons: number; practice: number } {
  return { lessons: unit.lessons.length, practice: unit.practice.length };
}
