import { NextResponse } from "next/server";
import { buildClearSessionCookie } from "@/core/auth/session";
import { readSessionFromRequest } from "@/core/auth/session";
import { recordAudit } from "@/core/db/audit";

export const dynamic = "force-dynamic";

/** POST /api/v1/auth/logout — clears the session cookie and audits the event. */
export async function POST(request: Request) {
  const session = readSessionFromRequest(request);
  if (session) {
    await recordAudit({
      actorId: session.sub,
      actorEmail: session.email,
      action: "AUTH_LOGOUT",
      entityType: "User",
      entityId: session.sub,
    }).catch(() => {
      // Audit best-effort on logout; cookie clearing must still succeed.
    });
  }
  const response = NextResponse.json({ ok: true }, { status: 200 });
  response.headers.set("Set-Cookie", buildClearSessionCookie());
  return response;
}
