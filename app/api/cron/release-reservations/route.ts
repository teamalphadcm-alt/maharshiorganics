import { timingSafeEqual } from "crypto";
import { route, ok, errors } from "@/lib/server/http";
import { requireEnv } from "@/lib/server/env";
import { releaseExpiredReservations } from "@/lib/server/orders";

/**
 * Scheduled job (call every 5 minutes from the host's cron). Releases stock held by unpaid Razorpay
 * checkouts past their reservation window. Requires `Authorization: Bearer <CRON_SECRET>`.
 */
export const GET = route(async (req) => {
  const secret = requireEnv("CRON_SECRET");
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw errors.forbidden();
  const released = await releaseExpiredReservations();
  return ok({ released });
});
