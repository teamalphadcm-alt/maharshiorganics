import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import Razorpay from "razorpay";
import { requireEnv } from "@/lib/server/env";

let client: Razorpay | undefined;
function rz(): Razorpay {
  if (!client) client = new Razorpay({ key_id: requireEnv("RAZORPAY_KEY_ID"), key_secret: requireEnv("RAZORPAY_KEY_SECRET") });
  return client;
}

/** Constant-time comparison of two hex digests. */
function safeEqualHex(a: string, b: string): boolean {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && x.length > 0 && timingSafeEqual(x, y);
}

/**
 * Checkout verification: HMAC-SHA256 of "order_id|payment_id" with the key secret.
 * A success message from the browser is never trusted without this check.
 */
export function verifyPaymentSignature(orderId: string, paymentId: string, signature: string): boolean {
  const expected = createHmac("sha256", requireEnv("RAZORPAY_KEY_SECRET")).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqualHex(expected, signature);
}

/** Webhook verification: HMAC-SHA256 of the exact raw request body with the webhook secret. */
export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const expected = createHmac("sha256", requireEnv("RAZORPAY_WEBHOOK_SECRET")).update(rawBody).digest("hex");
  return safeEqualHex(expected, signature);
}

export async function createRazorpayOrder(params: { amountPaise: number; receipt: string; notes: Record<string, string> }) {
  return rz().orders.create({
    amount: params.amountPaise,
    currency: "INR",
    receipt: params.receipt.slice(0, 40),
    notes: params.notes,
  });
}

export async function fetchRazorpayPayment(paymentId: string) {
  return rz().payments.fetch(paymentId);
}

export async function refundRazorpayPayment(paymentId: string, amountPaise: number, notes: Record<string, string>) {
  return rz().payments.refund(paymentId, { amount: amountPaise, notes });
}

export const razorpayKeyId = () => requireEnv("RAZORPAY_KEY_ID");
