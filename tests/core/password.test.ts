import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/core/auth/password";

describe("password hashing (bcryptjs)", () => {
  it("produces a bcrypt hash with cost 10", async () => {
    const hash = await hashPassword("S3cure-Passw0rd!");
    expect(hash).toMatch(/^\$2[aby]\$10\$/);
    expect(hash.length).toBeGreaterThan(50);
  });

  it("verifies the correct password and rejects a wrong one", async () => {
    const hash = await hashPassword("S3cure-Passw0rd!");
    expect(await verifyPassword("S3cure-Passw0rd!", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("generates a unique salt per hash (same password, different hashes)", async () => {
    const first = await hashPassword("same-password");
    const second = await hashPassword("same-password");
    expect(first).not.toBe(second);
    expect(await verifyPassword("same-password", first)).toBe(true);
    expect(await verifyPassword("same-password", second)).toBe(true);
  });

  it("handles Arabic passwords and special characters", async () => {
    const hash = await hashPassword("كلمة-سر-قوية#2026");
    expect(await verifyPassword("كلمة-سر-قوية#2026", hash)).toBe(true);
    expect(await verifyPassword("كلمة-سر-قوية#2025", hash)).toBe(false);
  });

  it("rejects tampered hashes instead of throwing", async () => {
    const hash = await hashPassword("another-password");
    const tampered = `${hash.slice(0, -3)}xxx`;
    expect(await verifyPassword("another-password", tampered)).toBe(false);
  });
});
