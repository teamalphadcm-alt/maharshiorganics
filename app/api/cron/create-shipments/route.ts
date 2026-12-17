import { timingSafeEqual } from "crypto";
import { route, ok, errors } from "@/lib/server/http";
import { requireEnv } from "@/lib/server/env";
import { createShipmentForOrder, DEFAULT_BOX, ordersAwaitingShipment } from "@/lib/server/shipments";
import { logError } from "@/lib/server/log";

/**
 * Scheduled job (every 10 minutes). Creates Shiprocket shipments for paid and COD orders that do not
 * have one yet. Failures are logged and retried on the next run. Requires `Authorization: Bearer <CRON_SECRET>`.
 */
export const GET = route(async (req) => {
  const secret = requireEnv("CRON_SECRET");
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw errors.forbidden();

  const pending = await ordersAwaitingShipment();
  let created = 0;
  let failed = 0;
  for (const o of pending) {
    try {
      const r = await createShipmentForOrder(o.id, DEFAULT_BOX);
      if (r.created) created++;
    } catch (err) {
      failed++;
      logError("auto-shipment", err);
    }
  }
  return ok({ checked: pending.length, created, failed });
});
