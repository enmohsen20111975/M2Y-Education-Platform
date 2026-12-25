import { NextResponse } from "next/server";
import { requireSuperAdmin } from "@/core/permissions/guards";
import { listAuditLogs, recordAudit } from "@/core/db/audit";
import { apiErrorToResponse } from "@/core/auth/errors";

export const dynamic = "force-dynamic";

function parseIntParam(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * GET /api/v1/admin/audit — audit trail, protected server-side by the
 * SUPER_ADMIN guard (401 unauthenticated / 403 wrong role / 200 authorized).
 */
export async function GET(request: Request) {
  try {
    const guard = await requireSuperAdmin(request);
    if (!guard.ok) return guard.response;

    const { searchParams } = new URL(request.url);
    const limit = Math.min(Math.max(parseIntParam(searchParams.get("limit"), 50), 1), 200);
    const offset = Math.max(parseIntParam(searchParams.get("offset"), 0), 0);

    // Audit the admin access first so the returned window includes this event.
    await recordAudit({
      actorId: guard.session.sub,
      actorEmail: guard.session.email,
      action: "ADMIN_AUDIT_VIEWED",
      entityType: "AuditLog",
      metadata: { limit, offset },
    });

    const result = await listAuditLogs({ limit, offset });

    return NextResponse.json(
      { logs: result.logs, total: result.total, limit, offset },
      { status: 200 },
    );
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
