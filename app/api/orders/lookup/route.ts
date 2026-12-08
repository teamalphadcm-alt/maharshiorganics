import { db } from "@/lib/server/db";
import { route, ok, readQuery, clientIp, errors } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { orderTrackQuerySchema } from "@/lib/validators/commerce";
import { orderView } from "@/lib/server/order-view";

/**
 * Guest order lookup: order number plus the email used at checkout. Both must match, and the
 * endpoint is rate limited so order numbers cannot be guessed in bulk.
 */
export const GET = route(async (req) => {
  await consumeRateLimit(`order-lookup:${clientIp(req) ?? "unknown"}`, 10, 600);
  const q = readQuery(req, orderTrackQuerySchema);
  const order = await db.order.findFirst({
    where: { orderNumber: q.orderNumber, customerEmail: q.email },
    include: { items: true, history: { orderBy: { createdAt: "asc" }, select: { toStatus: true, createdAt: true } } },
  });
  if (!order) throw errors.notFound("Order");
  return ok({ ...orderView(order), history: order.history });
});
