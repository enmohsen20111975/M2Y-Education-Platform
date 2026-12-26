import { CALCULATORS } from "@/domains/engineering/calculators/core/registry";
import { CERTIFICATION_CATALOG } from "@/domains/certifications/catalog-registry";
import { listAcademyCourses } from "@/domains/engineering/academy/academy-service";
import { getAllEquations } from "@/domains/engineering/equations/equations-service";
import { getSchoolVideoStats } from "@/domains/school/media/media-service";

/**
 * Canonical platform stats (Wave S1-Brave IA): every commercial number on
 * the Home page is computed from the platform's canonical registries
 * (Constitution §8: one source of truth, honest numbers — never fabricated
 * and never a hardcoded stale constant). Simulator engines have no runtime
 * registry yet, so the four live engines are declared here as the single
 * manifest shared by the page, the sitemap and the tests.
 */

/** The four live industrial simulator engines (W8-C + SIM-PLC + P2-B logic). */
export const SIMULATOR_ROUTES = [
  "/engineering/simulators/electrical",
  "/engineering/simulators/hydraulic",
  "/engineering/simulators/plc",
  "/engineering/simulators/logic",
] as const;

/** The four browser-native free lead-magnet tools (W7 + P2-B report builder). */
export const FREE_TOOL_ROUTES = [
  "/free-tools/data-analyzer",
  "/free-tools/pdf",
  "/free-tools/diagram-studio",
  "/free-tools/report-builder",
] as const;

export interface PlatformStats {
  certifications: number;
  calculators: number;
  equations: number;
  academyCourses: number;
  simulators: number;
  schoolVideos: number;
  freeTools: number;
}

/** Computes the honest, registry-backed platform counters (server-side). */
export function computePlatformStats(): PlatformStats {
  return {
    certifications: CERTIFICATION_CATALOG.length,
    calculators: CALCULATORS.length,
    equations: getAllEquations().length,
    academyCourses: listAcademyCourses().length,
    simulators: SIMULATOR_ROUTES.length,
    schoolVideos: getSchoolVideoStats().total,
    freeTools: FREE_TOOL_ROUTES.length,
  };
}
