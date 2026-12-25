import type { UserRole } from "@prisma/client";
import { ApiError } from "./errors";
import { hashPassword, verifyPassword } from "./password";
import { buildSessionCookie, signSession } from "./session";
import { createUser, getUserAuthByEmail, getUserByEmail, getUserById, type UserDto } from "@/core/db/users";
import { recordAudit } from "@/core/db/audit";
import type { LoginInput, RegisterInput } from "./validation";

/**
 * Canonical unified authentication service (Constitution §9: one account, one
 * login system across all modules). Routes call these functions only — no
 * direct DB access, no duplicated auth logic.
 */

export interface AuthSuccess {
  user: UserDto;
  sessionToken: string;
  sessionCookie: string;
}

function createSession(user: UserDto): AuthSuccess {
  const sessionToken = signSession({ sub: user.id, email: user.email, role: user.role });
  return {
    user,
    sessionToken,
    sessionCookie: buildSessionCookie(sessionToken),
  };
}

export async function registerUser(input: RegisterInput): Promise<AuthSuccess> {
  const email = input.email.trim().toLowerCase();
  const existing = await getUserByEmail(email);
  if (existing) {
    throw new ApiError("EMAIL_TAKEN", 409, "This email is already registered.");
  }
  const passwordHash = await hashPassword(input.password);
  // Public registration always creates STUDENT accounts; role changes happen
  // only through admin actions on the server (RBAC).
  const user = await createUser({
    email,
    passwordHash,
    name: input.name ?? null,
    role: "STUDENT",
  });
  await recordAudit({
    actorId: user.id,
    actorEmail: user.email,
    action: "AUTH_REGISTER",
    entityType: "User",
    entityId: user.id,
  });
  return createSession(user);
}

export async function loginUser(input: LoginInput): Promise<AuthSuccess> {
  const email = input.email.trim().toLowerCase();
  const authView = await getUserAuthByEmail(email);
  if (!authView) {
    throw new ApiError("INVALID_CREDENTIALS", 401, "Invalid email or password.");
  }
  if (!authView.isActive) {
    throw new ApiError("ACCOUNT_DISABLED", 403, "This account is disabled.");
  }
  const valid = await verifyPassword(input.password, authView.passwordHash);
  if (!valid) {
    await recordAudit({
      actorId: null,
      actorEmail: email,
      action: "AUTH_LOGIN_FAILED",
      entityType: "User",
      entityId: authView.id,
    });
    throw new ApiError("INVALID_CREDENTIALS", 401, "Invalid email or password.");
  }
  const user: UserDto = {
    id: authView.id,
    email: authView.email,
    name: authView.name,
    role: authView.role,
    isActive: authView.isActive,
    createdAt: authView.createdAt,
  };
  await recordAudit({
    actorId: user.id,
    actorEmail: user.email,
    action: "AUTH_LOGIN",
    entityType: "User",
    entityId: user.id,
  });
  return createSession(user);
}

export async function getCurrentUser(session: {
  sub: string;
  email: string;
  role: UserRole;
}): Promise<UserDto | null> {
  const user = await getUserById(session.sub);
  if (!user || !user.isActive) return null;
  return user;
}
