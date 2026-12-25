import { NextResponse } from "next/server";
import { loginUser } from "@/core/auth/service";
import { apiErrorToResponse } from "@/core/auth/errors";
import { loginSchema } from "@/core/auth/validation";

export const dynamic = "force-dynamic";

/** POST /api/v1/auth/login — verifies credentials and issues the session cookie. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const input = loginSchema.parse(body ?? {});
    const result = await loginUser(input);
    const response = NextResponse.json({ user: result.user }, { status: 200 });
    response.headers.set("Set-Cookie", result.sessionCookie);
    return response;
  } catch (error) {
    return apiErrorToResponse(error);
  }
}
