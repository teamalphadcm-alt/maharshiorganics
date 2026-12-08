import { beforeAll, describe, expect, it } from "vitest";
import { hasRole } from "@/lib/server/auth";

describe("role hierarchy", () => {
  it("lets higher roles pass lower checks and never the reverse", () => {
    expect(hasRole("SUPER_ADMIN", "ADMIN")).toBe(true);
    expect(hasRole("ADMIN", "STAFF")).toBe(true);
    expect(hasRole("STAFF", "ADMIN")).toBe(false);
    expect(hasRole("CUSTOMER", "STAFF")).toBe(false);
    expect(hasRole("CUSTOMER", "CUSTOMER")).toBe(true);
  });
});

describe("OTP hashing", () => {
  let hashOtp: (code: string, email: string, purpose: "LOGIN" | "EMAIL_VERIFY" | "PASSWORD_RESET") => string;
  beforeAll(async () => {
    process.env.JWT_SECRET = "unit-test-secret-at-least-32-characters-long";
    ({ hashOtp } = await import("@/lib/server/otp"));
  });

  it("is deterministic for the same code, email and purpose", () => {
    expect(hashOtp("123456", "a@example.com", "LOGIN")).toBe(hashOtp("123456", "a@example.com", "LOGIN"));
  });

  it("changes when the code, email or purpose changes, so a code cannot be reused elsewhere", () => {
    const base = hashOtp("123456", "a@example.com", "LOGIN");
    expect(hashOtp("654321", "a@example.com", "LOGIN")).not.toBe(base);
    expect(hashOtp("123456", "b@example.com", "LOGIN")).not.toBe(base);
    expect(hashOtp("123456", "a@example.com", "PASSWORD_RESET")).not.toBe(base);
  });

  it("does not store the plaintext code", () => {
    expect(hashOtp("123456", "a@example.com", "LOGIN")).not.toContain("123456");
  });
});
