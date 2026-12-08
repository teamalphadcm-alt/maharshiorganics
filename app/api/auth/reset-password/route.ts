import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, clientIp, errors } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { verifyOtp } from "@/lib/server/otp";
import { hashPassword, passwordPolicyError, revokeAllSessions } from "@/lib/server/auth";
import { resetPasswordSchema } from "@/lib/validators/auth";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  await consumeRateLimit(`reset:ip:${clientIp(req) ?? "unknown"}`, 20, 900);
  const input = await readBody(req, resetPasswordSchema);

  const policy = passwordPolicyError(input.newPassword);
  if (policy) throw errors.badRequest(policy);

  await verifyOtp({ email: input.email, purpose: "PASSWORD_RESET", code: input.code });
  const user = await db.user.findUnique({ where: { email: input.email }, select: { id: true } });
  if (!user) throw errors.badRequest("This code is not valid");

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(input.newPassword), failedLogins: 0, lockedUntil: null },
  });
  // Every existing session ends here, including any the attacker may hold.
  await revokeAllSessions(user.id);

  return ok({ message: "Your password has been reset. Please sign in with your new password." });
});
