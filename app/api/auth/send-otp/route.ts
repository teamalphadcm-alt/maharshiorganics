import { db } from "@/lib/server/db";
import { route, readBody, ok, assertSameOrigin, clientIp } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { issueOtp } from "@/lib/server/otp";
import { notify } from "@/lib/server/mail";
import { sendOtpSchema } from "@/lib/validators/auth";

/** Sends a sign-in code. Always answers the same way, so it cannot reveal which emails are registered. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const input = await readBody(req, sendOtpSchema);
  await consumeRateLimit(`send-otp:ip:${clientIp(req) ?? "unknown"}`, 10, 900);
  await consumeRateLimit(`send-otp:email:${input.email}`, 5, 900);

  const user = await db.user.findUnique({ where: { email: input.email }, select: { id: true, name: true, email: true } });
  if (user) {
    const code = await issueOtp({ email: user.email, purpose: "LOGIN", userId: user.id });
    await notify("login_otp", user.email, { name: user.name, code }, user.id);
  }
  return ok({ message: "If an account exists for this email, a code has been sent.", expiresInSeconds: 300 });
});
