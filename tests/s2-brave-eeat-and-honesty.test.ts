import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { COPY_AR, portalCopyOf } from "@/lib/i18n-copy-ar";
import { COPY_EN } from "@/lib/i18n-copy-en";
import {
  EGYPTIAN_CURRICULUM_REGISTRY,
  curriculumLessonStatus,
  curriculumStatusCounts,
  curriculumStatusLabel,
  curriculumUnitStatus,
} from "@/lib/curriculum-version";
import { ABOUT_COPY_AR, ABOUT_COPY_EN } from "@/app/about/copy";
import { TRUST_COPY_AR, TRUST_COPY_EN } from "@/components/shared/trust/trust-copy";
import { getSubjectCurriculum } from "@/domains/school/core/curriculum-service";
import sitemap from "@/app/sitemap";

/**
 * Wave S2-BRAVE-EEAT-AND-CURRICULUM-VERSIONING acceptance tests:
 *  1. Automated Anti-Fake-AI & honesty guard (docs/08 §1): a full scan of
 *     src/ + public/ proves ZERO unbacked paid-AI marketing claims, zero AI
 *     vendor API references, and zero AI SDK dependencies — and the honesty
 *     chips themselves are present in both locales.
 *  2. /about authority page: metadata, canonical, sitemap discovery, footer
 *     link, bilingual footer key, and the AboutPage/EducationalOrganization
 *     JSON-LD enhancement.
 *  3. Egyptian curriculum versioning registry integrity: academic year
 *     2025/2026, verified dates, and every status override referencing REAL
 *     unit/lesson slugs from the canonical curriculum service (zero fake
 *     slugs) with correct resolution semantics.
 *  4. Reusable trust badges + full AR/EN copy parity (about copy, trust
 *     copy) with E-E-A-T standards coverage (SMRP/ISO 55000/IEC/NEC/ASME/API).
 */

const ROOT = process.cwd();
const SCANNED_EXTENSIONS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".css",
  ".json",
  ".txt",
  ".html",
  ".xml",
  ".md",
  ".webmanifest",
]);

/** Unbacked paid-AI claims / vendor API tokens — docs/08 §1 mandatory rule. */
const FORBIDDEN_PATTERNS: ReadonlyArray<{ regex: RegExp; label: string }> = [
  { regex: /openai/i, label: "OpenAI vendor/API reference" },
  { regex: /anthropic/i, label: "Anthropic vendor/API reference" },
  { regex: /gemini/i, label: "Gemini vendor/API reference" },
  { regex: /chatgpt/i, label: "ChatGPT marketing reference" },
  { regex: /ai-powered/i, label: "unbacked 'ai-powered' claim" },
  { regex: /ai-generated/i, label: "unbacked 'ai-generated' claim" },
  { regex: /ai generated/i, label: "unbacked 'AI generated' claim" },
  { regex: /generative ai/i, label: "unbacked 'generative AI' claim" },
  { regex: /توليد بالذكاء الاصطناعي/, label: "وعد غير مدعوم: توليد بالذكاء الاصطناعي" },
  { regex: /مدعوم بالذكاء الاصطناعي/, label: "وعد غير مدعوم: مدعوم بالذكاء الاصطناعي" },
  { regex: /مساعد ذكي/, label: "وعد غير مدعوم: مساعد ذكي" },
  { regex: /ذكاء اصطناعي توليدي/, label: "وعد غير مدعوم: ذكاء اصطناعي توليدي" },
];

interface ScannedFile {
  relPath: string;
  content: string;
}

function collectScannableFiles(relDir: string): ScannedFile[] {
  const absoluteDir = path.join(ROOT, relDir);
  const files: ScannedFile[] = [];
  function walk(dir: string) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (!SCANNED_EXTENSIONS.has(path.extname(entry.name))) continue;
      files.push({
        relPath: path.relative(ROOT, full),
        content: fs.readFileSync(full, "utf8"),
      });
    }
  }
  walk(absoluteDir);
  return files;
}

function collectKeys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    collectKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

