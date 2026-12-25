import { compare, hash } from "bcryptjs";

/**
 * Canonical password hashing (Constitution §9: unified authentication).
 * bcryptjs with 10 rounds — deterministic format, per-hash random salt.
 */

const BCRYPT_ROUNDS = 10;

export async function hashPassword(plainPassword: string): Promise<string> {
  return hash(plainPassword, BCRYPT_ROUNDS);
}

export async function verifyPassword(plainPassword: string, passwordHash: string): Promise<boolean> {
  return compare(plainPassword, passwordHash);
}
