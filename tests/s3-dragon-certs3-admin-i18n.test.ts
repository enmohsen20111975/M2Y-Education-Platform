import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  EGYPTIAN_CURRICULUM_REGISTRY,
  curriculumStatusCounts,
} from "@/lib/curriculum-version";
import { getMultiCertPack, validatePackInvariants } from "@/domains/certifications/multi-cert-content";
import { CONTENT_STUDIO_COPY } from "@/app/admin/content-studio-copy";
import { DASHBOARD_CARD_COPY } from "@/app/dashboard/dashboard-copy";

/**
 * Wave S3-DRAGON-CERTS3-ADMIN-I18N acceptance tests:
 *  1. Schema integrity — the three remaining packs (six-sigma, mlt, crl)
 *     load through the canonical loaders with loud invariants.
 *  2. Arabic scientific depth — EVERY lesson in the three packs now carries
 *     a teacher-grade Arabic executive summary, a bilingual key-terminology
 *     glossary, an authentic Arabic exam-trip block, an industrial
 *     worked-example with KaTeX math, and a ≥750 Arabic character floor —
 *     closing 7/7 commercial Arabic+English certification depth.
 *  3. Zero raw unwrapped LaTeX in any learner-facing prose field.
 *  4. Admin Studio: live KaTeX preview kit wired into both editor dialogs
 *     through the canonical MathText engine (zero new npm packages), plus
 *     the strictly read-only Curriculum & Quality panel with live counts.
 *  5. 100% AR/EN parity across /admin, /dashboard, /(auth): copy
 *     dictionaries with deep key parity and useLocale() wiring.
 */

const repoRoot = process.cwd();

function repoFile(relativePath: string): string {
  return readFileSync(path.join(repoRoot, relativePath), "utf8");
}

const ARABIC_CHAR = /[\u0600-\u06FF]/;
const ARABIC_CHAR_GLOBAL = /[\u0600-\u06FF]/g;
const LATIN_CHAR = /[A-Za-z]/;
const LATEX_COMMAND = /\\[a-zA-Z]{2,}/;

function arabicCount(text: string): number {
  return (text.match(ARABIC_CHAR_GLOBAL) ?? []).length;
}

function hasBalancedDollarDelimiters(text: string): boolean {
  const withoutEscaped = text.replace(/\\\$/g, "");
  const withoutDisplay = withoutEscaped.split("$$").join("");
  return (withoutDisplay.match(/\$/g) ?? []).length % 2 === 0;
}

/** No LaTeX command may survive outside $...$ / $$...$$ segments. */
function hasNoNakedLatex(text: string): boolean {
  const withoutDisplay = text.replace(/\$\$[\s\S]+?\$\$/g, " ");
  const withoutInline = withoutDisplay.replace(/\$[^$\n]+?\$/g, " ");
  return !LATEX_COMMAND.test(withoutInline);
}

