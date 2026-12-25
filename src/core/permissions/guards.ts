import { NextResponse } from "next/server";
import { readSessionFromRequest, type SessionPayload } from "@/core/auth/session";
import { getUserById } from "@/core/db/users";
import { evaluateProductAccess, type ProductAccessDecision } from "@/core/db/access";
import type { CanonicalProductSlug } from "@/core/db/products";
import { STAFF_ROLES, type Role } from "./roles";

/**
 * Canonical server-side RBAC guards (Constitution §9: permissions are applied
 * server-side on every API/route; hiding UI is never sufficient).
 *
 * Guards are consumed by route handlers as:
 *   const guard = requireAuth(request);
 *   if (!guard.ok) return guard.response;
 */

export interface GuardSuccess {
  ok: true;
  session: SessionPayload;
}

export interface GuardFailure {
  ok: false;
  response: NextResponse;
}

export type GuardResult = GuardSuccess | GuardFailure;

function failure(status: 401 | 403, code: string, message: string): GuardFailure {
  return {
    ok: false,
    response: NextResponse.json({ error: { code, message } }, { status }),
  };
}

/** 401 when no valid signed session cookie is present. */
export function requireAuth(request: Request): GuardResult {
  const session = readSessionFromRequest(request);
  if (!session) {
    return failure(401, "UNAUTHENTICATED", "Authentication required. Please sign in.");
  }
  return { ok: true, session };
}

/** 401 unauthenticated, 403 when the session role is not in the allowed set. */
export function requireRole(request: Request, roles: readonly Role[]): GuardResult {
  const auth = requireAuth(request);
  if (!auth.ok) return auth;
  if (!roles.includes(auth.session.role)) {
    return failure(403, "FORBIDDEN", "Your role is not allowed to access this resource.");
  }
  return auth;
}

/**
 * SUPER_ADMIN-only guard. Re-reads the user from the database on every call so
 * a stale session token can never keep admin power after a role change.
 */
export async function requireSuperAdmin(request: Request): Promise<GuardResult> {
  const auth = requireAuth(request);
  if (!auth.ok) return auth;
  const user = await getUserById(auth.session.sub);
  if (!user || !user.isActive) {
    return failure(401, "UNAUTHENTICATED", "Session user no longer exists or is disabled.");
  }
  if (user.role !== "SUPER_ADMIN") {
    return failure(403, "FORBIDDEN", "SUPER_ADMIN role required.");
  }
  return auth;
}

/**
 * Product access guard: 401 unauthenticated, 403 without an active
 * ProductAccess grant (SUPER_ADMIN bypasses via the canonical access rule).
 */
export async function requireProductAccess(
  request: Request,
  productSlug: CanonicalProductSlug,
): Promise<GuardResult & { decision?: ProductAccessDecision }> {
  const auth = requireAuth(request);
  if (!auth.ok) return auth;
  const decision = await evaluateProductAccess(auth.session.sub, auth.session.role, productSlug);
  if (!decision.hasAccess) {
    return failure(403, "FORBIDDEN", `No active access to product: ${productSlug}.`);
  }
  return { ...auth, decision };
}

/** Convenience set for staff-only routes. */
export function requireStaff(request: Request): GuardResult {
  return requireRole(request, STAFF_ROLES);
}
