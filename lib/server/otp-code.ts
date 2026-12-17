import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "crypto";

export const OTP_LENGTH = 6;
export const OTP_TTL_MS = 5 * 60_000;
export const OTP_RESEND_COOLDOWN_SEC = 60;
export const OTP_MAX_ATTEMPTS = 5;

/** A uniformly random six-digit code, zero-padded. */
export function generateOtpCode(): string {
  return randomInt(0, 10 ** OTP_LENGTH).toString().padStart(OTP_LENGTH, "0");
}

/** Keyed hash of a code, bound to the phone number so a code cannot be replayed for another number. */
export function hashOtpCode(phone: string, code: string, secret: string): string {
  return createHmac("sha256", secret).update(`whatsapp-otp:${phone}:${code}`).digest("hex");
}

export function sameHash(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
