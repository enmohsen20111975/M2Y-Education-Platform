import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ADMIN_LINK,
  NAV_PORTALS,
  planPrimaryNav,
  type NavPortalPlan,
} from "@/components/shared/shell/nav-model";
import { COPY_AR } from "@/lib/i18n-copy-ar";
import { COPY_EN } from "@/lib/i18n-copy-en";
import { HOME_COPY_AR, HOME_COPY_EN } from "@/app/_home/copy";
import { computePlatformStats, FREE_TOOL_ROUTES, SIMULATOR_ROUTES } from "@/app/_home/platform-stats";
import { CERTIFICATION_CATALOG } from "@/domains/certifications/catalog-registry";
import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";
import { listAcademyCourses } from "@/domains/engineering/academy/academy-service";
import sitemap from "@/app/sitemap";

/**
 * Wave S1-BRAVE-IA-NAV-HOME acceptance tests:
 *  1. NAV_PORTALS exposes every real platform wing cleanly (7 engineers +
 *     3 school wings, free-tools hub with 4 tools) with zero `/admin` leak.
 *  2. Arabic/English copy parity for every nav key, with real counts in the
 *     labels (7 / 20 / 298 / 22 / 400).
 *  3. Dynamic platform stats computed from canonical registries — no stale
 *     hardcoded counts (2 simulators / 3 free tools / 5 courses are dead).
 *  4. Sitemap + llms.txt + llms-full.txt cover the new P2-B routes.
 */

const ENGINEERS_WINGS = [
  "/certifications",
  "/engineering",
  "/engineering/pipelines",
  "/engineering/equations",
  "/engineering/scientific",
  "/engineering/simulators",
  "/engineering/academy",
] as const;

const SCHOOL_WINGS = ["/school", "/school/videos", "/school/labs"] as const;

const FREE_WINGS = [
  "/free-tools",
  "/free-tools/data-analyzer",
  "/free-tools/pdf",
  "/free-tools/diagram-studio",
  "/free-tools/report-builder",
] as const;

function portalById(id: NavPortalPlan["id"]): NavPortalPlan {
  const portal = NAV_PORTALS.find((entry) => entry.id === id);
  if (!portal) throw new Error(`NAV_PORTALS is missing the "${id}" portal`);
  return portal;
}

function collectKeys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    collectKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

function sitemapPaths(): string[] {
  return sitemap().map((entry) => new URL(entry.url).pathname);
}

describe("NAV_PORTALS completeness (S1-Brave IA)", () => {
  it("exposes exactly the three commercial pillars in order", () => {
    expect(NAV_PORTALS.map((portal) => portal.id)).toEqual(["engineers", "school", "free"]);
  });

  it("exposes all 7 engineers wings with no hidden wing", () => {
    expect(portalById("engineers").children.map((child) => child.href)).toEqual([...ENGINEERS_WINGS]);
  });

  it("exposes the 3 high-school wings including the video academy", () => {
    expect(portalById("school").children.map((child) => child.href)).toEqual([...SCHOOL_WINGS]);
  });

  it("exposes the free-tools hub with all 4 browser-native tools", () => {
    expect(portalById("free").children.map((child) => child.href)).toEqual([...FREE_WINGS]);
    expect(FREE_TOOL_ROUTES).toHaveLength(4);
    for (const route of FREE_TOOL_ROUTES) {
      expect(FREE_WINGS).toContain(route);
    }
  });

  it("declares the 4 live industrial simulator engines", () => {
    expect(SIMULATOR_ROUTES).toEqual([
      "/engineering/simulators/electrical",
      "/engineering/simulators/hydraulic",
      "/engineering/simulators/plc",
      "/engineering/simulators/logic",
    ]);
  });

  it("never leaks /admin or /dashboard through the portal model", () => {
    const modelHrefs = NAV_PORTALS.flatMap((portal) => portal.children.map((child) => child.href));
    expect(modelHrefs).toEqual(expect.arrayContaining([...ENGINEERS_WINGS, ...SCHOOL_WINGS]));
    expect(modelHrefs).not.toContain(ADMIN_LINK.href);
    expect(modelHrefs).not.toContain("/dashboard");
    expect(ADMIN_LINK.href).toBe("/admin");
  });

  it("resolves every child key non-empty in both locales", () => {
    for (const portal of NAV_PORTALS) {
      for (const child of portal.children) {
        expect(COPY_AR.portals[child.key], `ar:${child.key}`).toBeTruthy();
        expect(COPY_EN.portals[child.key], `en:${child.key}`).toBeTruthy();
      }
    }
  });

  it("keeps the SUPER_ADMIN gating semantics intact", () => {
    expect(planPrimaryNav(false, null).showAdmin).toBe(false);
    expect(planPrimaryNav(true, "STUDENT").showAdmin).toBe(false);
    expect(planPrimaryNav(true, "SUPER_ADMIN").showAdmin).toBe(true);
    expect(planPrimaryNav(true, "SUPER_ADMIN").portals).toEqual(NAV_PORTALS);
  });
});

