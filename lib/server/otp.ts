import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "crypto";
import { db } from "@/lib/server/db";
import { requireEnv } from "@/lib/server/env";
import { errors } from "@/lib/server/http";
import type { OtpPurpose } from "@/lib/generated/prisma/client";

const TTL_MS = 5 * 60_000;
const RESEND_COOLDOWN_MS = 60_000;
const MAX_ATTEMPTS = 5;

/** Six-digit code from a cryptographically secure source. */
export const generateOtp = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

/** Keyed hash, bound to purpose and email, so a code cannot be reused for a different action. */
export function hashOtp(code: string, email: string, purpose: OtpPurpose): string {
  return createHmac("sha256", requireEnv("JWT_SECRET")).update(`${purpose}:${email}:${code}`).digest("hex");
}

/** Invalidates older codes, stores a hash of the new one, and returns the plaintext to email. */
export async function issueOtp(params: { email: string; purpose: OtpPurpose; userId?: string }): Promise<string> {
  const email = params.email.trim().toLowerCase();
  const last = await db.otpVerification.findFirst({
    where: { email, purpose: params.purpose },
    orderBy: { createdAt: "desc" },
  });
  if (last) {
    const wait = RESEND_COOLDOWN_MS - (Date.now() - last.lastSentAt.getTime());
    if (wait > 0) throw errors.tooMany(`Please wait ${Math.ceil(wait / 1000)} seconds before requesting another code`, Math.ceil(wait / 1000));
  }

  const code = generateOtp();
  await db.$transaction([
    db.otpVerification.updateMany({
      where: { email, purpose: params.purpose, consumedAt: null },
      data: { consumedAt: new Date() },
    }),
    db.otpVerification.create({
      data: {
        userId: params.userId,
        email,
        purpose: params.purpose,
        codeHash: hashOtp(code, email, params.purpose),
        expiresAt: new Date(Date.now() + TTL_MS),
        lastSentAt: new Date(),
      },
    }),
  ]);
  return code;
}

/** Checks a code. Wrong codes count toward a limit. A correct code is consumed exactly once. */
export async function verifyOtp(params: { email: string; purpose: OtpPurpose; code: string }): Promise<void> {
  const email = params.email.trim().toLowerCase();
  const row = await db.otpVerification.findFirst({
    where: { email, purpose: params.purpose, consumedAt: null },
    orderBy: { createdAt: "desc" },
  });
  if (!row || row.expiresAt < new Date()) throw errors.badRequest("This code has expired. Request a new one.");
  if (row.attempts >= MAX_ATTEMPTS) throw errors.tooMany("Too many wrong codes. Request a new one.");

  const expected = Buffer.from(row.codeHash, "hex");
  const given = Buffer.from(hashOtp(params.code, email, params.purpose), "hex");
  const matches = expected.length === given.length && timingSafeEqual(expected, given);
  if (!matches) {
    await db.otpVerification.update({ where: { id: row.id }, data: { attempts: { increment: 1 } } });
    throw errors.badRequest("Incorrect code");
  }

  // Consume atomically: only one concurrent request can claim the code.
  const claimed = await db.otpVerification.updateMany({ where: { id: row.id, consumedAt: null }, data: { consumedAt: new Date() } });
  if (claimed.count !== 1) throw errors.badRequest("This code has already been used");
}
