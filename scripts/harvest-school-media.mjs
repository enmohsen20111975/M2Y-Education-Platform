#!/usr/bin/env node
/**
 * P2-SCHOOL-VIDEOS-AND-GRADES harvest script.
 *
 * Cleans & normalizes the staged school media corpus into production content:
 *   - youtube-videos-sample.json  → content/school/media/videos.json
 *     (strict YouTube-ID validation, promo-stripped descriptions, inferred
 *     subject tags math|physics|science|general)
 *   - grade10-11-curriculum-outlines.json → content/school/media/grade-outlines.json
 *     (Grade 10 & 11 only: subject → book → unit → lesson maps, titles cleaned)
 *   - quizzes-export.json → content/school/media/extra-quizzes.json
 *     (options flattened to arrays + 0-based correctIndex, consistency-checked)
 */

import fs from "node:fs";
import path from "node:path";
import url from "node:url";

const REPO = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), "..");
const STAGE = path.join(REPO, "staging-sources", "p2-school-video-catalog");
const OUT = path.join(REPO, "content", "school", "media");

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{8,15}$/;

// ── text cleaning helpers ──

/**
 * Removes lone UTF-16 surrogates (unpaired halves of split emoji in the
 * staged descriptions) — strict JSON parsers (Turbopack) reject them.
 */
function stripLoneSurrogates(text) {
  let out = "";
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    if (code >= 0xd800 && code <= 0xdbff) {
      const next = text.charCodeAt(index + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        out += text[index] + text[index + 1];
        index += 1;
      }
    } else if (code >= 0xdc00 && code <= 0xdfff) {
      // lone low surrogate — drop
    } else {
      out += text[index];
    }
  }
  return out;
}

const collapse = (text) => stripLoneSurrogates(String(text ?? "")).replace(/\s+/g, " ").trim();

const PROMO_MARKERS = [
  "http://", "https://", "www.", "play.google", "t.me", "bit.ly", "tinyurl",
  "اشترك", "الاشتراك", "تيليجرام", "تلجرام", "واتس", "واتساب", "whatsapp",
  "telegram", "subscribe", "حمل ابلكيشن", "حمل التطبيق", "لينك المنصة",
  "المنصة", "تابعنا", "فيسبوك", "facebook", "instagram", "انستجرام",
];

