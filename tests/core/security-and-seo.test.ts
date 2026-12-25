import fs from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { SECURITY_HEADERS, REQUIRED_SECURITY_HEADER_NAMES } from "@/core/security/headers";
import {
  checkRateLimit,
  clearRateLimits,
  resetRateLimit,
} from "@/core/security/rate-limit";
import { DEFAULT_SITE_URL, resolveSiteUrl, siteUrlFor } from "@/core/security/site-url";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import manifest from "@/app/manifest";
import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";
import { getSchoolOverview } from "@/domains/school/core/curriculum-service";

/**
 * Wave W8-B verification: security hardening (headers + sliding-window rate
 * limiter), technical SEO (robots/sitemap/manifest) and canonical site URL
 * resolution. Sitemap coverage is asserted against the canonical registries
 * themselves — including the hard exclusion of the archived wirerope /
 * LCT_Maintenance calculators (docs/05-ARCHITECT-LOG.md §5).
 */

describe("rate limiter (sliding window)", () => {
  beforeEach(() => {
    clearRateLimits();
  });

  it("allows hits up to the limit inside the window", () => {
    const options = { limit: 3, windowMs: 10_000 };
    const first = checkRateLimit("key-a", options, 1_000);
    const second = checkRateLimit("key-a", options, 2_000);
    const third = checkRateLimit("key-a", options, 3_000);
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(2);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(1);
    expect(third.allowed).toBe(true);
    expect(third.remaining).toBe(0);
    expect(third.retryAfterMs).toBe(0);
  });

  it("blocks the hit that exceeds the limit and reports retryAfterMs", () => {
    const options = { limit: 2, windowMs: 10_000 };
    checkRateLimit("key-b", options, 1_000);
    checkRateLimit("key-b", options, 2_000);
    const blocked = checkRateLimit("key-b", options, 3_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.limit).toBe(2);
    // Oldest hit was at 1_000 with a 10s window → expires at 11_000.
    expect(blocked.retryAfterMs).toBe(8_000);
  });

  it("resets availability once the sliding window fully expires", () => {
    const options = { limit: 1, windowMs: 5_000 };
    expect(checkRateLimit("key-c", options, 10_000).allowed).toBe(true);
    expect(checkRateLimit("key-c", options, 14_999).allowed).toBe(false);
    const renewed = checkRateLimit("key-c", options, 15_000);
    expect(renewed.allowed).toBe(true);
    expect(renewed.remaining).toBe(0);
  });

  it("slides: expired hits free capacity gradually", () => {
    const options = { limit: 3, windowMs: 10_000 };
    checkRateLimit("key-d", options, 0);
    checkRateLimit("key-d", options, 1_000);
    checkRateLimit("key-d", options, 2_000);
    // At 12_000 the hits at t=0 and t=1_000 slid out of the window — capacity freed.
    const afterSlide = checkRateLimit("key-d", options, 12_000);
    expect(afterSlide.allowed).toBe(true);
    // Two slots remain; the window fills again and the next hit is blocked.
    expect(checkRateLimit("key-d", options, 12_100).allowed).toBe(true);
    expect(checkRateLimit("key-d", options, 12_200).allowed).toBe(true);
    expect(checkRateLimit("key-d", options, 12_300).allowed).toBe(false);
  });

  it("keys are independent", () => {
    const options = { limit: 1, windowMs: 10_000 };
    expect(checkRateLimit("ip-1", options, 1_000).allowed).toBe(true);
    expect(checkRateLimit("ip-2", options, 1_000).allowed).toBe(true);
    expect(checkRateLimit("ip-1", options, 2_000).allowed).toBe(false);
  });

  it("resetRateLimit clears one key without touching others", () => {
    const options = { limit: 1, windowMs: 10_000 };
    checkRateLimit("key-e", options, 1_000);
    checkRateLimit("key-f", options, 1_000);
    resetRateLimit("key-e");
    expect(checkRateLimit("key-e", options, 2_000).allowed).toBe(true);
    expect(checkRateLimit("key-f", options, 2_000).allowed).toBe(false);
  });

  it("rejects invalid policies and empty keys loudly (no silent fallback)", () => {
    expect(() => checkRateLimit("key-g", { limit: 0, windowMs: 1_000 }, 1_000)).toThrow();
    expect(() => checkRateLimit("key-g", { limit: 3, windowMs: 0 }, 1_000)).toThrow();
    expect(() => checkRateLimit("key-g", { limit: Number.NaN, windowMs: 1_000 }, 1_000)).toThrow();
    expect(() => checkRateLimit("", { limit: 3, windowMs: 1_000 }, 1_000)).toThrow();
  });
});

