import { timingSafeEqual } from "crypto";
import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { requireEnv } from "@/lib/server/env";
import { transitionStatus, ORDER_TRANSITIONS } from "@/lib/server/orders";
import { logError } from "@/lib/server/log";

type ShipmentEvent = { awb?: string; current_status?: string; order_id?: string; etd?: string };

function sameSecret(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/**
 * Shiprocket tracking webhook. Authenticated with the shared token in `x-api-key`.
 * Updates the shipment and, when the courier reports delivery or out-for-delivery, moves the order along.
 * Field names follow Shiprocket's documented payload and are not yet verified against a live account.
 */
export const POST = route(async (req) => {
  const token = requireEnv("SHIPROCKET_WEBHOOK_TOKEN");
  if (!sameSecret(req.headers.get("x-api-key") ?? "", token)) throw errors.forbidden("Invalid webhook token");

  let event: ShipmentEvent;
  try {
    event = (await req.json()) as ShipmentEvent;
  } catch {
    throw errors.badRequest("Malformed event");
  }
  if (!event.awb || !event.current_status) return ok({ ignored: true });

  const shipment = await db.shipment.findFirst({ where: { awb: event.awb }, orderBy: { createdAt: "desc" } });
  if (!shipment) return ok({ ignored: true });

  const status = event.current_status.toUpperCase();
  await db.shipment.update({ where: { id: shipment.id }, data: { status } });

  const target = status.includes("DELIVERED") ? "DELIVERED" : status.includes("OUT FOR DELIVERY") ? "OUT_FOR_DELIVERY" : null;
  if (target) {
    const order = await db.order.findUnique({ where: { id: shipment.orderId }, select: { status: true } });
    if (order && ORDER_TRANSITIONS[order.status].includes(target)) {
      await transitionStatus(shipment.orderId, target, null, `Courier update: ${status}`).catch((err) => logError("shipping-webhook-transition", err));
    }
  }
  return ok({ received: true });
});
