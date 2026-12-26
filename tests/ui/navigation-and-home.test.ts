import { describe, expect, it } from "vitest";
import { COPY, LOCALES, type Locale } from "@/lib/i18n";
import { COPY_AR, portalCopyOf } from "@/lib/i18n-copy-ar";
import { COPY_EN } from "@/lib/i18n-copy-en";
import { HOME_COPY_AR, HOME_COPY_EN, homeCopyFor } from "@/app/_home/copy";
import {
  ADMIN_LINK,
  FREE_TOOLS_LINK,
  NAV_PORTALS,
  isNavActive,
  planPrimaryNav,
} from "@/components/shared/shell/nav-model";

/**
 * Wave UX-2 acceptance tests: portal separation on the home page, i18n
 * ar/en parity for the portal/brand keys, and the strict SUPER_ADMIN-only
 * gating of the `/admin` nav entry.
 */

/** The commercial destinations the home page must cover (S1-Brave IA). */
const REQUIRED_PORTAL_LINKS = [
  "/certifications",
  "/engineering",
  "/engineering/equations",
  "/engineering/academy",
  "/engineering/simulators",
  "/school",
  "/school/videos",
  "/school/labs",
  "/free-tools",
  "/free-tools/report-builder",
] as const;

/** The mandated Arabic hero CTA labels (quoted verbatim from Wave UX-2). */
const MANDATED_AR_CTAS = [
  "ابدأ مسار المهندسين والشهادات الدولية (7 شهادات)",
  "بوابة الثانوية العامة والمختبرات التفاعلية",
  "جرّب الأدوات المجانية فوراً",
] as const;

function collectHrefs(value: unknown): string[] {
  if (value === null || typeof value !== "object") return [];
  return Object.values(value as Record<string, unknown>).flatMap((child) => {
    if (typeof child === "string" && child.startsWith("/")) return [child];
    return collectHrefs(child);
  });
}

