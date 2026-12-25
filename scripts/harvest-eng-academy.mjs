#!/usr/bin/env node
/**
 * ENG-PIPELINES-AND-ACADEMY harvest script.
 *
 * Reads the read-only staged corpus (staging-sources/eng-pipelines-ref/
 * courses/*.ts), extracts every `RefLesson` object literal via the TypeScript
 * AST (the lessons are module-internal consts, so a syntax-tree span extraction
 * + fragment transpile is the robust path), and normalizes them into clean
 * engineering academy packs under content/engineering/academy/<slug>.json.
 *
 * Pack shape is LessonViewer-compatible: every lesson ships canonical UX-1
 * blocks (heading/paragraph/list/callout) plus a normalized quiz
 * (options/correctIndex/explanation) — validated before writing.
 *
 * Zero npm dependencies beyond the repo's own TypeScript. staging-sources/**
 * is never modified; transpiled fragments go to a temp dir outside the repo.
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import url from "node:url";
import ts from "typescript";

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), "..");
const SRC = path.join(REPO, "staging-sources", "eng-pipelines-ref", "courses");
const OUT = path.join(REPO, "content", "engineering", "academy");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "eng-academy-"));

// ── Course metadata (Arabic-first platform labels) ──

const COURSE_META = {
  "thermodynamics.ts": {
    slug: "thermodynamics",
    titleAr: "الديناميكا الحرارية الهندسية",
    titleEn: "Engineering Thermodynamics",
    descriptionAr: "قوانين الديناميكا الحرارية الأربعة، الخواص والمواد النقية، الدورات القياسية (Rankine/Brayton/Otto)، الإنتروبيا والتحليل الثانوي، والتطبيقات الهندسية للأنظمة الحرارية.",
    sourcesExport: "THERMO_SOURCES",
  },
  "hydraulics-and-hydrology.ts": {
    slug: "hydraulics-and-hydrology",
    titleAr: "الهيدروليكا والهيدرولوجيا الهندسية",
    titleEn: "Hydraulics and Hydrology",
    descriptionAr: "سريان الأنابيب وفواقد الاحتكاك، السريان في القنوات المفتوحة، وهيدرولوجيا الأحواض: مطر وجريان وتصميم المنشآت المائية.",
    sourcesExport: "HYD_SOURCES",
  },
  "electrical-circuits.ts": {
    slug: "electrical-circuits",
    titleAr: "الدوائر الكهربائية",
    titleEn: "Electrical Circuits",
    descriptionAr: "أساسيات DC وقوانين كيرشوف، التحليل بالشبكة والحصيرة، الدوائر AC بالأطوار والمنحنيات، والدوائر العابرة RC/RL/RLC.",
    sourcesExport: "CIRCUITS_SOURCES",
  },
  "digital-logic-design.ts": {
    slug: "digital-logic-design",
    titleAr: "تصميم المنطق الرقمي",
    titleEn: "Digital Logic Design",
    descriptionAr: "الجبر البولياني وتحسين الدوال، الدوائر التوافقية والتركيبية، والدوائر التتابعية (الفليب-فلوب والعدادات وسجلات الإزاحة).",
    sourcesExport: "DIG_SOURCES",
  },
  "engineering-chemistry.ts": {
    slug: "engineering-chemistry",
    titleAr: "كيمياء الهندسة",
    titleEn: "Engineering Chemistry",
    descriptionAr: "البنية الذرية والروابط الكيميائية، الكيمياء الكهربائية والتآكل وحمايته، وكيمياء البوليمرات والمياه الصناعية.",
    sourcesExport: "CHEM_SOURCES",
  },
};

// ── AST extraction of module-internal const object literals ──

function extractConstLiterals(sourcePath) {
  const raw = fs.readFileSync(sourcePath, "utf8");
  const source = ts.createSourceFile(sourcePath, raw, ts.ScriptTarget.ES2022, true);
  const literals = {};
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      const name = declaration.name.getText();
      if (!name.startsWith("LESSON_") && !/_SOURCES$/.test(name)) continue;
      if (!declaration.initializer) continue;
      literals[name] = declaration.initializer.getFullText();
    }
  }
  if (Object.keys(literals).length === 0) throw new Error(`No RefLesson/SOURCE literals found in ${sourcePath}`);
  return literals;
}

function evalLiteral(literalText, tag, prelude = "") {
  const fragment = `${prelude}\nconst __value = ${literalText};\nexport default __value;\n`;
  const js = ts.transpileModule(fragment, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    fileName: `${tag}.mjs`,
  }).outputText;
  const file = path.join(TMP, `${tag.replace(/[^\w]/g, "_")}.mjs`);
  fs.writeFileSync(file, js);
  return import(url.pathToFileURL(file).href).then((mod) => mod.default);
}

// ── Block builders (canonical UX-1 lessonBlockSchema shapes) ──

const heading = (level, text) => ({ type: "heading", level, text });
const paragraph = (text) => ({ type: "paragraph", text });
const list = (items, ordered = false) => ({ type: "list", items, ...(ordered ? { ordered: true } : {}) });
const callout = (title, text) => ({ type: "callout", variant: "tip", title, text });

function bulletLines(text) {
  return String(text)
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter((line) => line.length > 2);
}

function paragraphs(text) {
  return String(text)
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk.length > 2);
}

/** Lesson → ordered LessonViewer blocks (bilingual headings, source body kept). */
function lessonBlocks(lesson) {
  const blocks = [];
  const sections = lesson.sections ?? {};
  blocks.push(callout("المقدمة المفاهيمية", String(lesson.conceptIntroduction).trim()));
  if (sections.learning_objectives) {
    blocks.push(heading(2, "أهداف التعلم"));
    blocks.push(list(bulletLines(sections.learning_objectives)));
  }
  if (sections.prerequisites) {
    blocks.push(heading(2, "المتطلبات السابقة"));
    blocks.push(list(bulletLines(sections.prerequisites)));
  }
  if (sections.introduction) {
    blocks.push(heading(2, "المدخل العلمي"));
    for (const p of paragraphs(sections.introduction)) blocks.push(paragraph(p));
  }
  if (sections.terminology) {
    blocks.push(heading(2, "المصطلحات الأساسية"));
    blocks.push(list(bulletLines(sections.terminology)));
  }
  if (sections.detailed_explanation) {
    blocks.push(heading(2, "الشرح المعمق"));
    for (const p of paragraphs(sections.detailed_explanation)) blocks.push(paragraph(p));
  }
  if (sections.summary) {
    blocks.push(heading(2, "خلاصة الدرس"));
    for (const p of paragraphs(sections.summary)) blocks.push(paragraph(p));
  }
  if (lesson.references?.length > 0) {
    blocks.push(heading(2, "المراجع الأكاديمية"));
    blocks.push(list([...lesson.references]));
  }
  return blocks;
}

