import { z } from "zod";
import { route, readBody, ok, assertSameOrigin, clientIp, errors } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { issueWhatsAppOtp } from "@/lib/server/whatsapp-auth";
import { normalizeIndianMobile } from "@/lib/phone";

const sendSchema = z.object({
  phone: z.string().trim().max(20),
  name: z.string().trim().min(2, "Enter your full name").max(100).optional(),
});

/**
 * Sends a WhatsApp OTP. The answer is the same whether or not the number has an account,
 * so the endpoint cannot be used to find out who is a customer.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const input = await readBody(req, sendSchema);
  const phone = normalizeIndianMobile(input.phone);
  if (!phone) throw errors.badRequest("Enter a valid 10-digit Indian mobile number");

  const ip = clientIp(req) ?? "unknown";
  await consumeRateLimit(`otp-send:phone:${phone}`, 5, 3600);
  await consumeRateLimit(`otp-send:ip:${ip}`, 20, 3600);

  const { retryAfterSec } = await issueWhatsAppOtp(phone, input.name);
  return ok({ sent: true, channel: "whatsapp", retryAfterSec });
});
