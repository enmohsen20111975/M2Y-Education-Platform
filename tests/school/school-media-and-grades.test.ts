import { describe, expect, it } from "vitest";
import videosJson from "../../content/school/media/videos.json";
import gradeOutlinesJson from "../../content/school/media/grade-outlines.json";
import extraQuizzesJson from "../../content/school/media/extra-quizzes.json";
import {
  buildVideoEmbedUrl,
  getOutlinesTotals,
  getQuizById,
  getSchoolMediaCacheStats,
  getSchoolVideoStats,
  getVideoById,
  listExtraQuizzes,
  listGradeOutlines,
  listSchoolVideos,
  VideosPackSchema,
  GradeOutlinesPackSchema,
  ExtraQuizzesPackSchema,
  SchoolVideoSchema,
} from "../../src/domains/school/media/media-service";

/**
 * P2-SCHOOL-VIDEOS-AND-GRADES verification: harvested packs validate via Zod,
 * strict YouTube-ID hygiene, Grade 10/11 outline integrity, quiz correctness
 * invariants, and service filters with ContentCache tracking.
 */

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{8,15}$/;

describe("videos.json — clean curated YouTube library", () => {
  const pack = VideosPackSchema.parse(videosJson);

  it("keeps the full 400-video library with zero invalid ids or duplicates", () => {
    expect(pack.count).toBe(400);
    expect(pack.videos.length).toBe(400);
    const ids = pack.videos.map((video) => video.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(YOUTUBE_ID_RE);
  });

  it("every record passes the strict SchoolVideo schema and has clean text", () => {
    for (const video of pack.videos) {
      SchoolVideoSchema.parse(video);
      expect(video.title.length).toBeGreaterThanOrEqual(6);
      expect(video.title).not.toMatch(/\bl\b/); // " l " separators cleaned to " | "
      expect(video.description).not.toMatch(/https?:\/\//); // promo links stripped
      expect(video.trainerName.length).toBeGreaterThan(1);
      expect(video.channelTitle.length).toBeGreaterThan(1);
    }
  });

  it("grades and inferred subjects cover the staged corpus", () => {
    const stats = getSchoolVideoStats();
    expect(stats.total).toBe(400);
    expect(stats.byGrade["grade-10"]).toBe(375);
    expect(stats.byGrade["grade-11"]).toBe(25);
    expect(stats.bySubject.math).toBeGreaterThan(150);
    expect(stats.bySubject.physics).toBeGreaterThan(80);
    expect(stats.bySubject.science).toBeGreaterThan(0);
    expect(Object.values(stats.bySubject).reduce((sum, value) => sum + value, 0)).toBe(400);
  });

  it("never ships raw watch URLs — embed builder yields youtube-nocookie only", () => {
    const sample = pack.videos[0];
    const embed = buildVideoEmbedUrl(sample.id);
    expect(embed).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\//);
    expect(embed).not.toMatch(/youtube\.com\/watch|autoplay=1(?!.*rel)/);
    expect(buildVideoEmbedUrl("dsZRDBkDnhU")).toContain("/embed/dsZRDBkDnhU");
    expect(() => buildVideoEmbedUrl("../../etc/passwd")).toThrow(/غير صالح/);
    expect(() => buildVideoEmbedUrl("short")).toThrow(/غير صالح/);
    expect(() => buildVideoEmbedUrl("has space!")).toThrow(/غير صالح/);
  });

  it("service filters and lookup work over the whole corpus", () => {
    expect(listSchoolVideos({ grade: "grade-11" }).length).toBe(25);
    expect(listSchoolVideos({ subject: "physics" }).length).toBe(getSchoolVideoStats().bySubject.physics);
    expect(listSchoolVideos({ grade: "grade-10", subject: "physics" }).every((video) => video.grade === "grade-10" && video.subject === "physics")).toBe(true);
    expect(listSchoolVideos({ query: "جبر" }).length).toBeGreaterThan(5);
    expect(listSchoolVideos({ query: "فيزياء" }).length).toBeGreaterThan(5);
    expect(listSchoolVideos({ query: "xxxx-no-such-thing" }).length).toBe(0);
    const first = listSchoolVideos({ grade: "grade-10" })[0];
    expect(getVideoById(first.id)?.id).toBe(first.id);
    expect(getVideoById("________")).toBeUndefined();
  });
});

describe("grade-outlines.json — official Grade 10 & 11 maps", () => {
  const pack = GradeOutlinesPackSchema.parse(gradeOutlinesJson);

  it("covers exactly two grades with the harvested official counts", () => {
    expect(pack.grades.map((grade) => grade.grade).sort()).toEqual(["grade-10", "grade-11"]);
    expect(pack.totalBooks).toBe(31);
    expect(pack.totalUnits).toBe(506);
    expect(pack.totalLessons).toBe(498);
    expect(getOutlinesTotals()).toEqual({ books: 31, units: 506, lessons: 498 });
  });

  it("grade-10 and grade-11 subject structure matches the harvest", () => {
    const grade10 = listGradeOutlines("grade-10")[0];
    const grade11 = listGradeOutlines("grade-11")[0];
    expect(grade10.labelAr).toBe("أولى ثانوي");
    expect(grade11.labelAr).toBe("ثانية ثانوي");
    expect(grade10.subjects.map((subject) => subject.subject)).toEqual(["mathematics", "integrated_science", "programming_ai"]);
    expect(grade10.subjects.reduce((sum, subject) => sum + subject.books.length, 0)).toBe(17);
    expect(grade11.subjects.reduce((sum, subject) => sum + subject.books.length, 0)).toBe(14);
    expect(grade11.subjects.length).toBe(4);
  });

  it("every book → unit → lesson chain is intact with cleaned titles", () => {
    for (const grade of pack.grades) {
      for (const subject of grade.subjects) {
        expect(subject.books.length).toBeGreaterThan(0);
        for (const book of subject.books) {
          for (const unit of book.units) {
            expect(unit.unitNumber).toBeGreaterThanOrEqual(0); // official data includes unit 0
            for (const lesson of unit.lessons) {
              expect(lesson.lessonId).toBeGreaterThan(0);
              expect(lesson.title.length).toBeGreaterThan(0);
              // leading page-noise stripped from official lesson titles
              expect(lesson.title).not.toMatch(/^\d+\s+(First|Second)\s+Secondary/i);
            }
          }
        }
      }
    }
    const allLessons = pack.grades.flatMap((grade) =>
      grade.subjects.flatMap((subject) =>
        subject.books.flatMap((book) => book.units.flatMap((unit) => unit.lessons)),
      ),
    );
    expect(allLessons.length).toBe(498);
  });
});

describe("extra-quizzes.json — cleaned practice bank", () => {
  const pack = ExtraQuizzesPackSchema.parse(extraQuizzesJson);

  it("keeps all 12 quizzes / 60 questions with valid option structures", () => {
    expect(pack.count).toBe(12);
    expect(pack.questionCount).toBe(60);
    expect(listExtraQuizzes().length).toBe(12);
    let questions = 0;
    for (const quiz of pack.quizzes) {
      expect(quiz.questionCount).toBe(quiz.questions.length);
      for (const question of quiz.questions) {
        questions += 1;
        expect(question.options.length).toBeGreaterThanOrEqual(2);
        expect(question.options.length).toBeLessThanOrEqual(4);
        expect(question.correctIndex).toBeGreaterThanOrEqual(0);
        expect(question.correctIndex).toBeLessThan(question.options.length);
        expect(question.explanation.length).toBeGreaterThan(0);
        expect(new Set(question.options).size).toBe(question.options.length);
      }
    }
    expect(questions).toBe(60);
  });

  it("multiple_choice questions have 4 options, true_false exactly 2", () => {
    for (const quiz of pack.quizzes) {
      for (const question of quiz.questions) {
        if (question.questionType === "true_false") {
          expect(question.options.length).toBe(2);
        } else {
          expect(question.options.length).toBe(4);
        }
      }
    }
  });

  it("grade/subject filters and quiz lookup behave", () => {
    const grade10 = listExtraQuizzes("grade-10");
    const grade11 = listExtraQuizzes("grade-11");
    expect(grade10.length + grade11.length).toBe(12);
    expect(grade10.every((quiz) => quiz.grade === "grade-10")).toBe(true);
    expect(listExtraQuizzes(undefined, "math").every((quiz) => quiz.subject === "math")).toBe(true);
    const quiz = getQuizById(pack.quizzes[0].quizId)!;
    expect(quiz.title.length).toBeGreaterThan(3);
    expect(getQuizById(-1)).toBeUndefined();
  });

  it("first quiz question is the known i² identity with a consistent key", () => {
    const quiz = pack.quizzes.find((candidate) => candidate.title.includes("الأعداد المركبة"))!;
    const identity = quiz.questions.find((question) => question.text.includes("i²"))!;
    const correctText = identity.options[identity.correctIndex];
    expect(correctText).toBe("-1");
  });
});

describe("ContentCache tracking for all three packs", () => {
  it("records cache hits after repeated loads", () => {
    listSchoolVideos({});
    listGradeOutlines();
    listExtraQuizzes();
    listSchoolVideos({});
    const stats = getSchoolMediaCacheStats();
    expect(stats.length).toBe(3);
    const names = stats.map((entry) => entry.name);
    expect(names).toContain("school-videos-pack");
    expect(names).toContain("school-outlines-pack");
    expect(names).toContain("school-quizzes-pack");
    for (const entry of stats) {
      expect(entry.hits).toBeGreaterThanOrEqual(1);
      expect(entry.size).toBeGreaterThan(0);
    }
  });
});
