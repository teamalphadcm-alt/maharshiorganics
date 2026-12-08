import { createHmac } from "crypto";
import { beforeAll, describe, expect, it } from "vitest";

// Test credentials only. These are not real keys.
const KEY_SECRET = "test_key_secret_for_unit_tests_only";
const WEBHOOK_SECRET = "test_webhook_secret_for_unit_tests";

describe("Razorpay signature verification", () => {
  let verifyPaymentSignature: typeof import("@/lib/server/razorpay").verifyPaymentSignature;
  let verifyWebhookSignature: typeof import("@/lib/server/razorpay").verifyWebhookSignature;

  beforeAll(async () => {
    process.env.RAZORPAY_KEY_SECRET = KEY_SECRET;
    process.env.RAZORPAY_WEBHOOK_SECRET = WEBHOOK_SECRET;
    ({ verifyPaymentSignature, verifyWebhookSignature } = await import("@/lib/server/razorpay"));
  });

  const sign = (data: string, secret: string) => createHmac("sha256", secret).update(data).digest("hex");

  it("accepts the checkout signature computed over order_id|payment_id", () => {
    const sig = sign("order_ABC|pay_XYZ", KEY_SECRET);
    expect(verifyPaymentSignature("order_ABC", "pay_XYZ", sig)).toBe(true);
  });

  it("rejects a signature for a different payment id", () => {
    const sig = sign("order_ABC|pay_XYZ", KEY_SECRET);
    expect(verifyPaymentSignature("order_ABC", "pay_OTHER", sig)).toBe(false);
  });

  it("rejects an empty or malformed signature", () => {
    expect(verifyPaymentSignature("order_ABC", "pay_XYZ", "")).toBe(false);
    expect(verifyPaymentSignature("order_ABC", "pay_XYZ", "not-hex")).toBe(false);
  });

  it("verifies webhooks against the exact raw body", () => {
    const body = '{"event":"payment.captured","payload":{}}';
    const sig = sign(body, WEBHOOK_SECRET);
    expect(verifyWebhookSignature(body, sig)).toBe(true);
    // Any change to the body, even whitespace, must fail.
    expect(verifyWebhookSignature(body + " ", sig)).toBe(false);
  });

  it("does not accept the checkout secret for webhooks", () => {
    const body = '{"event":"payment.captured"}';
    expect(verifyWebhookSignature(body, sign(body, KEY_SECRET))).toBe(false);
  });
});
