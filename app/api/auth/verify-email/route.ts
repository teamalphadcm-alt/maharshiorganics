import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, clientIp, errors } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { verifyOtp } from "@/lib/server/otp";
import { notify } from "@/lib/server/mail";
import { verifyEmailSchema } from "@/lib/validators/auth";
import { publicUser } from "@/lib/server/users";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  await consumeRateLimit(`verify-email:ip:${clientIp(req) ?? "unknown"}`, 20, 900);
  const input = await readBody(req, verifyEmailSchema);

  await verifyOtp({ email: input.email, purpose: "EMAIL_VERIFY", code: input.code });
  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user) throw errors.badRequest("This code is not valid");

  const updated = user.emailVerifiedAt
    ? user
    : await db.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() } });
  if (!user.emailVerifiedAt) await notify("welcome", user.email, { name: user.name }, user.id);

  return ok({ user: publicUser(updated) });
});