function readSource(relPath: string): string {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function sitemapPaths(): string[] {
  return sitemap().map((entry) => new URL(entry.url).pathname);
}

describe("Anti-Fake-AI & honesty guard (docs/08 §1)", () => {
  it("finds ZERO unbacked AI claims or vendor API tokens in src/ and public/", () => {
    const files = [...collectScannableFiles("src"), ...collectScannableFiles("public")];
    expect(files.length).toBeGreaterThan(100); // scanner sanity — must touch the real tree
    const violations: string[] = [];
    for (const file of files) {
      for (const { regex, label } of FORBIDDEN_PATTERNS) {
        if (regex.test(file.content)) {
          violations.push(`${file.relPath}: ${label}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it("keeps package.json free of any AI SDK dependency (zero dead AI stubs)", () => {
    const pkg = JSON.parse(readSource("package.json")) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    const allDeps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
    const aiDeps = allDeps.filter((name) =>
      /^(openai|anthropic|@anthropic-ai|@ai-sdk|cohere|google-auth-library|google-generativeai)/.test(name),
    );
    expect(aiDeps).toEqual([]);
  });

  it("ships the honesty chips in both locales (deterministic + no unbacked promises)", () => {
    for (const copy of [TRUST_COPY_AR, TRUST_COPY_EN]) {
      expect(copy.deterministicChip).toContain("100%");
      expect(copy.methodologyLink).toBeTruthy();
    }
    expect(TRUST_COPY_AR.honestAiChip).toContain("صفر وعود");
    expect(TRUST_COPY_AR.deterministicChip).toContain("حتمية");
    expect(TRUST_COPY_EN.honestAiChip.toLowerCase()).toContain("zero");
    expect(TRUST_COPY_EN.deterministicChip.toLowerCase()).toContain("deterministic");
  });

  it("keeps the /about honesty section claim-free wording in both locales", () => {
    const honestyTexts = [
      ABOUT_COPY_AR.honesty.title,
      ABOUT_COPY_AR.honesty.intro,
      ...ABOUT_COPY_AR.honesty.commitments.flatMap((c) => [c.title, c.description]),
      ABOUT_COPY_EN.honesty.title,
      ABOUT_COPY_EN.honesty.intro,
      ...ABOUT_COPY_EN.honesty.commitments.flatMap((c) => [c.title, c.description]),
    ];
    for (const text of honestyTexts) {
      for (const { regex, label } of FORBIDDEN_PATTERNS) {
        expect(regex.test(text), `${label} leaked into honesty copy: "${text.slice(0, 60)}"`).toBe(false);
      }
    }
  });
});

describe("/about authority page — metadata & discovery (S2-Brave)", () => {
  it("declares strong AR metadata with the canonical /about route", () => {
    const pageSource = readSource("src/app/about/page.tsx");
    expect(pageSource).toContain('alternates: { canonical: "/about" }');
    expect(pageSource).toContain("عن المنهجية والخبراء");
    expect(pageSource).toContain("هيئة التحرير الهندسية والتعليمية");
    const titleMatch = pageSource.match(/title: "([^"]+)"/);
    expect(titleMatch).not.toBeNull();
    expect(titleMatch?.[1].length ?? 0).toBeGreaterThan(40);
    expect(pageSource).toContain("SMRP");
    expect(pageSource).toContain("2025/2026");
  });

  it("exposes /about in the canonical sitemap", () => {
    expect(sitemapPaths()).toContain("/about");
  });

  it("links /about from the shell footer via the bilingual footer key", () => {
    const footerSource = readSource("src/components/shared/shell/shell-footer.tsx");
    expect(footerSource).toContain('href: "/about"');
    expect(footerSource).toContain('portalKey: "footerAbout"');
    const arPortals = portalCopyOf(COPY_AR).portals;
    const enPortals = portalCopyOf(COPY_EN).portals;
    expect(arPortals.footerAbout).toBe("عن المنهجية والخبراء");
    expect(enPortals.footerAbout).toBe("Methodology & Experts");
  });

  it("enhances JSON-LD with an AboutPage + EducationalOrganization graph", () => {
    const jsonLdSource = readSource("src/app/about/about-json-ld.tsx");
    expect(jsonLdSource).toContain('"AboutPage"');
    expect(jsonLdSource).toContain('"EducationalOrganization"');
    expect(jsonLdSource).toContain("lastReviewed");
    expect(jsonLdSource).toContain("knowsAbout");
    expect(jsonLdSource).toContain("NEC");
    expect(jsonLdSource).toContain("ISO 55000");
  });
});

describe("Egyptian curriculum versioning registry integrity (S2-Brave)", () => {
  const curriculumBySubject = {
    math: getSubjectCurriculum("math"),
    physics: getSubjectCurriculum("physics"),
  };

  function unitExists(subject: "math" | "physics", unitSlug: string): boolean {
    return curriculumBySubject[subject].units.some((unit) => unit.slug === unitSlug);
  }

  it("declares the 2025/2026 ministry year with a verifiable verification date", () => {
    expect(EGYPTIAN_CURRICULUM_REGISTRY.academicYear).toBe("2025/2026");
    expect(EGYPTIAN_CURRICULUM_REGISTRY.lastVerifiedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const verified = new Date(`${EGYPTIAN_CURRICULUM_REGISTRY.lastVerifiedAt}T00:00:00Z`);
    expect(Number.isNaN(verified.getTime())).toBe(false);
    expect(verified.getTime()).toBeLessThanOrEqual(Date.now());
    expect(EGYPTIAN_CURRICULUM_REGISTRY.authority.ar).toContain("وزارة التربية والتعليم");
  });

  it("records at least one dated changelog entry with bilingual facts", () => {
    expect(EGYPTIAN_CURRICULUM_REGISTRY.changelog.length).toBeGreaterThan(0);
    for (const entry of EGYPTIAN_CURRICULUM_REGISTRY.changelog) {
      expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(entry.title.ar).toBeTruthy();
      expect(entry.title.en).toBeTruthy();
      expect(entry.detail.ar).toBeTruthy();
      expect(entry.detail.en).toBeTruthy();
    }
  });

  it("references only REAL unit/lesson slugs from the canonical curriculum (zero fake slugs)", () => {
    const registry = EGYPTIAN_CURRICULUM_REGISTRY;
    expect(registry.statusOverrides.length).toBeGreaterThan(0);
    for (const override of registry.statusOverrides) {
      const subject = override.subject;
      expect(["math", "physics"]).toContain(subject);
      expect(unitExists(subject, override.unitSlug), `unknown unit slug: ${override.unitSlug}`).toBe(
        true,
      );
      if (override.scope === "lesson") {
        expect(override.lessonSlug, "lesson override must carry lessonSlug").toBeTruthy();
        const unit = curriculumBySubject[subject].units.find((u) => u.slug === override.unitSlug);
        expect(
          unit?.lessons.some((lesson) => lesson.slug === override.lessonSlug),
          `unknown lesson slug "${override.lessonSlug}" in unit ${override.unitSlug}`,
        ).toBe(true);
      }
    }
  });

  it("resolves statuses with correct semantics (override wins, default active, unit propagates)", () => {
    expect(curriculumUnitStatus("math", "statics-applied")).toBe("updated");
    expect(curriculumUnitStatus("math", "dynamics-applied")).toBe("updated");
    expect(curriculumUnitStatus("physics", "ohm-circuits")).toBe("active");
    expect(curriculumUnitStatus("math", "not-a-real-unit")).toBe("active");
    // Lessons inherit their unit's status when no lesson-level override exists.
    const staticsUnit = curriculumBySubject.math.units.find((u) => u.slug === "statics-applied");
    expect(staticsUnit).toBeDefined();
    expect(curriculumLessonStatus("math", "statics-applied", staticsUnit!.lessons[0].slug)).toBe(
      "updated",
    );
    const algebraUnit = curriculumBySubject.math.units.find((u) => u.slug === "algebra-foundations");
    expect(curriculumLessonStatus("math", "algebra-foundations", algebraUnit!.lessons[0].slug)).toBe(
      "active",
    );
  });

  it("publishes honest status counts and bilingual labels for all three statuses", () => {
    const counts = curriculumStatusCounts();
    expect(counts.updated).toBe(2); // statics-applied + dynamics-applied (repo-grounded)
    expect(counts.streamlined).toBe(0); // no grounded streamlining recorded yet
    expect(counts.totalOverrides).toBe(EGYPTIAN_CURRICULUM_REGISTRY.statusOverrides.length);
    for (const status of ["active", "updated", "streamlined"] as const) {
      expect(curriculumStatusLabel(status, "ar")).toBeTruthy();
      expect(curriculumStatusLabel(status, "en")).toBeTruthy();
    }
    expect(curriculumStatusLabel("updated", "ar")).toContain("معد");
    expect(curriculumStatusLabel("streamlined", "ar")).toContain("مُبسَّط");
  });
});

describe("Trust badges & AR/EN copy parity (S2-Brave E-E-A-T)", () => {
  it("ships both reusable trust badges as client components", () => {
    const badgeSource = readSource("src/components/shared/trust/curriculum-version-badge.tsx");
    const editorialSource = readSource("src/components/shared/trust/editorial-trust-badge.tsx");
    expect(badgeSource.startsWith('"use client";')).toBe(true);
    expect(editorialSource.startsWith('"use client";')).toBe(true);
    expect(badgeSource).toContain("CurriculumVersionBadge");
    expect(editorialSource).toContain("EditorialTrustBadge");
    expect(badgeSource).toContain("curriculumLessonStatus");
    expect(editorialSource).toContain("EGYPTIAN_CURRICULUM_REGISTRY");
  });

  it("keeps full AR/EN key parity for the about copy, trust copy, and portals", () => {
    expect(collectKeys(ABOUT_COPY_EN).sort()).toEqual(collectKeys(ABOUT_COPY_AR).sort());
    expect(collectKeys(TRUST_COPY_EN).sort()).toEqual(collectKeys(TRUST_COPY_AR).sort());
    expect(collectKeys(COPY_EN.portals).sort()).toEqual(collectKeys(COPY_AR.portals).sort());
  });

  it("covers the six referenced international standards in both locales", () => {
    const codes = ["SMRP", "ISO 55000", "IEC", "NEC", "ASME", "API"];
    for (const copy of [ABOUT_COPY_AR, ABOUT_COPY_EN]) {
      expect(copy.standards.items.map((item) => item.code)).toEqual(codes);
      for (const item of copy.standards.items) {
        expect(item.name).toBeTruthy();
        expect(item.description.length).toBeGreaterThan(40);
      }
    }
  });

  it("documents the 5-station editorial process and the 4 honesty commitments", () => {
    for (const copy of [ABOUT_COPY_AR, ABOUT_COPY_EN]) {
      expect(copy.editorial.steps).toHaveLength(5);
      expect(copy.honesty.commitments).toHaveLength(4);
      expect(copy.identity.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(copy.school.highlights).toHaveLength(4);
      expect(copy.cta.links.map((link) => link.href)).toEqual([
        "/certifications",
        "/engineering",
        "/school",
        "/free-tools",
      ]);
    }
  });
});
