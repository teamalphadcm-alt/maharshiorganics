import { z } from "zod";
import { route, readBody, ok, assertSameOrigin, clientIp, errors } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { createSession, setSessionCookie } from "@/lib/server/auth";
import { signInOrRegister, verifyWhatsAppOtp } from "@/lib/server/whatsapp-auth";
import { normalizeIndianMobile } from "@/lib/phone";
import { publicUser } from "@/lib/server/users";

const verifySchema = z.object({
  phone: z.string().trim().max(20),
  code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
  referralCode: z.string().trim().max(32).optional(),
});

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const input = await readBody(req, verifySchema);
  const phone = normalizeIndianMobile(input.phone);
  if (!phone) throw errors.badRequest("Enter a valid 10-digit Indian mobile number");

  const ip = clientIp(req) ?? "unknown";
  await consumeRateLimit(`otp-verify:phone:${phone}`, 15, 900);
  await consumeRateLimit(`otp-verify:ip:${ip}`, 60, 900);

  const { name } = await verifyWhatsAppOtp(phone, input.code);
  const user = await signInOrRegister(phone, name, input.referralCode);
  const token = await createSession(user.id, { userAgent: req.headers.get("user-agent") ?? undefined, ip });

  const res = ok({ user: publicUser(user) });
  setSessionCookie(res, token);
  return res;
});