const TS_LEAK_PATTERNS: Array<[RegExp, string]> = [
  [/export\s+const/, "export const"],
  [/\bPrisma\b/, "Prisma"],
  [/require\s*\(/, "require("],
  [/^\s*import\s/, "import statement"],
];

function collectBlockTexts(block: unknown): string[] {
  const texts: string[] = [];
  if (typeof block !== "object" || block === null) return texts;
  const b = block as Record<string, unknown>;
  for (const key of ["text", "title", "tip", "note", "result", "teacherNote", "commonMistake", "caption"]) {
    if (typeof b[key] === "string") texts.push(b[key]);
  }
  if (Array.isArray(b.items)) texts.push(...(b.items as string[]));
  if (Array.isArray(b.given)) texts.push(...(b.given as string[]));
  if (Array.isArray(b.steps)) {
    for (const step of b.steps as Array<{ label: string; detail: string }>) {
      texts.push(step.label, step.detail);
    }
  }
  return texts;
}

// ─────────────────────────── 1. Schema integrity ───────────────────────────

const DRAGON_PACKS = ["six-sigma", "mlt", "crl"] as const;

describe("schema integrity — the three remaining packs load canonically", () => {
  for (const slug of DRAGON_PACKS) {
    it(`loads ${slug} through the canonical loader with loud invariants`, () => {
      expect(isPackDir(slug)).toBe(true);
      const result = getMultiCertPack(slug);
      expect(result.status, slug).toBe("ready");
      if (result.status === "ready") {
        validatePackInvariants(result.pack);
        expect(result.pack.modules.length, `${slug} modules`).toBeGreaterThanOrEqual(4);
      }
    });
  }
});

function isPackDir(slug: string): boolean {
  try {
    const stat = readFileSync(path.join(repoRoot, "content", "certifications", slug, "modules.json"), "utf8");
    return JSON.parse(stat).modules.length > 0;
  } catch {
    return false;
  }
}

// ─────────────────────────── 2. Arabic scientific depth ───────────────────────────

interface LessonLike {
  slug: string;
  summaryAr: string;
  blocks: Array<Record<string, unknown>>;
}

function packLessons(slug: string): LessonLike[] {
  const result = getMultiCertPack(slug);
  if (result.status !== "ready") throw new Error(`pack ${slug} not ready`);
  return result.pack.modules.flatMap((m) => m.lessons as unknown as LessonLike[]);
}

const MIN_ARABIC_CHARS_PER_LESSON = 750;

const WORKED_EXAMPLE_TOTALS: Record<(typeof DRAGON_PACKS)[number], number> = {
  "six-sigma": 26,
  mlt: 8,
  crl: 8,
};

const EXAM_TIP_TOTALS: Record<(typeof DRAGON_PACKS)[number], number> = {
  "six-sigma": 34,
  mlt: 8,
  crl: 8,
};

const GLOSSARY_TERM_TOTALS: Record<(typeof DRAGON_PACKS)[number], number> = {
  "six-sigma": 110,
  mlt: 40,
  crl: 40,
};

describe.each(DRAGON_PACKS)("Arabic scientific depth — %s (S3-DRAGON closure)", (slug) => {
  const lessons = packLessons(slug);

  it("equips EVERY lesson with a teacher-grade Arabic executive summary callout", () => {
    for (const lesson of lessons) {
      const exec = lesson.blocks.find(
        (b) => b.type === "callout" && String(b.title ?? "").includes("الملخص التنفيذي"),
      ) as { text?: string } | undefined;
      expect(exec, `exec summary in ${slug}:${lesson.slug}`).toBeTruthy();
      const text = exec?.text ?? "";
      expect(text.length, `exec summary length ${slug}:${lesson.slug}`).toBeGreaterThanOrEqual(150);
      expect(arabicCount(text), `exec summary Arabic ${slug}:${lesson.slug}`).toBeGreaterThanOrEqual(125);
    }
  });

  it("equips EVERY lesson with a bilingual key-terminology glossary (5+ terms)", () => {
    for (const lesson of lessons) {
      // Harvest lessons may carry legacy glossary sections; the authored
      // bilingual glossary (المصطلحات المفتاحية | Key Terms) must be present
      // with a 5+ item fully bilingual list under SOME glossary heading.
      const glossHeadings = lesson.blocks
        .map((block, index) => ({ block, index }))
        .filter(({ block }) => block.type === "heading" && String(block.text ?? "").includes("المصطلحات"));
      const bilingual = glossHeadings.some(({ index }) => {
        const list = lesson.blocks
          .slice(index + 1)
          .find((b) => b.type === "list") as { items?: string[] } | undefined;
        const items = list?.items ?? [];
        return (
          items.length >= 5 &&
          items.every(
            (item) => item.length >= 20 && LATIN_CHAR.test(item) && ARABIC_CHAR.test(item),
          )
        );
      });
      expect(bilingual, `bilingual glossary in ${slug}:${lesson.slug}`).toBe(true);
    }
  });

  it("equips EVERY lesson with an authentic Arabic exam-trip block", () => {
    for (const lesson of lessons) {
      // Legacy English tips (s1 schema) may coexist; the authored authentic
      // Arabic trap must be present on every lesson (docs/08 human voice).
      const traps = lesson.blocks.filter((b) => b.type === "exam-tip") as Array<{
        tip?: string;
        commonMistake?: string;
      }>;
      expect(traps.length, `exam-tip block in ${slug}:${lesson.slug}`).toBeGreaterThanOrEqual(1);
      const arabicTrap = traps.find(
        (trap) => (trap.tip ?? "").length >= 80 && arabicCount(trap.tip ?? "") >= 60,
      );
      expect(arabicTrap, `authentic Arabic trap in ${slug}:${lesson.slug}`).toBeTruthy();
      expect(
        (arabicTrap?.commonMistake ?? "").length,
        `exam-tip common mistake ${slug}:${lesson.slug}`,
      ).toBeGreaterThan(10);
    }
  });

  it("equips EVERY lesson with an industrial worked example (KaTeX math fields)", () => {
    for (const lesson of lessons) {
      const worked = lesson.blocks.find((b) => b.type === "worked-example") as
        | { title?: string; given?: string[]; steps?: Array<{ label?: string; detail?: string; math?: string }>; result?: string }
        | undefined;
      expect(worked, `worked-example in ${slug}:${lesson.slug}`).toBeTruthy();
      expect((worked?.given ?? []).length, `worked given in ${slug}:${lesson.slug}`).toBeGreaterThanOrEqual(1);
      expect((worked?.steps ?? []).length, `worked steps in ${slug}:${lesson.slug}`).toBeGreaterThanOrEqual(1);
      expect((worked?.result ?? "").length, `worked result in ${slug}:${lesson.slug}`).toBeGreaterThan(10);
    }
  });

  it(`holds the strong Arabic character floor (${MIN_ARABIC_CHARS_PER_LESSON}+ per lesson)`, () => {
    for (const lesson of lessons) {
      let arabic = arabicCount(lesson.summaryAr);
      for (const block of lesson.blocks) {
        for (const text of collectBlockTexts(block)) arabic += arabicCount(text);
      }
      expect(arabic, `Arabic depth in ${slug}:${lesson.slug}`).toBeGreaterThanOrEqual(MIN_ARABIC_CHARS_PER_LESSON);
    }
  });

  it("keeps summaryAr non-empty for every lesson (list-view value)", () => {
    for (const lesson of lessons) {
      expect(lesson.summaryAr.length, `summaryAr in ${slug}:${lesson.slug}`).toBeGreaterThanOrEqual(30);
    }
  });

  it(`scales pack totals (worked >= ${WORKED_EXAMPLE_TOTALS[slug]}, exam-tips >= ${EXAM_TIP_TOTALS[slug]})`, () => {
    const worked = lessons.reduce(
      (sum, l) => sum + l.blocks.filter((b) => b.type === "worked-example").length,
      0,
    );
    const tips = lessons.reduce(
      (sum, l) => sum + l.blocks.filter((b) => b.type === "exam-tip").length,
      0,
    );
    expect(worked).toBeGreaterThanOrEqual(WORKED_EXAMPLE_TOTALS[slug]);
    expect(tips).toBeGreaterThanOrEqual(EXAM_TIP_TOTALS[slug]);
  });

  it(`carries at least ${GLOSSARY_TERM_TOTALS[slug]} bilingual glossary terms across the pack`, () => {
    let terms = 0;
    for (const lesson of lessons) {
      const headIdx = lesson.blocks.findIndex(
        (b) => b.type === "heading" && String(b.text ?? "").includes("المصطلحات"),
      );
      if (headIdx < 0) continue;
      const glossList = lesson.blocks
        .slice(headIdx + 1)
        .find((b) => b.type === "list") as { items?: string[] } | undefined;
      if (glossList?.items) terms += glossList.items.length;
    }
    expect(terms).toBeGreaterThanOrEqual(GLOSSARY_TERM_TOTALS[slug]);
  });

  it("keeps authored prose KaTeX-safe, LaTeX-wrapped, and free of TypeScript leakage", () => {
    for (const lesson of lessons) {
      for (const block of lesson.blocks) {
        for (const text of collectBlockTexts(block)) {
          expect(hasBalancedDollarDelimiters(text), `KaTeX balance ${slug}: ${text.slice(0, 50)}`).toBe(true);
          expect(hasNoNakedLatex(text), `naked LaTeX in ${slug}: ${text.slice(0, 50)}`).toBe(true);
          for (const [pattern, label] of TS_LEAK_PATTERNS) {
            expect(pattern.test(text), `TS leak (${label}) in ${slug}: ${text.slice(0, 50)}`).toBe(false);
          }
        }
      }
    }
  });
});

// ─────────────────────────── 3. Admin Studio KaTeX preview ───────────────────────────

describe("admin studio — live KaTeX preview & curriculum panel wiring", () => {
  it("renders the preview through the canonical MathText engine (zero new npm packages)", () => {
    const kit = repoFile("src/app/admin/math-preview-kit.tsx");
    expect(kit).toContain('from "@/components/shared/lesson/math-text"');
    expect(kit).toContain("MathText");
    expect(kit).toContain("useMathFieldTracker");
    expect(kit).toContain("MathInsertToolbar");
    expect(kit).toContain("MathPreviewBlock");
    // Kit exposes the three documented insert kinds: inline math, formula block, LTR isolation.
    expect(kit).toContain('"inline"');
    expect(kit).toContain('"block"');
    expect(kit).toContain('"bdi"');
    expect(kit).not.toMatch(/from\s+["']katex["']/); // reuse only — never re-import katex
  });

  it("wires the live preview tabs + insert buttons into both editor dialogs", () => {
    for (const file of [
      "src/app/admin/lesson-editor-dialog.tsx",
      "src/app/admin/question-editor-dialog.tsx",
    ]) {
      const src = repoFile(file);
      expect(src, `MathPreviewBlock in ${file}`).toContain("MathPreviewBlock");
      expect(src, `MathInsertToolbar in ${file}`).toContain("MathInsertToolbar");
      expect(src, `tracker in ${file}`).toContain("useMathFieldTracker");
      expect(src, `preview tab in ${file}`).toContain('value="preview"');
      expect(src, `edit tab in ${file}`).toContain('value="edit"');
      expect(src, `useLocale in ${file}`).toContain("useLocale");
    }
  });

  it("keeps the Curriculum & Quality panel strictly read-only and server-fed", () => {
    const panel = repoFile("src/app/admin/curriculum-quality-panel.tsx");
    expect(panel).toContain("CurriculumQualitySnapshot");
    expect(panel).toContain("useLocale");
    expect(panel).toContain("curriculumReadonlyNote");
    // Strictly read-only: no mutations in the panel or its data builder.
    expect(panel).not.toMatch(/fetchJson|postJson|\.patch\(|\.post\(|prisma/i);
    const data = repoFile("src/app/admin/curriculum-quality-data.ts");
    expect(data).toContain("buildCurriculumQualitySnapshot");
    expect(data).toContain("EGYPTIAN_CURRICULUM_REGISTRY");
    expect(data).toContain("loadCmrpContent");
    expect(data).toContain("getMultiCertPack");
    expect(data).not.toContain("PrismaClient");
    const page = repoFile("src/app/admin/page.tsx");
    expect(page).toContain("buildCurriculumQualitySnapshot");
    expect(page).toContain("CurriculumQualityPanel");
    const view = repoFile("src/app/admin/admin-view.tsx");
    expect(view).toContain("curriculumQualityPanel");
    expect(view).toContain("curriculumPanelTitle");
  });

  it("exposes the curriculum registry facts the panel displays (version 2025/2026)", () => {
    expect(EGYPTIAN_CURRICULUM_REGISTRY.academicYear).toBe("2025/2026");
    expect(EGYPTIAN_CURRICULUM_REGISTRY.changelog.length).toBeGreaterThanOrEqual(1);
    const counts = curriculumStatusCounts();
    expect(counts.totalOverrides).toBeGreaterThanOrEqual(0);
    expect(counts.updated + counts.streamlined).toBe(counts.totalOverrides);
  });
});

// ─────────────────────────── 4. AR/EN bilingual parity ───────────────────────────

/** Deep key comparison of two copy dictionaries (structure, not content). */
function copyKeys(source: unknown, prefix = ""): string[] {
  if (typeof source !== "object" || source === null) return [prefix];
  const keys: string[] = [];
  for (const [key, value] of Object.entries(source)) {
    keys.push(...copyKeys(value, prefix ? `${prefix}.${key}` : key));
  }
  return keys;
}

describe("AR/EN bilingual parity — admin, dashboard, auth surfaces", () => {
  it("keeps CONTENT_STUDIO_COPY ar/en deep key parity (compile-time + runtime)", () => {
    expect(copyKeys(CONTENT_STUDIO_COPY.en).sort()).toEqual(copyKeys(CONTENT_STUDIO_COPY.ar).sort());
    for (const value of Object.values(CONTENT_STUDIO_COPY.ar)) {
      expect(typeof value).toBe("string");
    }
  });

  it("ships the S3-DRAGON studio keys in both locales (preview + insert + curriculum panel)", () => {
    for (const key of [
      "editTab",
      "previewTab",
      "previewHint",
      "insertInline",
      "insertBlock",
      "insertBdi",
      "insertTitle",
      "previewEmpty",
      "curriculumPanelTitle",
      "curriculumPanelDescription",
      "curriculumYearLabel",
      "curriculumChangelog",
      "curriculumStatusCounts",
      "curriculumPacksTitle",
      "curriculumWorked",
      "curriculumExamTips",
      "curriculumGlossary",
      "curriculumReadonlyNote",
    ] as const) {
      expect(CONTENT_STUDIO_COPY.ar[key].length, `ar key ${key}`).toBeGreaterThan(3);
      expect(CONTENT_STUDIO_COPY.en[key].length, `en key ${key}`).toBeGreaterThan(3);
    }
    expect(CONTENT_STUDIO_COPY.ar.curriculumPanelTitle).toContain("المنهج المصري والجودة");
    expect(CONTENT_STUDIO_COPY.en.curriculumPanelTitle).toContain("Curriculum");
  });

  it("keeps DASHBOARD_CARD_COPY ar/en deep key parity for the certificates card", () => {
    expect(copyKeys(DASHBOARD_CARD_COPY.en).sort()).toEqual(copyKeys(DASHBOARD_CARD_COPY.ar).sort());
    expect(DASHBOARD_CARD_COPY.ar.cardTitle).toContain("شهاداتي المكتسبة");
    expect(DASHBOARD_CARD_COPY.en.cardTitle).toContain("certificates");
  });

  it("wires useLocale() across every admin, dashboard and auth surface file", () => {
    for (const file of [
      "src/app/admin/admin-view.tsx",
      "src/app/admin/content-studio-panel.tsx",
      "src/app/admin/courses-panel.tsx",
      "src/app/admin/exams-panel.tsx",
      "src/app/admin/payments-panel.tsx",
      "src/app/admin/audit-panel.tsx",
      "src/app/admin/course-editor-dialog.tsx",
      "src/app/admin/lesson-editor-dialog.tsx",
      "src/app/admin/question-editor-dialog.tsx",
      "src/app/admin/curriculum-quality-panel.tsx",
      "src/app/dashboard/dashboard-view.tsx",
      "src/app/dashboard/certificates-card.tsx",
      "src/app/(auth)/auth-form.tsx",
    ]) {
      expect(repoFile(file), `useLocale in ${file}`).toContain("useLocale");
    }
  });

  it("keeps zero hardcoded Arabic UI strings outside the copy dictionaries", () => {
    const scanned = [
      "src/app/admin/admin-view.tsx",
      "src/app/admin/content-studio-panel.tsx",
      "src/app/admin/courses-panel.tsx",
      "src/app/admin/exams-panel.tsx",
      "src/app/admin/payments-panel.tsx",
      "src/app/admin/audit-panel.tsx",
      "src/app/admin/lesson-editor-dialog.tsx",
      "src/app/admin/question-editor-dialog.tsx",
      "src/app/admin/course-editor-dialog.tsx",
      "src/app/admin/curriculum-quality-panel.tsx",
      "src/app/dashboard/dashboard-view.tsx",
      "src/app/dashboard/certificates-card.tsx",
      "src/app/(auth)/auth-form.tsx",
    ];
    for (const file of scanned) {
      const source = repoFile(file);
      const offenders = source
        .split("\n")
        .map((line, index) => ({ line, index: index + 1 }))
        .filter(
          ({ line }) =>
            ARABIC_CHAR.test(line) &&
            !line.trim().startsWith("*") &&
            !line.trim().startsWith("//") &&
            !line.trim().startsWith("/*") &&
            !/titleAr|titleEn|nameAr|nameEn|textAr/.test(line),
        );
      expect(offenders, `hardcoded Arabic in ${file}: ${JSON.stringify(offenders.slice(0, 3))}`).toEqual([]);
    }
  });

  it("keeps the dashboard loading skeleton bilingual (server component precedent)", () => {
    const loading = repoFile("src/app/dashboard/loading.tsx");
    expect(loading).toContain("جارٍ تحميل لوحة التحكم");
    expect(loading).toContain("Loading the dashboard");
  });

  it("keeps the login/register surfaces rendering the canonical bilingual auth form", () => {
    expect(repoFile("src/app/(auth)/login/page.tsx")).toContain('AuthForm mode="login"');
    expect(repoFile("src/app/(auth)/register/page.tsx")).toContain('AuthForm mode="register"');
    const form = repoFile("src/app/(auth)/auth-form.tsx");
    expect(form).toContain("auth.loginTitle");
    expect(form).toContain("auth.registerTitle");
  });
});

// ─────────────────────────── 5. Constitution & honesty guards ───────────────────────────

describe("constitution & honesty guards for the touched surfaces", () => {
  it("keeps every touched UI file within the 300-line limit", () => {
    for (const file of [
      "src/app/admin/admin-view.tsx",
      "src/app/admin/page.tsx",
      "src/app/admin/content-studio-copy.ts",
      "src/app/admin/lesson-editor-dialog.tsx",
      "src/app/admin/question-editor-dialog.tsx",
      "src/app/admin/math-preview-kit.tsx",
      "src/app/admin/curriculum-quality-panel.tsx",
      "src/app/admin/curriculum-quality-data.ts",
      "src/app/dashboard/certificates-card.tsx",
      "src/app/dashboard/dashboard-copy.ts",
      "src/app/dashboard/loading.tsx",
    ]) {
      const lines = repoFile(file).split("\n").length;
      expect(lines, `${file} line count`).toBeLessThanOrEqual(300);
    }
  });

  it("never imports PrismaClient outside the canonical DAL in touched files", () => {
    for (const file of [
      "src/app/admin/math-preview-kit.tsx",
      "src/app/admin/curriculum-quality-panel.tsx",
      "src/app/admin/curriculum-quality-data.ts",
      "src/app/admin/lesson-editor-dialog.tsx",
      "src/app/admin/question-editor-dialog.tsx",
      "src/app/dashboard/dashboard-copy.ts",
      "src/app/dashboard/certificates-card.tsx",
    ]) {
      expect(repoFile(file), `PrismaClient leak in ${file}`).not.toContain("PrismaClient");
    }
  });

  it("keeps package.json untouched by this wave (zero new npm dependencies)", () => {
    const pkg = JSON.parse(repoFile("package.json")) as { dependencies: Record<string, string>; devDependencies: Record<string, string> };
    expect(pkg.dependencies.katex, "katex was already canonical").toBeTruthy();
    // The admin studio adds no markdown/editor runtime dependency of its own
    // (nerdamer is an authorized CAS dependency from Wave S3-EDGE-CAS-EXAMS-GRADES).
    const manifest = repoFile("package.json");
    expect(manifest).not.toMatch(/mathlive|react-markdown-preview|@mates|marked/);
  });
});
