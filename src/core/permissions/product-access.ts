/**
 * Canonical product access rule (Constitution §8: single source of truth for
 * the "is this access row active?" decision). Pure function — no DB access.
 */

export interface AccessRowView {
  expiresAt: Date | string | null;
}

/**
 * A ProductAccess row is active when it has no expiry date, or its expiry is
 * still in the future. Expired rows must never grant access.
 */
export function isAccessRowActive(row: AccessRowView, now: Date = new Date()): boolean {
  if (!row.expiresAt) return true;
  const expiresAt = row.expiresAt instanceof Date ? row.expiresAt : new Date(row.expiresAt);
  return expiresAt.getTime() > now.getTime();
}
