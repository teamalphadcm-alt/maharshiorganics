import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, clientIp } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { issueOtp } from "@/lib/server/otp";
import { notify } from "@/lib/server/mail";
import { emailOnlySchema } from "@/lib/validators/auth";

/** Always returns the same message, so it cannot reveal which emails have accounts. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const input = await readBody(req, emailOnlySchema);
  await consumeRateLimit(`forgot:ip:${clientIp(req) ?? "unknown"}`, 10, 900);
  await consumeRateLimit(`forgot:email:${input.email}`, 5, 900);

  const user = await db.user.findUnique({ where: { email: input.email }, select: { id: true, name: true, email: true } });
  if (user) {
    const code = await issueOtp({ email: user.email, purpose: "PASSWORD_RESET", userId: user.id });
    await notify("password_reset", user.email, { name: user.name, code }, user.id);
  }
  return ok({ message: "If an account exists for this email, a reset code has been sent." });
});
