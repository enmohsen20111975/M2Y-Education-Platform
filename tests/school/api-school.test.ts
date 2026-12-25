import { beforeAll, describe, expect, it } from "vitest";
import { GET as curriculumGET } from "@/app/api/v1/school/curriculum/route";
import { GET as subjectGET, POST as gradePOST } from "@/app/api/v1/school/subjects/[subject]/route";
import { ensureTestDb } from "../core/helpers/test-db";
import { jsonRequest, readJson } from "../core/helpers/http";

const base = "http://localhost/api/v1/school";

beforeAll(() => {
  ensureTestDb();
});

function subjectParams(subject: string): { params: Promise<{ subject: string }> } {
  return { params: Promise.resolve({ subject }) };
}

describe("GET /api/v1/school/curriculum — free overview", () => {
  it("serves both tracks with counts and preview units", async () => {
    const response = await curriculumGET();
    expect(response.status).toBe(200);
    const body = await readJson(response);
    const subjects = body.subjects as Array<Record<string, unknown>>;
    expect(subjects.map((subject) => subject.subject).sort()).toEqual(["math", "physics"]);
    expect(body.totalUnits).toBe(20); // 8 modular files — HARVEST-SCHOOL-MASTER
    for (const subject of subjects) {
      expect((subject.previewUnits as unknown[]).length).toBeGreaterThan(0);
      expect(Number(subject.unitCount)).toBeGreaterThan(0);
      expect(Number(subject.lessonCount)).toBeGreaterThanOrEqual(2);
      expect(Number(subject.practiceCount)).toBeGreaterThanOrEqual(5);
    }
  });
});

describe("GET /api/v1/school/subjects/[subject] — validated curriculum", () => {
  it("serves the math track with all merged units and full lesson content", async () => {
    const response = await subjectGET(jsonRequest(`${base}/subjects/math`), subjectParams("math"));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.subject).toBe("math");
    const units = body.units as Array<Record<string, unknown>>;
    expect(units.length).toBe(10); // math: 4 merged module files
    const lessons = units.flatMap((unit) => unit.lessons as unknown[]);
    expect(lessons.length).toBeGreaterThanOrEqual(2);
    const practice = units.flatMap((unit) => unit.practice as Array<Record<string, unknown>>);
    expect(practice.length).toBeGreaterThanOrEqual(5);
    expect(practice.every((question) => Array.isArray(question.optionsAr))).toBe(true);
  });

  it("serves the physics track", async () => {
    const response = await subjectGET(jsonRequest(`${base}/subjects/physics`), subjectParams("physics"));
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.subject).toBe("physics");
  });

  it("rejects an unknown subject with 400", async () => {
    const response = await subjectGET(jsonRequest(`${base}/subjects/chemistry`), subjectParams("chemistry"));
    expect(response.status).toBe(400);
    const body = await readJson(response);
    expect((body.error as { code: string }).code).toBe("INVALID_INPUT");
  });
});

describe("POST /api/v1/school/subjects/[subject] — deterministic grading", () => {
  it("grades a fully correct submission with 100%", async () => {
    const unitsResponse = await subjectGET(jsonRequest(`${base}/subjects/math`), subjectParams("math"));
    const units = ((await readJson(unitsResponse)).units as Array<Record<string, unknown>>);
    const unitSlug = units[0].slug as string;
    const practice = units[0].practice as Array<{ id: string; correctIndex: number }>;
    const answers: Record<string, number> = {};
    for (const question of practice) {
      answers[question.id] = question.correctIndex;
    }

    const response = await gradePOST(
      jsonRequest(`${base}/subjects/math`, { body: { unitSlug, answers } }),
      subjectParams("math"),
    );
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.unitSlug).toBe(unitSlug);
    expect(body.correct).toBe(practice.length);
    expect(body.scorePct).toBe(100);
    expect(body.passed).toBe(true);
    expect((body.perQuestion as Array<Record<string, unknown>>).every((item) => item.isCorrect)).toBe(true);
  });

  it("grades a partially wrong submission deterministically", async () => {
    const unitsResponse = await subjectGET(jsonRequest(`${base}/subjects/physics`), subjectParams("physics"));
    const units = ((await readJson(unitsResponse)).units as Array<Record<string, unknown>>);
    const unitSlug = units[0].slug as string;
    const practice = units[0].practice as Array<{ id: string; correctIndex: number }>;
    const answers: Record<string, number> = {};
    practice.forEach((question, index) => {
      answers[question.id] = index === 0 ? question.correctIndex : (question.correctIndex + 1) % 4;
    });

    const response = await gradePOST(
      jsonRequest(`${base}/subjects/physics`, { body: { unitSlug, answers } }),
      subjectParams("physics"),
    );
    expect(response.status).toBe(200);
    const body = await readJson(response);
    expect(body.correct).toBe(1);
    expect(body.scorePct).toBeCloseTo((1 / practice.length) * 100, 9);
    const perQuestion = body.perQuestion as Array<Record<string, unknown>>;
    expect(perQuestion[0].isCorrect).toBe(true);
    expect(perQuestion[1].isCorrect).toBe(false);
  });

  it("returns 404 for an unknown unit and 400 for an invalid payload", async () => {
    const unknown = await gradePOST(
      jsonRequest(`${base}/subjects/math`, { body: { unitSlug: "wirerope", answers: {} } }),
      subjectParams("math"),
    );
    expect(unknown.status).toBe(404);

    const invalid = await gradePOST(
      jsonRequest(`${base}/subjects/math`, { body: { unitSlug: "quadratic-equations" } }),
      subjectParams("math"),
    );
    expect(invalid.status).toBe(400);

    const badIndex = await gradePOST(
      jsonRequest(`${base}/subjects/math`, {
        body: { unitSlug: "quadratic-equations", answers: { "alg-quad-1": 9 } },
      }),
      subjectParams("math"),
    );
    expect(badIndex.status).toBe(400);
  });
});