function collectKeys(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object") return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) =>
    collectKeys(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe("home page copy & portal links", () => {
  it("covers every required commercial destination in both locales", () => {
    for (const copy of [HOME_COPY_AR, HOME_COPY_EN]) {
      const hrefs = collectHrefs(copy);
      for (const required of REQUIRED_PORTAL_LINKS) {
        expect(hrefs, `${required} missing from home copy`).toContain(required);
      }
    }
  });

  it("uses the mandated Arabic hero CTA labels verbatim", () => {
    expect(HOME_COPY_AR.ctaPrimary.label).toBe(MANDATED_AR_CTAS[0]);
    expect(HOME_COPY_AR.ctaSecondary.label).toBe(MANDATED_AR_CTAS[1]);
    expect(HOME_COPY_AR.ctaTertiary.label).toBe(MANDATED_AR_CTAS[2]);
    expect(HOME_COPY_AR.ctaPrimary.href).toBe("/certifications");
    expect(HOME_COPY_AR.ctaSecondary.href).toBe("/school");
    expect(HOME_COPY_AR.ctaTertiary.href).toBe("/free-tools");
  });

  it("keeps portal showcases separated by sector with bilingual parity", () => {
    for (const locale of LOCALES) {
      const copy = homeCopyFor(locale);
      expect(copy.engineersPortal.eyebrow).toBeTruthy();
      expect(copy.schoolPortal.eyebrow).toBeTruthy();
      expect(copy.engineersPortal.highlights.join(" ")).toContain("CMRP");
      expect(copy.engineersPortal.quickLinks.map((link) => link.href)).toEqual(
        expect.arrayContaining(["/engineering", "/engineering/simulators"]),
      );
      expect(copy.schoolPortal.quickLinks.map((link) => link.href)).toContain("/school/labs");
      expect(copy.leadMagnet.items.map((item) => item.href)).toEqual(
        expect.arrayContaining([
          "/free-tools/data-analyzer",
          "/free-tools/pdf",
          "/free-tools/diagram-studio",
          "/free-tools/report-builder",
        ]),
      );
    }
    expect(homeCopyFor("ar")).toBe(HOME_COPY_AR);
    expect(homeCopyFor("en")).toBe(HOME_COPY_EN);
    // Runtime robustness: a corrupted persisted locale value must fall back
    // to the Arabic default (the type system forbids unknown locales, hence
    // the explicit cast in this node-level runtime probe).
    expect(homeCopyFor("fr" as Locale)).toBe(HOME_COPY_AR);
  });
});

describe("i18n ar/en parity for brand, nav, and portal keys", () => {
  it("keeps brand keys present and identical in both locales", () => {
    for (const locale of LOCALES) {
      expect(COPY[locale].brand).toBe("M2Y Education");
      expect(COPY[locale].tagline).toBeTruthy();
    }
  });

  it("exposes every required portal key non-empty in both locales", () => {
    const requiredPortalKeys = [
      "primaryNav",
      "menu",
      "closeMenu",
      "engineers",
      "engineersTagline",
      "school",
      "schoolTagline",
      "freeTools",
      "freeToolsTagline",
      "myDashboard",
      "adminPanel",
      "signedInAs",
      "certifications",
      "calculators",
      "simulators",
      "curriculum",
      "labs",
      "footerEngineers",
      "footerSchool",
      "footerFreeTools",
      "footerAccount",
    ] as const;
    for (const locale of LOCALES) {
      const portals = portalCopyOf(COPY[locale]).portals;
      for (const key of requiredPortalKeys) {
        expect(portals[key], `${locale}:portals.${key}`).toBeTruthy();
      }
    }
    expect(portalCopyOf(COPY.ar).portals.engineers).toBe("بوابة المهندسين والشهادات");
    expect(COPY_AR.portals.school).toBe("بوابة الثانوية العامة");
    expect(COPY_EN.portals.engineers).toBe("Engineers & Certifications Portal");
  });

  it("keeps full key parity between the portals subtrees", () => {
    expect(collectKeys(COPY_EN.portals).sort()).toEqual(collectKeys(COPY_AR.portals).sort());
  });

  it("preserves the pre-existing nav keys untouched (zero breaking changes)", () => {
    for (const locale of LOCALES) {
      expect(COPY[locale].nav.home).toBeTruthy();
      expect(COPY[locale].nav.certifications).toBeTruthy();
      expect(COPY[locale].nav.engineering).toBeTruthy();
      expect(COPY[locale].nav.school).toBeTruthy();
      expect(COPY[locale].nav.freeTools).toBeTruthy();
      expect(COPY[locale].nav.dashboard).toBeTruthy();
      expect(COPY[locale].nav.admin).toBeTruthy();
      expect(COPY[locale].nav.login).toBeTruthy();
      expect(COPY[locale].nav.register).toBeTruthy();
      expect(COPY[locale].nav.logout).toBeTruthy();
      expect(COPY[locale].footer).toBeTruthy();
    }
  });
});

describe("nav visibility helper — /admin is SUPER_ADMIN-only", () => {
  it("never shows /admin or the dashboard to anonymous visitors", () => {
    const plan = planPrimaryNav(false, null);
    expect(plan.showAdmin).toBe(false);
    expect(plan.showDashboard).toBe(false);
  });

  it("excludes /admin for non-admin roles (USER, STUDENT, and null role)", () => {
    expect(planPrimaryNav(true, null).showAdmin).toBe(false);
    expect(planPrimaryNav(true, "USER").showAdmin).toBe(false);
    expect(planPrimaryNav(true, "STUDENT").showAdmin).toBe(false);
    expect(planPrimaryNav(true, "CONTENT_EDITOR").showAdmin).toBe(false);
    expect(planPrimaryNav(true, "INSTRUCTOR").showAdmin).toBe(false);
    expect(planPrimaryNav(true, "").showAdmin).toBe(false);
  });

  it("includes /admin and the dashboard ONLY for a signed-in SUPER_ADMIN", () => {
    const plan = planPrimaryNav(true, "SUPER_ADMIN");
    expect(plan.showAdmin).toBe(true);
    expect(plan.showDashboard).toBe(true);
    // Signed-in SUPER_ADMIN but the plan still hides admin when signed out.
    expect(planPrimaryNav(false, "SUPER_ADMIN").showAdmin).toBe(false);
  });

  it("always includes the three portals and the free-tools link", () => {
    for (const [signedIn, role] of [
      [false, null],
      [true, "STUDENT"],
      [true, "SUPER_ADMIN"],
    ] as const) {
      const plan = planPrimaryNav(signedIn, role);
      expect(plan.portals.map((portal) => portal.id)).toEqual(["engineers", "school", "free"]);
      expect(plan.freeTools.href).toBe(FREE_TOOLS_LINK.href);
    }
  });

  it("keeps /admin out of the always-visible portal model", () => {
    const modelHrefs = collectHrefs({ portals: NAV_PORTALS, freeTools: FREE_TOOLS_LINK });
    expect(modelHrefs).toEqual(expect.arrayContaining([...REQUIRED_PORTAL_LINKS]));
    expect(modelHrefs).not.toContain(ADMIN_LINK.href);
    expect(ADMIN_LINK.href).toBe("/admin");
  });
});

describe("nav active-route helper (BiDi-safe boundary semantics)", () => {
  it("matches exact routes and nested children only", () => {
    expect(isNavActive("/", "/")).toBe(true);
    expect(isNavActive("/", "/school")).toBe(false);
    expect(isNavActive("/school", "/school")).toBe(true);
    expect(isNavActive("/school", "/school/labs")).toBe(true);
    expect(isNavActive("/school/labs", "/school/labs/function-plotter")).toBe(true);
    expect(isNavActive("/engineering/simulators", "/engineering/simulators/hydraulic")).toBe(true);
    expect(isNavActive("/engineering", "/engineering/simulators")).toBe(true);
  });

  it("never matches sibling prefixes or unrelated routes", () => {
    expect(isNavActive("/school", "/school-labs")).toBe(false);
    expect(isNavActive("/school", "/certifications")).toBe(false);
    expect(isNavActive("/free-tools", "/free-tools-pdf")).toBe(false);
    expect(isNavActive("/school", null)).toBe(false);
    expect(isNavActive("/school", undefined)).toBe(false);
  });
});
