import { NextResponse } from "next/server";
import { registerUser } from "@/core/auth/service";
import { apiErrorToResponse } from "@/core/auth/errors";
import { registerSchema } from "@/core/auth/validation";

export const dynamic = "force-dynamic";

/** POST /api/v1/auth/register — creates a STUDENT account and signs it in. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const input = registerSchema.parse(body ?? {});
    const result = await registerUser(input);
    const response = NextResponse.json(
      { user: result.user },
      { status: 201 },
    );
    response.headers.set("Set-Cookie", result.sessionCookie);
    return response;
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
