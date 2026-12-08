import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { loadOrderFor } from "@/lib/server/order-access";

/** Order progress for the buyer: status history and the courier shipment (AWB, tracking link). */
export const GET = route(async (_req, ctx) => {
  const auth = await requireUser();
  const { id } = await ctx.params;
  const order = await loadOrderFor(id, auth);
  const [history, shipments] = await Promise.all([
    db.orderStatusHistory.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: "asc" },
      select: { toStatus: true, note: true, createdAt: true },
    }),
    db.shipment.findMany({
      where: { orderId: order.id },
      orderBy: { createdAt: "desc" },
      select: { awb: true, courierName: true, status: true, trackingUrl: true, estimatedDelivery: true },
    }),
  ]);
  return ok({ orderNumber: order.orderNumber, status: order.status, history, shipments });
});
