import { NextResponse } from "next/server";
import { z } from "zod";
import { apiErrorToResponse } from "@/core/auth/errors";
import { requireAuth } from "@/core/permissions/guards";
import { finishToolRun, startToolRun } from "@/core/db/tools";
import { runCalculatorBySlug } from "@/domains/engineering/calculators/core/registry";
import { ensureEngineeringToolRows } from "../../../_lib/tool-rows";

export const dynamic = "force-dynamic";

/**
 * POST /api/v1/engineering/tools/[slug]/run — runs one canonical calculator.
 * Free execution for every visitor. When `save: true`:
 *   - unauthenticated callers get 401 (requireAuth),
 *   - authenticated callers get the run persisted via the W2 ToolRun DAL
 *     (RUNNING → SUCCEEDED with structured outputs).
 */

const bodySchema = z.object({
  inputs: z.record(z.string(), z.unknown()),
  save: z.boolean().optional(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await params;
    const rawBody: unknown = await request.json().catch(() => undefined);
    const body = bodySchema.parse(rawBody);

    const outcome = runCalculatorBySlug(slug, body.inputs);
    if (!outcome) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: `حاسبة غير معروفة: ${slug}` } },
        { status: 404 },
      );
    }
    if (!outcome.ok) {
      return NextResponse.json(
        { error: { code: outcome.error.code, message: outcome.error.messageAr, details: outcome.error.details } },
        { status: 400 },
      );
    }

    if (body.save !== true) {
      return NextResponse.json({ run: outcome.result, saved: false }, { status: 200 });
    }

    const guard = requireAuth(request);
    if (!guard.ok) return guard.response;

    const slugToToolId = await ensureEngineeringToolRows();
    const toolId = slugToToolId.get(slug);
    if (!toolId) {
      return NextResponse.json(
        { error: { code: "INTERNAL", message: "تعذر تحديد الأداة للحفظ." } },
        { status: 500 },
      );
    }

    const started = await startToolRun({
      toolId,
      userId: guard.session.sub,
      inputs: outcome.result.inputs,
    });
    const finished = await finishToolRun(started.id, "SUCCEEDED", outcome.result.outputs);

    return NextResponse.json(
      { run: outcome.result, saved: true, runId: finished.id },
      { status: 200 },
    );
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