describe("security headers", () => {
  it("defines every required OWASP header exactly once", () => {
    const keys = SECURITY_HEADERS.map((header) => header.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const required of REQUIRED_SECURITY_HEADER_NAMES) {
      expect(keys).toContain(required);
    }
  });

  it("uses hardened values", () => {
    const byKey = new Map(SECURITY_HEADERS.map((h) => [h.key, h.value]));
    expect(byKey.get("X-Content-Type-Options")).toBe("nosniff");
    expect(byKey.get("X-Frame-Options")).toBe("DENY");
    expect(byKey.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(byKey.get("Permissions-Policy")).toContain("camera=()");
    expect(byKey.get("Permissions-Policy")).toContain("microphone=()");
    const hsts = byKey.get("Strict-Transport-Security") ?? "";
    expect(hsts).toContain("max-age=63072000");
    expect(hsts).toContain("includeSubDomains");
  });

  it("is a plain key/value array ready for next.config.ts headers()", () => {
    for (const header of SECURITY_HEADERS) {
      expect(Object.keys(header).sort()).toEqual(["key", "value"]);
    }
  });
});

describe("site URL resolution", () => {
  it("falls back to the documented production origin", () => {
    expect(DEFAULT_SITE_URL).toBe("https://m2y.net");
    expect(resolveSiteUrl(undefined, {})).toBe("https://m2y.net");
  });

  it("honors overrides and env, strips trailing slashes", () => {
    expect(resolveSiteUrl("https://staging.example.com/", {})).toBe("https://staging.example.com");
    expect(resolveSiteUrl(undefined, { NEXT_PUBLIC_SITE_URL: "http://localhost:3000" })).toBe(
      "http://localhost:3000",
    );
    expect(siteUrlFor("/sitemap.xml", { NEXT_PUBLIC_SITE_URL: "https://x.test/" })).toBe(
      "https://x.test/sitemap.xml",
    );
  });

  it("rejects invalid or non-http(s) values explicitly", () => {
    expect(() => resolveSiteUrl("not-a-url", {})).toThrow();
    expect(() => resolveSiteUrl("ftp://m2y.net", {})).toThrow();
  });
});

describe("robots.txt", () => {
  it("disallows APIs, admin and dashboards while allowing public pages", () => {
    const rules = robots();
    const ruleList = Array.isArray(rules.rules) ? rules.rules : [rules.rules];
    const rule = ruleList[0];
    expect(rule.userAgent).toBe("*");
    expect(rule.allow).toContain("/");
    expect(rule.disallow).toEqual(["/api/", "/admin", "/dashboard"]);
  });

  it("points to the canonical sitemap", () => {
    const rules = robots();
    expect(rules.sitemap).toMatch(/^https?:\/\/.+\/sitemap\.xml$/);
    expect(rules.host).toMatch(/^https?:\/\//);
  });
});

describe("sitemap", () => {
  const paths = () => sitemap().map((entry) => new URL(entry.url).pathname);

  it("covers the landing page, certifications and CMRP funnel", () => {
    const list = paths();
    expect(list).toContain("/");
    expect(list).toContain("/certifications");
    expect(list).toContain("/certifications/cmrp");
  });

  it("covers /engineering plus every canonical calculator from the registry", () => {
    const list = paths();
    expect(list).toContain("/engineering");
    expect(CALCULATORS).toHaveLength(20);
    for (const calculator of CALCULATORS) {
      expect(list).toContain(`/engineering/${calculator.slug}`);
    }
  });

  it("covers /school plus every subject and unit from the curriculum service", () => {
    const list = paths();
    expect(list).toContain("/school");
    const school = getSchoolOverview();
    for (const subject of school.subjects) {
      expect(list).toContain(`/school/${subject.subject}`);
      for (const unit of subject.previewUnits) {
        expect(list).toContain(`/school/${subject.subject}/${unit.slug}`);
      }
    }
  });

  it("covers the free-tools lead magnets", () => {
    const list = paths();
    expect(list).toContain("/free-tools");
    expect(list).toContain("/free-tools/data-analyzer");
    expect(list).toContain("/free-tools/pdf");
    expect(list).toContain("/free-tools/diagram-studio");
  });

  it("never exposes archived calculators or private routes", () => {
    const list = paths();
    expect(list.join("\n")).not.toMatch(/wirerope|LCT_Maintenance/i);
    for (const forbidden of ["/api/", "/admin", "/dashboard"]) {
      expect(list.some((p) => p.startsWith(forbidden))).toBe(false);
    }
  });

  it("emits absolute, canonical URLs with SEO metadata", () => {
    const entries = sitemap();
    for (const entry of entries) {
      expect(entry.url.startsWith("https://") || entry.url.startsWith("http://")).toBe(true);
      expect(entry.url.endsWith("//")).toBe(false);
      expect(entry.changeFrequency).toBeDefined();
      expect(typeof entry.priority).toBe("number");
    }
  });
});

describe("web manifest", () => {
  it("is Arabic-first and matches the platform identity", () => {
    const entry = manifest();
    expect(entry.name).toContain("M2Y");
    expect(entry.lang).toBe("ar");
    expect(entry.dir).toBe("rtl");
    expect(entry.start_url).toBe("/");
    expect(entry.display).toBe("standalone");
    expect(entry.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(entry.background_color).toBe("#ffffff");
  });
});

describe("AI discovery (llms.txt), ads.txt & expanded sitemap coverage", () => {
  it("ships non-empty public/llms.txt, public/llms-full.txt and public/ads.txt", () => {
    const pubDir = path.join(process.cwd(), "public");
    const llms = fs.readFileSync(path.join(pubDir, "llms.txt"), "utf8");
    const llmsFull = fs.readFileSync(path.join(pubDir, "llms-full.txt"), "utf8");
    const ads = fs.readFileSync(path.join(pubDir, "ads.txt"), "utf8");

    expect(llms).toContain("M2Y Education Platform");
    expect(llms).toContain("/certifications");
    expect(llms).toContain("/engineering");
    expect(llms).toContain("/school");
    expect(llmsFull).toContain("CMRP");
    expect(llmsFull).toContain("CAMA");
    expect(llmsFull).toContain("PLC");
    expect(ads).toContain("ads.txt");
  });

  it("welcomes major Search & AI bots in robots.txt while blocking private routes", () => {
    const rules = robots();
    const ruleList = Array.isArray(rules.rules) ? rules.rules : [rules.rules];
    const agents = ruleList.map((r) => r.userAgent);
    for (const bot of ["Googlebot", "GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) {
      expect(agents).toContain(bot);
    }
  });

  it("includes all 7 certifications, PLC/pipelines/academy and school labs in sitemap", () => {
    const paths = sitemap().map((e) => new URL(e.url).pathname);
    for (const expected of [
      "/certifications/cmrp",
      "/certifications/cama",
      "/certifications/cre",
      "/certifications/pmp",
      "/certifications/six-sigma",
      "/certifications/mlt",
      "/certifications/crl",
      "/engineering/pipelines",
      "/engineering/simulators/plc",
      "/engineering/simulators/training",
      "/engineering/academy/thermodynamics",
      "/school/labs/simulations",
      "/school/labs/matrix-solver",
    ]) {
      expect(paths).toContain(expected);
    }
  });
});
