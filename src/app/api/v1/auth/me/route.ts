import { NextResponse } from "next/server";
import { getCurrentUser } from "@/core/auth/service";
import { ApiError, apiErrorToResponse } from "@/core/auth/errors";
import { requireAuth } from "@/core/permissions/guards";

export const dynamic = "force-dynamic";

/** GET /api/v1/auth/me — 200 with the session user, 401 without a session. */
export async function GET(request: Request) {
  try {
    const guard = requireAuth(request);
    if (!guard.ok) return guard.response;
    const user = await getCurrentUser(guard.session);
    if (!user) {
      throw new ApiError("UNAUTHENTICATED", 401, "Session user no longer exists or is disabled.");
    }
    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
