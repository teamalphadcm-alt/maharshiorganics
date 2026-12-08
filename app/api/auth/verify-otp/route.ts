import { cookies } from "next/headers";
import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, clientIp, errors } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { verifyOtp } from "@/lib/server/otp";
import { issueSession, setAuthCookies, GUEST_CART_COOKIE } from "@/lib/server/auth";
import { mergeGuestCartIntoUser } from "@/lib/server/cart";
import { publicUser } from "@/lib/server/users";
import { verifyOtpSchema } from "@/lib/validators/auth";

/** Completes an email-OTP sign-in and starts a session. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const ip = clientIp(req) ?? "unknown";
  await consumeRateLimit(`verify-otp:ip:${ip}`, 30, 900);
  const input = await readBody(req, verifyOtpSchema);

  await verifyOtp({ email: input.email, purpose: "LOGIN", code: input.code });
  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user) throw errors.unauthorized("Could not sign you in. Please try again.");

  // Receiving the code proves the mailbox, so the email counts as verified.
  const updated = await db.user.update({
    where: { id: user.id },
    data: { emailVerifiedAt: user.emailVerifiedAt ?? new Date(), lastLoginAt: new Date(), failedLogins: 0, lockedUntil: null },
  });
  const session = await issueSession(user.id, { userAgent: req.headers.get("user-agent") ?? undefined, ip });
  await mergeGuestCartIntoUser(user.id, (await cookies()).get(GUEST_CART_COOKIE)?.value);

  const res = ok({ user: publicUser(updated) });
  setAuthCookies(res, session.access, session.refresh);
  return res;
});
