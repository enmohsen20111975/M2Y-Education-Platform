import { describe, expect, it } from "vitest";
import {
  answeredProgress,
  buildPillarBreakdown,
  buildQuizReview,
  computeQuizScore,
  formatTimeRemaining,
  gradeAnswers,
  isAnswerCorrect,
  isPassedScore,
  isTimerExpired,
  percentageOf,
  sanitizeAnswerPayload,
} from "@/lib/quiz-helpers";

const questions = [
  { id: "q1", correctIndex: 2, pillarIndex: 1 },
  { id: "q2", correctIndex: 0, pillarIndex: 1 },
  { id: "q3", correctIndex: 1, pillarIndex: 2 },
  { id: "q4", correctIndex: 3, pillarIndex: 2 },
];

describe("isAnswerCorrect", () => {
  it("matches only exact correct indices", () => {
    expect(isAnswerCorrect(2, 2)).toBe(true);
    expect(isAnswerCorrect(0, 2)).toBe(false);
    expect(isAnswerCorrect(null, 2)).toBe(false);
    expect(isAnswerCorrect(undefined, 2)).toBe(false);
    expect(isAnswerCorrect(1.5, 1)).toBe(false);
    expect(isAnswerCorrect(-1, 1)).toBe(false);
  });
});

describe("gradeAnswers / computeQuizScore", () => {
  it("grades every question and aggregates score/percentage/pass", () => {
    const grades = gradeAnswers(questions, { q1: 2, q2: 1, q3: 1 });
    expect(grades).toHaveLength(4);
    expect(grades[0]?.isCorrect).toBe(true);
    expect(grades[1]?.isCorrect).toBe(false);
    expect(grades[2]?.isCorrect).toBe(true);
    expect(grades[3]?.chosenIndex).toBeNull();

    const score = computeQuizScore(questions, { q1: 2, q2: 0, q3: 9, q4: 3 }, 60);
    expect(score.score).toBe(3);
    expect(score.total).toBe(4);
    expect(score.percentage).toBe(75);
    expect(score.passed).toBe(true);
  });

  it("never trusts answer-map length — total comes from questions", () => {
    const score = computeQuizScore(questions, { q1: 2, q2: 0, q3: 1, q4: 3, qFake: 0 }, 60);
    expect(score.total).toBe(4);
  });

  it("applies pass threshold strictly", () => {
    expect(isPassedScore(3, 4, 75)).toBe(true);
    expect(isPassedScore(2, 4, 60)).toBe(false);
    expect(isPassedScore(0, 0, 60)).toBe(false);
  });
});

describe("buildPillarBreakdown", () => {
  it("groups correctness per pillar with percentages", () => {
    const breakdown = buildPillarBreakdown(questions, { q1: 2, q2: 0, q3: 0, q4: 3 });
    expect(breakdown).toHaveLength(2);
    expect(breakdown[0]).toEqual({ pillarIndex: 1, total: 2, correct: 2, percentage: 100 });
    expect(breakdown[1]).toEqual({ pillarIndex: 2, total: 2, correct: 1, percentage: 50 });
  });

  it("sorts pillars ascending and handles questions without pillar tags", () => {
    const untagged = [{ id: "u1", correctIndex: 0 }];
    const breakdown = buildPillarBreakdown(untagged, { u1: 0 });
    expect(breakdown).toEqual([{ pillarIndex: 0, total: 1, correct: 1, percentage: 100 }]);
  });
});

describe("buildQuizReview", () => {
  it("preserves canonical question order and chosen/correct fields", () => {
    const review = buildQuizReview(questions, { q1: 0, q2: 0 });
    expect(review.map((row) => row.questionId)).toEqual(["q1", "q2", "q3", "q4"]);
    expect(review[0]?.isCorrect).toBe(false);
    expect(review[1]?.isCorrect).toBe(true);
    expect(review[2]?.chosenIndex).toBeNull();
  });
});

describe("sanitizeAnswerPayload", () => {
  it("accepts well-formed answer maps", () => {
    const result = sanitizeAnswerPayload(questions, { q1: 1, q3: 2 });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.answers).toEqual({ q1: 1, q3: 2 });
  });

  it("rejects unknown question ids and malformed values", () => {
    expect(sanitizeAnswerPayload(questions, { nope: 1 }).ok).toBe(false);
    expect(sanitizeAnswerPayload(questions, { q1: -1 }).ok).toBe(false);
    expect(sanitizeAnswerPayload(questions, { q1: "2" }).ok).toBe(false);
    expect(sanitizeAnswerPayload(questions, [1, 2]).ok).toBe(false);
    expect(sanitizeAnswerPayload(questions, null).ok).toBe(false);
  });
});

describe("presentation helpers", () => {
  it("formats mm:ss timers and detects expiry", () => {
    expect(formatTimeRemaining(0)).toBe("00:00");
    expect(formatTimeRemaining(65)).toBe("01:05");
    expect(formatTimeRemaining(600)).toBe("10:00");
    expect(formatTimeRemaining(-5)).toBe("00:00");
    expect(isTimerExpired(0)).toBe(true);
    expect(isTimerExpired(-1)).toBe(true);
    expect(isTimerExpired(1)).toBe(false);
  });

  it("computes answered progress and clamps values", () => {
    expect(answeredProgress(3, 30)).toBe(10);
    expect(answeredProgress(31, 30)).toBe(100);
    expect(answeredProgress(0, 0)).toBe(0);
  });

  it("rounds percentages to one decimal", () => {
    expect(percentageOf(1, 3)).toBe(33.3);
    expect(percentageOf(2, 3)).toBe(66.7);
    expect(percentageOf(5, 0)).toBe(0);
  });
});
