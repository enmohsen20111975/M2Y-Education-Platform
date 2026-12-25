import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import {
  CALCULATORS,
  listCalculatorsByDiscipline,
  listCalculatorSummaries,
} from "@/domains/engineering/calculators/core/registry";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/engineering/tools — lists the canonical calculator registry.
 * Public (free runs for all visitors). Optional `?discipline=` filter and
 * `?full=true` to include input/output fields and KaTeX equations.
 */
const querySchema = z.object({
  discipline: z
    .enum(["electrical", "mechanical", "hydraulic", "reliability"])
    .optional(),
  full: z.enum(["true", "false"]).optional(),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const query = querySchema.parse({
      discipline: url.searchParams.get("discipline") ?? undefined,
      full: url.searchParams.get("full") ?? undefined,
    });

    const definitions = query.discipline
      ? listCalculatorsByDiscipline(query.discipline)
      : [...CALCULATORS];

    const includeFull = query.full === "true";
    const tools = includeFull
      ? definitions.map((definition) => ({
          slug: definition.slug,
          discipline: definition.discipline,
          nameAr: definition.nameAr,
          nameEn: definition.nameEn,
          descriptionAr: definition.descriptionAr,
          inputFields: definition.inputFields,
          outputFields: definition.outputFields,
          equations: definition.equations,
          referenceExampleCount: definition.referenceExamples.length,
        }))
      : listCalculatorSummaries().filter((summary) =>
          definitions.some((definition) => definition.slug === summary.slug),
        );

    return NextResponse.json(
      { tools, count: tools.length },
      {
        status: 200,
        // Strictly public registry data (no session, no entitlements) →
        // CDN-cacheable (Wave W9).
        headers: { "cache-control": "public, s-maxage=300, stale-while-revalidate=3600" },
      },
    );
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
