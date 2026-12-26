import { afterAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { cleanupTestDatabaseFiles, REPO_ROOT } from "./core/helpers/test-db";
import {
  OUTLINE_SUBJECT_LABELS,
  quizSubjectLabel,
  schoolText,
  SCHOOL_SUBJECT_LABELS,
  SCHOOL_SUBJECT_TAGLINES,
  SCHOOL_TEXT,
  VIDEO_SUBJECT_LABELS,
  type BilingualText,
  type SchoolTextKey,
} from "../src/lib/school-i18n";

/**
 * S1-FOX-SCHOOL-BILINGUAL-AND-HYGIENE verification: structural AR/EN parity of
 * the school dictionary (every key carries a non-empty translation in both
 * locales), catalog coverage, bilingual output spot checks, and the
 * `prisma/w2-test-*.db` cleanup contract (file + sidecars removed).
 */

const ARABIC_RE = /[\u0600-\u06FF]/;
const LATIN_RE = /[A-Za-z]/;
const PLACEHOLDER_RE = /(TODO|FIXME|XXX|undefined|NaN|\{\{)/;

const schoolKeys = Object.keys(SCHOOL_TEXT) as SchoolTextKey[];

describe("school-i18n dictionary — structural AR/EN parity", () => {
  it("has a non-trivial dictionary (≥300 keys) with both translations everywhere", () => {
    expect(schoolKeys.length).toBeGreaterThanOrEqual(300);
    for (const key of schoolKeys) {
      const pair: BilingualText = SCHOOL_TEXT[key];
      expect(typeof pair.ar, `key ${key} .ar type`).toBe("string");
      expect(typeof pair.en, `key ${key} .en type`).toBe("string");
      expect(pair.ar.length, `key ${key} .ar non-empty`).toBeGreaterThan(0);
      expect(pair.en.length, `key ${key} .en non-empty`).toBeGreaterThan(0);
    }
  });

  it("Arabic entries are real Arabic, English entries are real Latin — no placeholders", () => {
    for (const key of schoolKeys) {
      const { ar, en } = SCHOOL_TEXT[key];
      expect(ar, `key ${key} .ar must contain Arabic`).toMatch(ARABIC_RE);
      expect(en, `key ${key} .en must contain Latin`).toMatch(LATIN_RE);
      expect(ar, `key ${key} .ar placeholders`).not.toMatch(PLACEHOLDER_RE);
      expect(en, `key ${key} .en placeholders`).not.toMatch(PLACEHOLDER_RE);
      expect(en).not.toMatch(ARABIC_RE); // no Arabic leaking into EN chrome
    }
  });

  it("spot-checks flagship translations for hub, labs, solver and video academy", () => {
    expect(SCHOOL_TEXT.hubTitle.ar).toBe("الرياضيات والفيزياء");
    expect(SCHOOL_TEXT.hubTitle.en).toBe("Mathematics & Physics");
    expect(SCHOOL_TEXT.pillar2Title.ar).toContain("أكاديمية الفيديو");
    expect(SCHOOL_TEXT.pillar2Title.en).toContain("Video Academy");
    expect(SCHOOL_TEXT.pillar3Title.ar).toContain("المختبرات التفاعلية");
    expect(SCHOOL_TEXT.plotterTitle.ar).toContain("mafs");
    expect(SCHOOL_TEXT.plotterTitle.en).toContain("mafs");
    expect(SCHOOL_TEXT.modeCramer.ar).toBe("قاعدة كرامر");
    expect(SCHOOL_TEXT.modeCramer.en).toBe("Cramer's rule");
    expect(SCHOOL_TEXT.tabOutlines.ar).toContain("خريطة مناهج");
    expect(SCHOOL_TEXT.tabQuizzes.en).toBe("Quick extra quizzes");
    expect(SCHOOL_TEXT.grade10.ar).toBe("أولى ثانوي");
    expect(SCHOOL_TEXT.grade10.en).toBe("Grade 10");
    expect(SCHOOL_TEXT.blockObjectives.en).toBe("Lesson objectives");
    expect(SCHOOL_TEXT.msRestitution.en).toContain("Restitution");
  });

  it("produces per-locale translators with full coverage in both directions", () => {
    const arT = schoolText("ar");
    const enT = schoolText("en");
    for (const key of schoolKeys) {
      expect(arT(key)).toBe(SCHOOL_TEXT[key].ar);
      expect(enT(key)).toBe(SCHOOL_TEXT[key].en);
    }
    expect(arT("retry")).toBe("إعادة المحاولة");
    expect(enT("retry")).toBe("Retry");
  });

  it("subject/tagline catalogs cover every school subject with parity", () => {
    for (const subject of ["math", "physics"] as const) {
      const label = SCHOOL_SUBJECT_LABELS[subject];
      const tagline = SCHOOL_SUBJECT_TAGLINES[subject];
      expect(label.ar.length).toBeGreaterThan(2);
      expect(label.en.length).toBeGreaterThan(2);
      expect(tagline.ar).toMatch(ARABIC_RE);
      expect(tagline.en).toMatch(LATIN_RE);
    }
    expect(SCHOOL_SUBJECT_LABELS.math.ar).toBe("الرياضيات");
    expect(SCHOOL_SUBJECT_LABELS.physics.en).toBe("Physics");
  });

  it("video/quiz/outline catalogs are complete and fall back safely", () => {
    for (const subject of ["math", "physics", "science", "general"]) {
      expect(VIDEO_SUBJECT_LABELS[subject].ar.length).toBeGreaterThan(1);
      expect(VIDEO_SUBJECT_LABELS[subject].en.length).toBeGreaterThan(1);
    }
    expect(quizSubjectLabel("chemistry").en).toBe("Chemistry");
    expect(quizSubjectLabel("arabic").ar).toBe("لغة عربية");
    expect(quizSubjectLabel("unknown-slug").ar).toBe("unknown-slug"); // graceful fallback
    for (const subject of ["mathematics", "physics", "integrated_science", "chemistry", "biology", "programming_ai"]) {
      expect(OUTLINE_SUBJECT_LABELS[subject].en.length).toBeGreaterThan(2);
      expect(OUTLINE_SUBJECT_LABELS[subject].ar).toMatch(ARABIC_RE);
    }
  });
});

describe("test-DB hygiene — prisma/ stays clean (S1-FOX)", () => {
  const prismaDir = path.join(REPO_ROOT, "prisma");
  const fakeSuffix = `hygiene-probe-${process.pid}`;
  const probeFiles = [
    path.join(prismaDir, `w2-test-${fakeSuffix}.db`),
    path.join(prismaDir, `w2-test-${fakeSuffix}.db-journal`),
    path.join(prismaDir, `w2-test-${fakeSuffix}.db-wal`),
    path.join(prismaDir, `w2-test-${fakeSuffix}.db-shm`),
  ];

  afterAll(() => {
    for (const file of probeFiles) {
      try {
        if (fs.existsSync(file)) fs.unlinkSync(file);
      } catch {
        // keep the suite itself leak-free
      }
    }
  });

  it("deletes the .db file and every SQLite sidecar for the given suffix", () => {
    for (const file of probeFiles) fs.writeFileSync(file, "probe");
    expect(probeFiles.every((file) => fs.existsSync(file))).toBe(true);
    cleanupTestDatabaseFiles(fakeSuffix);
    expect(probeFiles.every((file) => !fs.existsSync(file))).toBe(true);
  });

  it("leaves unrelated files untouched", () => {
    const sentinel = path.join(prismaDir, "schema.prisma");
    expect(fs.existsSync(sentinel)).toBe(true);
    cleanupTestDatabaseFiles(fakeSuffix); // no-op rerun is safe
    expect(fs.existsSync(sentinel)).toBe(true);
  });

  it("prisma/ holds no live w2-test databases outside the 1h stale window contract", () => {
    // The afterAll registered by tests/core/helpers/test-db.ts runs for every
    // suite importing it; assert our current process suffix leaves no residue
    // after an explicit cleanup call (idempotent).
    expect(() => cleanupTestDatabaseFiles()).not.toThrow();
    const leftovers = fs
      .readdirSync(prismaDir)
      .filter((entry) => entry.startsWith(`w2-test-${process.pid}`));
    expect(leftovers).toEqual([]);
  });
});
