import type { MetadataRoute } from "next";
import { siteUrlFor } from "@/core/security/site-url";
import { CERTIFICATION_CATALOG } from "@/domains/certifications/catalog-registry";
import { listAcademyCourses } from "@/domains/engineering/academy/academy-service";
import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";
import { getSchoolOverview } from "@/domains/school/core/curriculum-service";

/**
 * Canonical dynamic sitemap — pulls every public route from the platform's
 * canonical registries (Constitution §8: zero duplicated slug lists):
 *  - 7 international certifications (/certifications + /certifications/[slug])
 *  - 20 engineering calculators (/engineering/[slug]) + pipelines + equations
 *    + scientific workbench + simulators (electrical/hydraulic/PLC/logic/training)
 *    + all 22 academy courses
 *  - High school Math & Physics subjects, units, 4 interactive labs & video academy
 *  - 4 browser-native free lead-magnet tools
 *  - /about E-E-A-T editorial & engineering authority page (S2-Brave)
 * Admin/API/dashboard routes are intentionally absent (see robots.ts).
 */

interface StaticRoute {
  path: string;
  priority: number;
  changeFrequency: "daily" | "weekly" | "monthly";
}

const STATIC_ROUTES: readonly StaticRoute[] = [
  { path: "/", priority: 1.0, changeFrequency: "daily" },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" },
  { path: "/certifications", priority: 0.95, changeFrequency: "weekly" },
  { path: "/certifications/cmrp", priority: 0.95, changeFrequency: "weekly" },
  { path: "/certifications/cmrp/flashcards", priority: 0.8, changeFrequency: "weekly" },
  { path: "/engineering", priority: 0.95, changeFrequency: "weekly" },
  { path: "/engineering/equations", priority: 0.9, changeFrequency: "weekly" },
  { path: "/engineering/scientific", priority: 0.9, changeFrequency: "weekly" },
  { path: "/engineering/pipelines", priority: 0.9, changeFrequency: "weekly" },
  { path: "/engineering/academy", priority: 0.9, changeFrequency: "weekly" },
  { path: "/engineering/simulators", priority: 0.9, changeFrequency: "weekly" },
  { path: "/engineering/simulators/electrical", priority: 0.85, changeFrequency: "weekly" },
  { path: "/engineering/simulators/hydraulic", priority: 0.85, changeFrequency: "weekly" },
  { path: "/engineering/simulators/plc", priority: 0.85, changeFrequency: "weekly" },
  { path: "/engineering/simulators/logic", priority: 0.85, changeFrequency: "weekly" },
  { path: "/engineering/simulators/training", priority: 0.85, changeFrequency: "weekly" },
  { path: "/school", priority: 0.95, changeFrequency: "weekly" },
  { path: "/school/videos", priority: 0.9, changeFrequency: "weekly" },
  { path: "/school/labs", priority: 0.85, changeFrequency: "weekly" },
  { path: "/school/labs/function-plotter", priority: 0.8, changeFrequency: "weekly" },
  { path: "/school/labs/motion-lab", priority: 0.8, changeFrequency: "weekly" },
  { path: "/school/labs/simulations", priority: 0.85, changeFrequency: "weekly" },
  { path: "/school/labs/matrix-solver", priority: 0.8, changeFrequency: "weekly" },
  { path: "/free-tools", priority: 0.9, changeFrequency: "weekly" },
  { path: "/free-tools/data-analyzer", priority: 0.85, changeFrequency: "weekly" },
  { path: "/free-tools/pdf", priority: 0.85, changeFrequency: "weekly" },
  { path: "/free-tools/diagram-studio", priority: 0.85, changeFrequency: "weekly" },
  { path: "/free-tools/report-builder", priority: 0.85, changeFrequency: "weekly" },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  function push(
    path: string,
    priority: number,
    changeFrequency: "daily" | "weekly" | "monthly",
  ) {
    if (seen.has(path)) return;
    seen.add(path);
    entries.push({ url: siteUrlFor(path), lastModified, changeFrequency, priority });
  }

  for (const route of STATIC_ROUTES) {
    push(route.path, route.priority, route.changeFrequency);
  }

  for (const cert of CERTIFICATION_CATALOG) {
    push(`/certifications/${cert.slug}`, 0.9, "weekly");
  }

  for (const calculator of CALCULATORS) {
    push(`/engineering/${calculator.slug}`, 0.8, "weekly");
  }

  for (const course of listAcademyCourses()) {
    push(`/engineering/academy/${course.slug}`, 0.8, "monthly");
  }

  const school = getSchoolOverview();
  for (const subject of school.subjects) {
    push(`/school/${subject.subject}`, 0.85, "weekly");
    for (const unit of subject.previewUnits) {
      push(`/school/${subject.subject}/${unit.slug}`, 0.7, "monthly");
    }
  }

  return entries;
}