function cleanDescription(raw) {
  const firstLine = String(raw ?? "").split(/\r?\n/).map((line) => line.trim()).find((line) => line.length > 0) ?? "";
  let text = collapse(firstLine.replace(/https?:\/\/\S+/g, "").replace(/[#*_>{}/\\|⭕👉👇🙏✅😱😂]|_-+/g, " "));
  if (PROMO_MARKERS.some((marker) => text.toLowerCase().includes(marker.toLowerCase()))) return "";
  if (/^[\p{S}\p{P}\s]*$/u.test(text) || text.length < 8) return "";
  return text.length > 220 ? `${text.slice(0, 217).trimEnd()}…` : text;
}

function cleanTitle(raw) {
  let text = collapse(raw);
  text = text.replace(/ l /g, " | ").replace(/\s*\|\s*(#.*)$/u, "").trimEnd();
  return text;
}

/** Strips leading page-noise from official outline titles ("1 First Secondary Grade 5 1-1 …"). */
function cleanOutlineTitle(raw, lessonCode) {
  let text = collapse(raw);
  if (lessonCode) {
    const codePattern = new RegExp(`^\\d*\\s*(?:First|Second)\\s*Secondary\\s*(?:Grade)?\\s*\\d*\\s*${lessonCode.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")}\\s*`, "i");
    const stripped = text.replace(codePattern, "");
    if (stripped.length >= 8) text = collapse(stripped);
  }
  if (/^\d+\s/.test(text) && text.length > 40) text = text.replace(/^\d+\s+/, "");
  return text;
}

// ── subject inference ──

const SUBJECT_KEYWORDS = {
  math: [
    "ماث", "math", "رياضيات", "رياضة", "رياضيه", "رياضية", "algebra", "جبر",
    "هندسة", "هندسه", "تفاضل", "مثلثات", "trigono", "حساب", "إحصا", "احصا",
    "مصفوفات", "محددات", "geometry", "جيومتري", "ستات", "stats", "sat",
  ],
  physics: ["فيزياء", "physics", "فزياء", "فيزياءا"],
  science: [
    "علوم", "science", "أحياء", "احياء", "الأحياء", "biology", "بيولوجيا",
    "كيمياء", "chemistry", "جيولوجيا", "نبات", "حشر", "بيئة", "ecosystem",
    "خلية", "خلايا", "جسم الإنسان", "جسم الانسان", "تربية صحية",
  ],
};

const SUBJECT_ORDER = { math: 0, physics: 1, science: 2, general: 3 };

function inferSubject(text) {
  const haystack = text.toLowerCase();
  const entries = Object.entries(SUBJECT_KEYWORDS)
    .map(([subject, keywords]) => [subject, SUBJECT_ORDER[subject], keywords])
    .sort((a, b) => a[1] - b[1]);
  for (const [subject, , keywords] of entries) {
    if (keywords.some((keyword) => haystack.includes(keyword.toLowerCase()))) return subject;
  }
  return "general";
}

// ── 1. videos ──

const videosRaw = JSON.parse(fs.readFileSync(path.join(STAGE, "youtube-videos-sample.json"), "utf8"));
const seenIds = new Set();
const videos = [];
let droppedVideos = 0;

for (const entry of videosRaw.videos ?? []) {
  const id = String(entry.youtube_video_id ?? "").trim();
  if (!YOUTUBE_ID_RE.test(id)) {
    droppedVideos += 1;
    continue;
  }
  if (seenIds.has(id)) {
    droppedVideos += 1;
    continue;
  }
  seenIds.add(id);
  const title = cleanTitle(entry.title);
  if (title.length < 6) {
    droppedVideos += 1;
    continue;
  }
  const grade = entry.grade === "grade-11" ? "grade-11" : entry.grade === "grade-10" ? "grade-10" : null;
  if (!grade) {
    droppedVideos += 1;
    continue;
  }
  videos.push({
    id,
    title,
    description: cleanDescription(entry.short_description),
    grade,
    subject: inferSubject(`${title} ${entry.trainer_name ?? ""}`),
    trainerName: collapse(entry.trainer_name) || collapse(entry.channel_title) || "مدرّس منصّة",
    channelTitle: collapse(entry.channel_title) || collapse(entry.trainer_name) || "قناة تعليمية",
  });
}

// ── 2. grade outlines (Grade 10 & 11 only) ──

const outlinesRaw = JSON.parse(fs.readFileSync(path.join(STAGE, "grade10-11-curriculum-outlines.json"), "utf8"));
const GRADE_LABELS = { "grade-10": "أولى ثانوي", "grade-11": "ثانية ثانوي" };
const SUBJECT_LABELS_AR = {
  mathematics: "الرياضيات",
  physics: "الفيزياء",
  integrated_science: "العلوم المتكاملة",
  chemistry: "الكيمياء",
  biology: "الأحياء",
  programming_ai: "البرمجة والذكاء الاصطناعي",
};
const SUBJECT_DISPLAY_ORDER = ["mathematics", "physics", "integrated_science", "chemistry", "biology", "programming_ai"];

const keptBooks = outlinesRaw.books.filter((book) => book.grade === "grade-10" || book.grade === "grade-11");
const keptBookIds = new Set(keptBooks.map((book) => book.book_id));
const keptUnits = outlinesRaw.units.filter((unit) => keptBookIds.has(unit.book_id));
const keptUnitIds = new Set(keptUnits.map((unit) => unit.unit_id));
const keptLessons = outlinesRaw.lessons.filter((lesson) => keptUnitIds.has(lesson.unit_id));

const unitsByBook = new Map();
for (const unit of keptUnits) {
  if (!unitsByBook.has(unit.book_id)) unitsByBook.set(unit.book_id, []);
  unitsByBook.get(unit.book_id).push(unit);
}
const lessonsByUnit = new Map();
for (const lesson of keptLessons) {
  if (!lessonsByUnit.has(lesson.unit_id)) lessonsByUnit.set(lesson.unit_id, []);
  lessonsByUnit.get(lesson.unit_id).push(lesson);
}

const gradesOut = ["grade-10", "grade-11"].map((grade) => {
  const books = keptBooks.filter((book) => book.grade === grade);
  const subjectMap = new Map();
  for (const book of books.sort((a, b) => a.book_id - b.book_id)) {
    const subject = book.subject in SUBJECT_LABELS_AR ? book.subject : "mathematics";
    if (!subjectMap.has(subject)) subjectMap.set(subject, []);
    subjectMap.get(subject).push({
      bookId: book.book_id,
      title: collapse(book.title),
      totalPages: Number(book.total_pages ?? 0),
      units: (unitsByBook.get(book.book_id) ?? [])
        .sort((a, b) => Number(a.unit_number ?? 0) - Number(b.unit_number ?? 0))
        .map((unit) => ({
          unitId: unit.unit_id,
          unitNumber: Number(unit.unit_number ?? 0),
          title: collapse(unit.title),
          lessons: (lessonsByUnit.get(unit.unit_id) ?? [])
            .sort((a, b) => Number(a.lesson_id) - Number(b.lesson_id))
            .map((lesson) => ({
              lessonId: lesson.lesson_id,
              code: collapse(lesson.lesson_code),
              title: cleanOutlineTitle(lesson.title, collapse(lesson.lesson_code)),
            })),
        })),
    });
  }
  const subjects = SUBJECT_DISPLAY_ORDER
    .filter((subject) => subjectMap.has(subject))
    .map((subject) => ({ subject, labelAr: SUBJECT_LABELS_AR[subject], books: subjectMap.get(subject) }));
  return { grade, labelAr: GRADE_LABELS[grade], subjects };
});

// ── 3. extra quizzes ──

const quizzesRaw = JSON.parse(fs.readFileSync(path.join(STAGE, "quizzes-export.json"), "utf8"));
const optionsByQuestion = new Map();
for (const option of quizzesRaw.options ?? []) {
  const questionId = option.question_id;
  if (!optionsByQuestion.has(questionId)) optionsByQuestion.set(questionId, []);
  optionsByQuestion.get(questionId).push(option);
}

const SUBSET_SUBJECTS = new Set(["math", "physics", "science", "general", "chemistry", "biology", "arabic"]);

const quizzes = [];
let droppedQuestions = 0;
let keptQuestions = 0;

for (const quiz of quizzesRaw.quizzes ?? []) {
  const questions = [];
  for (const question of (quizzesRaw.questions ?? []).filter((candidate) => candidate.quiz_id === quiz.quiz_id)) {
    const options = optionsByQuestion.get(question.question_id) ?? [];
    const correctFlags = options.filter((option) => option.is_correct === 1 || option.is_correct === true);
    const optionTexts = options.map((option) => collapse(option.option_text)).filter(Boolean);
    const valid =
      optionTexts.length >= 2 &&
      optionTexts.length <= 4 &&
      correctFlags.length === 1 &&
      typeof question.correct_answer === "string" &&
      collapse(question.correct_answer).length > 0;
    if (!valid) {
      droppedQuestions += 1;
      continue;
    }
    const correctText = collapse(correctFlags[0].option_text);
    const correctIndex = optionTexts.findIndex((text) => text === correctText);
    if (correctIndex < 0) {
      droppedQuestions += 1;
      continue;
    }
    keptQuestions += 1;
    questions.push({
      questionId: question.question_id,
      text: collapse(question.question_text),
      questionType: question.question_type === "true_false" ? "true_false" : "multiple_choice",
      explanation: collapse(question.explanation),
      options: optionTexts,
      correctIndex,
    });
  }
  if (questions.length === 0 || !SUBSET_SUBJECTS.has(quiz.subject)) {
    droppedQuestions += questions.length;
    keptQuestions -= questions.length;
    continue;
  }
  quizzes.push({
    quizId: quiz.quiz_id,
    title: collapse(quiz.title),
    grade: quiz.grade === "grade-11" ? "grade-11" : "grade-10",
    subject: quiz.subject,
    difficulty: ["easy", "medium", "hard"].includes(quiz.difficulty) ? quiz.difficulty : "medium",
    questionCount: questions.length,
    questions,
  });
}

// ── write packs ──

fs.mkdirSync(OUT, { recursive: true });

const videosPack = {
  count: videos.length,
  grades: [...new Set(videos.map((video) => video.grade))].sort(),
  subjects: ["math", "physics", "science", "general"],
  videos,
};
const outlinesPack = { grades: gradesOut, totalBooks: keptBooks.length, totalUnits: keptUnits.length, totalLessons: keptLessons.length };
const quizzesPack = { count: quizzes.length, questionCount: keptQuestions, quizzes };

fs.writeFileSync(path.join(OUT, "videos.json"), `${JSON.stringify(videosPack, null, 2)}\n`, "utf8");
fs.writeFileSync(path.join(OUT, "grade-outlines.json"), `${JSON.stringify(outlinesPack, null, 2)}\n`, "utf8");
fs.writeFileSync(path.join(OUT, "extra-quizzes.json"), `${JSON.stringify(quizzesPack, null, 2)}\n`, "utf8");

const subjectCounts = {};
for (const video of videos) subjectCounts[video.subject] = (subjectCounts[video.subject] ?? 0) + 1;
const gradeCounts = {};
for (const video of videos) gradeCounts[video.grade] = (gradeCounts[video.grade] ?? 0) + 1;

console.log("── SCHOOL-MEDIA harvest report ──");
console.log(`videos: kept=${videos.length} dropped=${droppedVideos} grades=${JSON.stringify(gradeCounts)}`);
console.log(`video subjects: ${JSON.stringify(subjectCounts)}`);
console.log(`outlines: books=${keptBooks.length} units=${keptUnits.length} lessons=${keptLessons.length}`);
for (const gradeOut of gradesOut) {
  console.log(`  ${gradeOut.grade}: subjects=${gradeOut.subjects.length} books=${gradeOut.subjects.reduce((sum, s) => sum + s.books.length, 0)}`);
}
console.log(`quizzes: kept=${quizzes.length} questions=${keptQuestions} droppedQuestions=${droppedQuestions}`);
if (videos.length < 300) throw new Error(`too few videos kept (${videos.length})`);
if (quizzes.length < 4) throw new Error(`too few quizzes kept (${quizzes.length})`);
console.log("All three packs written.");
