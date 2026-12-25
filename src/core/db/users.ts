import type { UserRole } from "@prisma/client";
import { db } from "./client";

/**
 * Canonical user DAL. Password hashes NEVER leave this module except through
 * getUserAuthByEmail which is consumed only by the auth service for bcrypt
 * verification (Constitution §9).
 */

export interface UserDto {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
}

export interface UserAuthView extends UserDto {
  passwordHash: string;
}

interface UserRow {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
  passwordHash: string;
}

function toDto(row: UserRow): UserDto {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    role: row.role,
    isActive: row.isActive,
    createdAt: row.createdAt,
  };
}

export async function createUser(input: {
  email: string;
  passwordHash: string;
  name?: string | null;
  role?: UserRole;
}): Promise<UserDto> {
  const row = await db.user.create({
    data: {
      email: input.email,
      passwordHash: input.passwordHash,
      name: input.name ?? null,
      role: input.role ?? "STUDENT",
    },
  });
  return toDto(row);
}

export async function getUserByEmail(email: string): Promise<UserDto | null> {
  const row = await db.user.findUnique({ where: { email } });
  return row ? toDto(row) : null;
}

/** Internal-only view including the password hash for bcrypt verification. */
export async function getUserAuthByEmail(email: string): Promise<UserAuthView | null> {
  const row = await db.user.findUnique({ where: { email } });
  return row ? { ...toDto(row), passwordHash: row.passwordHash } : null;
}

export async function getUserById(id: string): Promise<UserDto | null> {
  const row = await db.user.findUnique({ where: { id } });
  return row ? toDto(row) : null;
}

export async function updateUserRole(userId: string, role: UserRole): Promise<UserDto> {
  const row = await db.user.update({ where: { id: userId }, data: { role } });
  return toDto(row);
}

export async function setUserActive(userId: string, isActive: boolean): Promise<UserDto> {
  const row = await db.user.update({ where: { id: userId }, data: { isActive } });
  return toDto(row);
}

export async function countUsers(): Promise<number> {
  return db.user.count();
}
