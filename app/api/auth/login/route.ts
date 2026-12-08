import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, clientIp, errors } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { issueSession, setAuthCookies, verifyPassword, GUEST_CART_COOKIE } from "@/lib/server/auth";
import { mergeGuestCartIntoUser } from "@/lib/server/cart";
import { dummyHash, publicUser } from "@/lib/server/users";
import { loginSchema } from "@/lib/validators/auth";
import { cookies } from "next/headers";

const MAX_FAILURES = 5;
const LOCK_MINUTES = 15;

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const ip = clientIp(req) ?? "unknown";
  await consumeRateLimit(`login:ip:${ip}`, 30, 900);

  const input = await readBody(req, loginSchema);
  await consumeRateLimit(`login:email:${input.email}`, 10, 900);

  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user) {
    await verifyPassword(input.password, await dummyHash()); // equalise timing
    throw errors.unauthorized("Email or password is incorrect");
  }
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const mins = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
    throw errors.tooMany(`This account is temporarily locked. Try again in ${mins} minutes.`, mins * 60);
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    const failures = user.failedLogins + 1;
    await db.user.update({
      where: { id: user.id },
      data: failures >= MAX_FAILURES
        ? { failedLogins: 0, lockedUntil: new Date(Date.now() + LOCK_MINUTES * 60_000) }
        : { failedLogins: failures },
    });
    throw errors.unauthorized("Email or password is incorrect");
  }

  await db.user.update({ where: { id: user.id }, data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() } });
  const session = await issueSession(user.id, { userAgent: req.headers.get("user-agent") ?? undefined, ip });
  await mergeGuestCartIntoUser(user.id, (await cookies()).get(GUEST_CART_COOKIE)?.value);

  const res = ok({ user: publicUser(user) });
  setAuthCookies(res, session.access, session.refresh);
  return res;
});
