import { z } from "zod";

/**
 * Canonical auth input validation (zod). Email is normalized (trim + lowercase)
 * before validation so that login is case-insensitive by construction.
 */

const normalizedEmail = z.preprocess(
  (value) => (typeof value === "string" ? value.trim().toLowerCase() : value),
  z.email(),
);

export const registerSchema = z.object({
  email: normalizedEmail,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be at most 72 characters (bcrypt limit)."),
  name: z.string().trim().min(1).max(80).optional(),
});

export const loginSchema = z.object({
  email: normalizedEmail,
  password: z.string().min(1, "Password is required.").max(72),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
