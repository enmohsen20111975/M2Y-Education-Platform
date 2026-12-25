import type { MetadataRoute } from "next";
import { siteUrlFor } from "@/core/security/site-url";
import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";
import { getSchoolOverview } from "@/domains/school/core/curriculum-service";

/**
 * Canonical dynamic sitemap (Wave W8-B). Every entry is derived from the
 * canonical registries (Constitution §8 — no duplicated slug lists):
 *  - engineering calculators come straight from the W5 calculator registry
 *    (the 8 canonical solvers — wirerope/LCT_Maintenance stay excluded by
 *    construction, docs/05-ARCHITECT-LOG.md §5);
 *  - school subjects/units come straight from the W6 curriculum service;
 *  - free-tools paths follow the W7 lead-magnet wave contract (queued merge).
 * Admin/API/dashboard routes are intentionally absent (see robots.ts).
 */

/** W7 lead-magnet routes (docs/05-ARCHITECT-LOG.md §1, wave W7 scope). */
const FREE_TOOL_PATHS: readonly { path: string; priority: number }[] = [
  { path: "/free-tools/data-analyzer", priority: 0.8 },
  { path: "/free-tools/pdf", priority: 0.8 },
  { path: "/free-tools/diagram-studio", priority: 0.8 },
] as const;

interface StaticRoute {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly";
}

const STATIC_ROUTES: readonly StaticRoute[] = [
  { path: "/", priority: 1.0, changeFrequency: "daily" },
  { path: "/certifications", priority: 0.9, changeFrequency: "weekly" },
  { path: "/certifications/cmrp", priority: 0.9, changeFrequency: "weekly" },
  { path: "/engineering", priority: 0.9, changeFrequency: "weekly" },
  { path: "/school", priority: 0.9, changeFrequency: "weekly" },
  { path: "/free-tools", priority: 0.9, changeFrequency: "weekly" },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const entries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: siteUrlFor(route.path),
    lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  for (const calculator of CALCULATORS) {
    entries.push({
      url: siteUrlFor(`/engineering/${calculator.slug}`),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  const school = getSchoolOverview();
  for (const subject of school.subjects) {
    entries.push({
      url: siteUrlFor(`/school/${subject.subject}`),
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    });
    for (const unit of subject.previewUnits) {
      entries.push({
        url: siteUrlFor(`/school/${subject.subject}/${unit.slug}`),
        lastModified,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  for (const tool of FREE_TOOL_PATHS) {
    entries.push({
      url: siteUrlFor(tool.path),
      lastModified,
      changeFrequency: "weekly",
      priority: tool.priority,
    });
  }

  return entries;
}
