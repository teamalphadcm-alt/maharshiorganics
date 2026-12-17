import "server-only";
import { db } from "@/lib/server/db";
import { ConfigError, requireEnv } from "@/lib/server/env";
import { ApiError, errors } from "@/lib/server/http";
import { sendWhatsAppOtp, MessagingError } from "@/lib/server/msg91";
import { OTP_MAX_ATTEMPTS, OTP_RESEND_COOLDOWN_SEC, OTP_TTL_MS, generateOtpCode, hashOtpCode, sameHash } from "@/lib/server/otp-code";

const USER_FIELDS = { id: true, email: true, name: true, phone: true, role: true, emailVerifiedAt: true, createdAt: true, phoneVerifiedAt: true } as const;

/** Creates a new OTP, invalidates older unused ones, and sends the code on WhatsApp. */
export async function issueWhatsAppOtp(phone: string, name: string | undefined): Promise<{ retryAfterSec: number }> {
  const latest = await db.otpChallenge.findFirst({ where: { phone }, orderBy: { createdAt: "desc" }, select: { createdAt: true } });
  const waitMs = latest ? latest.createdAt.getTime() + OTP_RESEND_COOLDOWN_SEC * 1000 - Date.now() : 0;
  if (waitMs > 0) {
    const seconds = Math.ceil(waitMs / 1000);
    throw errors.tooMany(`Please wait ${seconds} seconds before requesting another code.`, seconds);
  }

  const secret = requireEnv("JWT_SECRET");
  const code = generateOtpCode();
  const challenge = await db.$transaction(async (tx) => {
    await tx.otpChallenge.updateMany({ where: { phone, consumedAt: null }, data: { consumedAt: new Date() } });
    return tx.otpChallenge.create({
      data: { phone, name: name ?? null, codeHash: hashOtpCode(phone, code, secret), expiresAt: new Date(Date.now() + OTP_TTL_MS) },
      select: { id: true },
    });
  });

  try {
    await sendWhatsAppOtp(phone, code);
  } catch (err) {
    // Nothing reached the customer, so the code must not stay usable.
    await db.otpChallenge.update({ where: { id: challenge.id }, data: { consumedAt: new Date() } }).catch(() => undefined);
    throw deliveryError(err);
  }
  return { retryAfterSec: OTP_RESEND_COOLDOWN_SEC };
}

function deliveryError(err: unknown): Error {
  if (err instanceof ConfigError) {
    console.error("[whatsapp-otp] not configured:", err.message);
    return new ApiError(503, "SERVICE_UNAVAILABLE", "WhatsApp sign-in is not available right now. Please try again later.");
  }
  if (err instanceof MessagingError) {
    console.error(`[whatsapp-otp] delivery failed: ${err.reason}${err.status ? ` (HTTP ${err.status})` : ""}`);
    if (err.reason === "credentials") return new ApiError(503, "SERVICE_UNAVAILABLE", "WhatsApp sign-in is not available right now. Please try again later.");
    if (err.reason === "unavailable") return new ApiError(502, "DELIVERY_FAILED", "WhatsApp is not responding right now. Please try again in a moment.");
    return new ApiError(502, "DELIVERY_FAILED", "We could not send the code on WhatsApp. Check the number and try again.");
  }
  console.error("[whatsapp-otp] unexpected error while sending");
  return new ApiError(502, "DELIVERY_FAILED", "We could not send the code on WhatsApp. Please try again.");
}

/**
 * Checks a code for a phone number and consumes it on success. Counts every attempt up front, so
 * parallel guesses cannot exceed the limit. Returns the name given when the code was requested.
 */
export async function verifyWhatsAppOtp(phone: string, code: string): Promise<{ name: string | null }> {
  const secret = requireEnv("JWT_SECRET");
  const challenge = await db.otpChallenge.findFirst({ where: { phone, consumedAt: null }, orderBy: { createdAt: "desc" } });
  if (!challenge || challenge.expiresAt < new Date()) throw errors.badRequest("That code has expired. Request a new one.");
  if (challenge.attempts >= OTP_MAX_ATTEMPTS) throw errors.tooMany("Too many incorrect attempts. Request a new code.");

  const counted = await db.otpChallenge.updateMany({
    where: { id: challenge.id, consumedAt: null, attempts: { lt: OTP_MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });
  if (counted.count === 0) throw errors.tooMany("Too many incorrect attempts. Request a new code.");

  if (!sameHash(challenge.codeHash, hashOtpCode(phone, code, secret))) {
    const left = OTP_MAX_ATTEMPTS - challenge.attempts - 1;
    throw errors.badRequest(left > 0 ? `That code is incorrect. ${left} ${left === 1 ? "attempt" : "attempts"} left.` : "That code is incorrect. Request a new code.");
  }

  const consumed = await db.otpChallenge.updateMany({ where: { id: challenge.id, consumedAt: null }, data: { consumedAt: new Date() } });
  if (consumed.count === 0) throw errors.badRequest("That code has already been used. Request a new one.");
  return { name: challenge.name };
}

/** Returns the existing account for a verified number, or creates one (a name is required for new numbers). */
export async function signInOrRegister(phone: string, name: string | null, referralCode?: string) {
  const now = new Date();
  const existing = await db.user.findUnique({ where: { phone }, select: USER_FIELDS });
  if (existing) {
    return db.user.update({
      where: { id: existing.id },
      data: { lastLoginAt: now, phoneVerifiedAt: existing.phoneVerifiedAt ?? now },
      select: USER_FIELDS,
    });
  }

  if (!name) throw errors.badRequest("Enter your name to create your account, then request a new code.");
  const created = await db.user.create({
    data: { phone, name, phoneVerifiedAt: now, lastLoginAt: now },
    select: USER_FIELDS,
  });

  if (referralCode) {
    const referrer = await db.user.findUnique({ where: { referralCode: referralCode.toUpperCase() }, select: { id: true } });
    if (referrer && referrer.id !== created.id) {
      await db.referral.create({ data: { referrerId: referrer.id, referredUserId: created.id } }).catch(() => undefined);
    }
  }
  return created;
}
