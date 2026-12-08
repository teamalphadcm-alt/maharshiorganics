import { beforeAll, describe, expect, it } from "vitest";

describe("password policy", () => {
  let passwordPolicyError: (p: string) => string | null;
  beforeAll(async () => {
    ({ passwordPolicyError } = await import("@/lib/server/auth"));
  });

  it("requires at least 8 characters", () => {
    expect(passwordPolicyError("abc123")).not.toBeNull();
  });

  it("requires a letter and a number", () => {
    expect(passwordPolicyError("abcdefgh")).toMatch(/letter and one number/);
    expect(passwordPolicyError("12345678")).toMatch(/letter and one number/);
  });

  it("accepts a password that meets the policy", () => {
    expect(passwordPolicyError("organic2026")).toBeNull();
  });

  it("rejects passwords over 128 characters", () => {
    expect(passwordPolicyError("a1" + "x".repeat(200))).toMatch(/too long/);
  });
});

describe("unsubscribe tokens", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "unit-test-secret-at-least-32-characters-long";
  });

  it("round-trips an email and rejects tampering", async () => {
    const { createUnsubscribeToken, verifyUnsubscribeToken } = await import("@/lib/server/unsubscribe");
    const token = createUnsubscribeToken("buyer@example.com");
    expect(verifyUnsubscribeToken(token)).toBe("buyer@example.com");

    const [enc, sig] = token.split(".");
    const forged = `${Buffer.from("other@example.com").toString("base64url")}.${sig}`;
    expect(verifyUnsubscribeToken(forged)).toBeNull();
    expect(verifyUnsubscribeToken(`${enc}.`)).toBeNull();
    expect(verifyUnsubscribeToken("garbage")).toBeNull();
  });
});

describe("content validators", () => {
  it("accepts an Indian mobile number and rejects a malformed pincode in checkout", async () => {
    const { checkoutSchema } = await import("@/lib/validators/commerce");
    const base = {
      customer: { name: "Asha Rao", email: "asha@example.com", phone: "9876543210" },
      shippingAddress: { fullName: "Asha Rao", phone: "9876543210", line1: "12 Main Road", city: "Bengaluru", state: "Karnataka", pincode: "560010", country: "IN" },
      paymentMethod: "RAZORPAY",
    };
    expect(checkoutSchema.safeParse(base).success).toBe(true);
    const badPin = { ...base, shippingAddress: { ...base.shippingAddress, pincode: "0123" } };
    expect(checkoutSchema.safeParse(badPin).success).toBe(false);
  });

  it("never accepts a client-supplied price in checkout", async () => {
    const { checkoutSchema } = await import("@/lib/validators/commerce");
    const withPrice = {
      customer: { name: "Asha Rao", email: "asha@example.com", phone: "9876543210" },
      shippingAddress: { fullName: "Asha Rao", phone: "9876543210", line1: "12 Main Road", city: "Bengaluru", state: "Karnataka", pincode: "560010" },
      paymentMethod: "COD",
      totalPaise: 1,
    };
    // Zod strips unknown keys by default, so the price is dropped rather than trusted.
    const parsed = checkoutSchema.parse(withPrice) as Record<string, unknown>;
    expect(parsed.totalPaise).toBeUndefined();
  });

  it("limits cart quantities to 1–20", async () => {
    const { addToCartSchema } = await import("@/lib/validators/commerce");
    expect(addToCartSchema.safeParse({ variantId: "clvariant0001", quantity: 0 }).success).toBe(false);
    expect(addToCartSchema.safeParse({ variantId: "clvariant0001", quantity: 21 }).success).toBe(false);
    expect(addToCartSchema.safeParse({ variantId: "clvariant0001", quantity: 20 }).success).toBe(true);
  });
});