describe("AR/EN copy parity for nav & stats", () => {
  it("keeps full key parity between the portals subtrees", () => {
    expect(collectKeys(COPY_EN.portals).sort()).toEqual(collectKeys(COPY_AR.portals).sort());
  });

  it("carries the real platform counts in both locales", () => {
    const expectations: Array<{ key: string; digits: string[] }> = [
      { key: "certifications", digits: ["7"] },
      { key: "calculators", digits: ["20"] },
      { key: "equations", digits: ["298"] },
      { key: "academy", digits: ["22"] },
      { key: "videos", digits: ["400"] },
    ];
    for (const { key, digits } of expectations) {
      for (const copy of [COPY_AR.portals, COPY_EN.portals]) {
        for (const digit of digits) {
          expect(copy[key as keyof typeof copy], `${key} must mention ${digit}`).toContain(digit);
        }
      }
    }
  });

  it("never repeats the stale three-tool copy", () => {
    expect(COPY_AR.portals.freeToolsTagline).not.toContain("ثلاث");
    expect(COPY_EN.portals.freeToolsTagline).not.toContain("Three");
    expect(COPY_AR.freeTools.hubSubtitle).toContain("منشئ تقارير BI");
    expect(COPY_EN.freeTools.hubSubtitle).toContain("BI Report Builder");
  });

  it("ships all seven stat labels non-empty in both locales", () => {
    const required = [
      "certificationsLabel",
      "calculatorsLabel",
      "equationsLabel",
      "academyCoursesLabel",
      "simulatorsLabel",
      "schoolVideosLabel",
      "freeToolsLabel",
    ] as const;
    expect(Object.keys(HOME_COPY_AR.stats).sort()).toEqual(Object.keys(HOME_COPY_EN.stats).sort());
    for (const key of required) {
      expect(HOME_COPY_AR.stats[key], `ar:stats.${key}`).toBeTruthy();
      expect(HOME_COPY_EN.stats[key], `en:stats.${key}`).toBeTruthy();
    }
  });
});

describe("dynamic platform stats accuracy", () => {
  const stats = computePlatformStats();

  it("matches the canonical registries exactly", () => {
    expect(stats.certifications).toBe(CERTIFICATION_CATALOG.length);
    expect(stats.certifications).toBe(7);
    expect(stats.calculators).toBe(CALCULATORS.length);
    expect(stats.calculators).toBe(20);
    expect(stats.academyCourses).toBe(listAcademyCourses().length);
    expect(stats.academyCourses).toBe(22);
    expect(stats.equations).toBe(298);
  });

  it("reflects the real simulator, free-tool and video counts", () => {
    expect(stats.simulators).toBe(SIMULATOR_ROUTES.length);
    expect(stats.simulators).toBe(4);
    expect(stats.freeTools).toBe(FREE_TOOL_ROUTES.length);
    expect(stats.freeTools).toBe(4);
    expect(stats.schoolVideos).toBeGreaterThanOrEqual(400);
  });

  it("contains zero stale counts (2 simulators / 3 free tools / 5 courses are dead)", () => {
    expect(stats).toEqual({
      certifications: 7,
      calculators: 20,
      equations: 298,
      academyCourses: 22,
      simulators: 4,
      schoolVideos: expect.any(Number) as number,
      freeTools: 4,
    });
    expect(stats.schoolVideos).toBeGreaterThanOrEqual(400);
  });
});

describe("sitemap coverage of the S1-Brave wings", () => {
  it("covers the new P2-B routes", () => {
    const paths = sitemapPaths();
    for (const expected of [
      "/engineering/simulators/logic",
      "/engineering/simulators/electrical",
      "/engineering/simulators/hydraulic",
      "/free-tools/report-builder",
      "/school/videos",
      "/engineering/scientific",
      "/engineering/equations",
      "/engineering/pipelines",
    ]) {
      expect(paths, expected).toContain(expected);
    }
  });

  it("covers all 22 academy courses, 20 calculators and 7 certifications", () => {
    const paths = sitemapPaths();
    for (const course of listAcademyCourses()) {
      expect(paths).toContain(`/engineering/academy/${course.slug}`);
    }
    for (const calculator of CALCULATORS) {
      expect(paths).toContain(`/engineering/${calculator.slug}`);
    }
    for (const cert of CERTIFICATION_CATALOG) {
      expect(paths).toContain(`/certifications/${cert.slug}`);
    }
    expect(paths.filter((p) => p.startsWith("/engineering/academy/"))).toHaveLength(22); // 22 courses
    expect(paths).toContain("/engineering/academy"); // + the academy hub
  });

  it("covers the 4 simulator engines", () => {
    const paths = sitemapPaths();
    for (const route of SIMULATOR_ROUTES) {
      expect(paths).toContain(route);
    }
  });
});

describe("AI manifests (llms.txt / llms-full.txt) reflect reality", () => {
  const pubDir = path.join(process.cwd(), "public");
  const llms = fs.readFileSync(path.join(pubDir, "llms.txt"), "utf8");
  const llmsFull = fs.readFileSync(path.join(pubDir, "llms-full.txt"), "utf8");

  it("llms.txt mentions the real numbers and routes", () => {
    for (const expected of [
      "298",
      "22-course",
      "400+ video",
      "/engineering/simulators/logic",
      "/engineering/scientific",
      "/engineering/equations",
      "/free-tools/report-builder",
      "/school/videos",
    ]) {
      expect(llms, expected).toContain(expected);
    }
  });

  it("llms.txt dropped the stale '5 engineering foundation courses' copy", () => {
    expect(llms).not.toContain("5 engineering foundation courses");
    expect(llms).toContain("22 University-Grade Courses");
  });

  it("llms-full.txt covers the equations encyclopedia, scientific workbench, logic simulator, videos and report builder", () => {
    for (const expected of [
      "298-Equation Interactive Encyclopedia",
      "Scientific & Chemistry Workbench",
      "`/engineering/simulators/logic`",
      "Digital Logic Gates Simulator",
      "Video Academy (`/school/videos`)",
      "400+ curriculum-aligned",
      "BI Report Builder (`/free-tools/report-builder`)",
      "22 university-grade courses",
    ]) {
      expect(llmsFull, expected).toContain(expected);
    }
  });

  it("llms-full.txt lists all 22 academy course routes", () => {
    for (const course of listAcademyCourses()) {
      expect(llmsFull).toContain(`/engineering/academy/${course.slug}`);
    }
  });
});
