import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireAuth } from "@/core/permissions/guards";
import { listToolsByProduct, listUserToolRuns } from "@/core/db/tools";
import { ensureEngineeringToolRows } from "../_lib/tool-rows";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/engineering/runs — the authenticated user's saved ToolRun
 * history (W2 DAL only, Constitution §8). Guests always receive 401.
 * Optional `?slug=<calculator slug>` filters by calculator and
 * `?limit=1..100` bounds the page size.
 */

const querySchema = z.object({
  slug: z.string().min(1).max(64).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export async function GET(request: Request) {
  try {
    const guard = requireAuth(request);
    if (!guard.ok) return guard.response;

    const url = new URL(request.url);
    const query = querySchema.parse({
      slug: url.searchParams.get("slug") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
    });

    const slugToToolId = await ensureEngineeringToolRows();
    const toolId = query.slug ? slugToToolId.get(query.slug) : undefined;
    if (query.slug && !toolId) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: `أداة غير معروفة: ${query.slug}` } },
        { status: 404 },
      );
    }

    const runs = await listUserToolRuns(guard.session.sub, {
      toolId,
      limit: query.limit,
    });

    const tools = await listToolsByProduct("ENGINEERING", { activeOnly: false });
    const toolIdToSlug = new Map(tools.map((tool) => [tool.id, tool.slug]));

    const history = runs.map((run) => ({
      id: run.id,
      toolSlug: toolIdToSlug.get(run.toolId) ?? null,
      status: run.status,
      inputs: JSON.parse(run.inputJson) as Record<string, number>,
      outputs: run.outputJson ? (JSON.parse(run.outputJson) as Record<string, number>) : null,
    }));

    return NextResponse.json({ runs: history, count: history.length }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
