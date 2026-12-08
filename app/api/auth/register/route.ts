import { db } from "@/lib/server/db";
import { route, readBody, created, assertSameOrigin, clientIp, errors } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { hashPassword, issueSession, passwordPolicyError, setAuthCookies } from "@/lib/server/auth";
import { issueOtp } from "@/lib/server/otp";
import { notify } from "@/lib/server/mail";
import { mergeGuestCartIntoUser } from "@/lib/server/cart";
import { publicUser } from "@/lib/server/users";
import { registerSchema } from "@/lib/validators/auth";
import { cookies } from "next/headers";
import { GUEST_CART_COOKIE } from "@/lib/server/auth";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const ip = clientIp(req) ?? "unknown";
  await consumeRateLimit(`register:ip:${ip}`, 10, 3600);

  const input = await readBody(req, registerSchema);
  const policy = passwordPolicyError(input.password);
  if (policy) throw errors.badRequest(policy);

  const existing = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (existing) throw errors.conflict("An account with this email already exists. Please sign in.");

  const user = await db.user.create({
    data: {
      email: input.email,
      name: input.name,
      phone: input.phone,
      passwordHash: await hashPassword(input.password),
      role: "CUSTOMER",
    },
  });

  // Referral: credit the referrer when the code belongs to someone else. One referral per new account.
  if (input.referralCode) {
    const referrer = await db.user.findUnique({ where: { referralCode: input.referralCode.trim().toUpperCase() }, select: { id: true } });
    if (referrer && referrer.id !== user.id) {
      await db.referral.create({ data: { referrerId: referrer.id, referredUserId: user.id } }).catch(() => undefined);
    }
  }

  const code = await issueOtp({ email: user.email, purpose: "EMAIL_VERIFY", userId: user.id });
  await notify("email_verification", user.email, { name: user.name, code }, user.id);

  const session = await issueSession(user.id, { userAgent: req.headers.get("user-agent") ?? undefined, ip });
  await mergeGuestCartIntoUser(user.id, (await cookies()).get(GUEST_CART_COOKIE)?.value);

  const res = created({ user: publicUser(user) });
  setAuthCookies(res, session.access, session.refresh);
  return res;
});
