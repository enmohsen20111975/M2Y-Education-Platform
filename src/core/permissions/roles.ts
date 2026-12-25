import type { UserRole } from "@prisma/client";

/**
 * Canonical role definitions (Constitution §9: unified roles across modules).
 * SUPER_ADMIN      — full platform control, bypasses product access checks.
 * CONTENT_EDITOR   — manages shared content (W4+ admin surfaces).
 * INSTRUCTOR       — manages assigned learning content.
 * STUDENT          — default role; access limited by ProductAccess grants.
 */

export type Role = UserRole;

export const ALL_ROLES: readonly Role[] = ["SUPER_ADMIN", "CONTENT_EDITOR", "INSTRUCTOR", "STUDENT"];

export const STAFF_ROLES: readonly Role[] = ["SUPER_ADMIN", "CONTENT_EDITOR", "INSTRUCTOR"];

export function isStaffRole(role: Role): boolean {
  return STAFF_ROLES.includes(role);
}

export function isSuperAdminRole(role: Role): boolean {
  return role === "SUPER_ADMIN";
}
