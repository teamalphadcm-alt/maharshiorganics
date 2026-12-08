import { db } from "@/lib/server/db";
import { route, ok, errors } from "@/lib/server/http";
import { verifyWebhookSignature } from "@/lib/server/razorpay";
import { applyCapturedPayment, applyFailedPayment } from "@/lib/server/orders";
import { logError, logInfo } from "@/lib/server/log";

type RzEvent = {
  event: string;
  payload: {
    payment?: { entity: { id: string; order_id: string; amount: number; method?: string; error_description?: string | null } };
    refund?: { entity: { id: string; payment_id: string; amount: number; status: string } };
  };
};

/**
 * Razorpay webhook. The signature is checked against the exact raw body before anything is parsed.
 * Each event id is recorded so redeliveries are ignored. Handlers are idempotent in case two
 * deliveries race each other.
 */
export const POST = route(async (req) => {
  const raw = await req.text();
  if (!verifyWebhookSignature(raw, req.headers.get("x-razorpay-signature") ?? "")) {
    throw errors.badRequest("Invalid signature");
  }

  const eventId = req.headers.get("x-razorpay-event-id") ?? "";
  if (eventId && (await db.webhookEvent.findUnique({ where: { id: eventId } }))) {
    return ok({ duplicate: true });
  }

  let event: RzEvent;
  try {
    event = JSON.parse(raw) as RzEvent;
  } catch {
    throw errors.badRequest("Malformed event");
  }

  switch (event.event) {
    case "payment.captured": {
      const p = event.payload.payment?.entity;
      if (p) {
        await applyCapturedPayment({ providerOrderId: p.order_id, providerPaymentId: p.id, method: p.method, amountPaise: p.amount }).catch((err) => {
          // A payment for an order we never created is acknowledged, not retried forever.
          if (!(err && typeof err === "object" && (err as { status?: number }).status === 404)) throw err;
          logInfo("webhook-unknown-payment", { providerOrderId: p.order_id });
        });
      }
      break;
    }
    case "payment.failed": {
      const p = event.payload.payment?.entity;
      if (p) await applyFailedPayment({ providerOrderId: p.order_id, reason: p.error_description ?? undefined });
      break;
    }
    case "refund.processed":
    case "refund.failed": {
      const r = event.payload.refund?.entity;
      if (r) {
        await db.refund.updateMany({
          where: { providerRefundId: r.id },
          data: { status: event.event === "refund.processed" ? "PROCESSED" : "FAILED" },
        });
      }
      break;
    }
    default:
      break;
  }

  if (eventId) {
    await db.webhookEvent
      .create({ data: { id: eventId, provider: "razorpay", eventType: event.event } })
      .catch((err) => logError("webhook-record", err));
  }
  return ok({ received: true });
});