function normalizeQuestion(question, lessonSlug, index) {
  const options = question.options.map((option) => String(option.text).trim());
  const correctIndex = question.options.findIndex((option) => option.isCorrect);
  if (correctIndex < 0) throw new Error(`[${lessonSlug}] question ${index + 1}: no correct option`);
  return {
    id: `${lessonSlug}-q${index + 1}`,
    type: question.type,
    difficulty: question.difficulty,
    bloomLevel: question.bloomLevel,
    scenario: question.scenario ? String(question.scenario).trim() : undefined,
    stem: String(question.stem).trim(),
    options,
    correctIndex,
    explanation: String(question.whyCorrect).trim(),
    whyOthersWrong: (question.whyOthersWrong ?? []).map((w) => String(w).trim()),
  };
}

// ── Main ──

const report = [];

for (const [fileName, meta] of Object.entries(COURSE_META)) {
  const literals = extractConstLiterals(path.join(SRC, fileName));
  const sources = await evalLiteral(literals[meta.sourcesExport], `${meta.slug}-sources`);
  const refTitlesName = meta.sourcesExport.replace("SOURCES", "REFERENCE_TITLES");
  const prelude = `const ${refTitlesName} = __sources.map((s) => s.title);`;
  const lessonConsts = Object.entries(literals).filter(([name]) => name.startsWith("LESSON_"));
  const lessons = [];
  for (const [constName, literalText] of lessonConsts) {
    const lesson = await evalLiteral(literalText, `${meta.slug}-${constName}`, `const __sources = ${JSON.stringify(sources)};\n${prelude}`);
    const blocks = lessonBlocks(lesson);
    if (blocks.length < 6) throw new Error(`${meta.slug}/${lesson.slug}: only ${blocks.length} blocks`);
    lessons.push({
      slug: String(lesson.slug),
      order: Number(lesson.order),
      titleAr: lesson.titleAr ? String(lesson.titleAr).trim() : String(lesson.title).trim(),
      titleEn: String(lesson.title).trim(),
      estimatedMinutes: Number(lesson.durationMin),
      references: (lesson.references ?? []).map((r) => String(r)),
      blocks,
      quiz: (lesson.questions ?? []).map((q, index) => normalizeQuestion(q, lesson.slug, index)),
    });
  }
  lessons.sort((a, b) => a.order - b.order);

  const pack = {
    course: {
      slug: meta.slug,
      titleAr: meta.titleAr,
      titleEn: meta.titleEn,
      descriptionAr: meta.descriptionAr,
      levelLabel: String(sources[0]?.levelLabel ?? "University"),
      estimatedMinutes: lessons.reduce((sum, lesson) => sum + lesson.estimatedMinutes, 0),
      lessonCount: lessons.length,
      questionCount: lessons.reduce((sum, lesson) => sum + lesson.quiz.length, 0),
      sources: sources.map((source) => ({
        title: String(source.title),
        level: String(source.level),
        levelLabel: String(source.levelLabel),
        type: String(source.type),
        ...(source.url ? { url: String(source.url) } : {}),
        citation: String(source.citation),
      })),
    },
    lessons,
  };

  const questionTotal = pack.course.questionCount;
  if (lessons.length < 3) throw new Error(`${meta.slug}: needs ≥3 lessons (has ${lessons.length})`);
  if (questionTotal < 8) throw new Error(`${meta.slug}: needs ≥8 questions (has ${questionTotal})`);
  for (const lesson of lessons) {
    for (const question of lesson.quiz) {
      if (question.options.length < 2) throw new Error(`${question.id}: needs ≥2 options`);
      if (question.correctIndex < 0 || question.correctIndex >= question.options.length) {
        throw new Error(`${question.id}: correctIndex out of range`);
      }
      if (question.options.filter((_, i) => i === question.correctIndex).length !== 1) {
        throw new Error(`${question.id}: multiple correct options marked`);
      }
    }
  }

  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, `${meta.slug}.json`), JSON.stringify(pack, null, 2) + "\n", "utf8");
  report.push(`${meta.slug.padEnd(26)} lessons=${lessons.length} questions=${questionTotal} minutes=${pack.course.estimatedMinutes} sources=${pack.course.sources.length}`);
}

console.log("── ENG-ACADEMY harvest report ──");
for (const line of report) console.log(line);
const totals = report.reduce(
  (acc, line) => {
    const lessons = Number(line.match(/lessons=(\d+)/)?.[1] ?? 0);
    const questions = Number(line.match(/questions=(\d+)/)?.[1] ?? 0);
    return { lessons: acc.lessons + lessons, questions: acc.questions + questions };
  },
  { lessons: 0, questions: 0 },
);
console.log(`TOTAL lessons=${totals.lessons} questions=${totals.questions}`);
console.log("All 5 academy packs written & validated.");
