import { route, ok } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { loadOrderFor } from "@/lib/server/order-access";
import { orderView } from "@/lib/server/order-view";
import { db } from "@/lib/server/db";

export const GET = route(async (_req, ctx) => {
  const auth = await requireUser();
  const { id } = await ctx.params;
  const order = await loadOrderFor(id, auth);
  const shipments = await db.shipment.findMany({
    where: { orderId: id },
    select: { awb: true, courierName: true, status: true, trackingUrl: true, estimatedDelivery: true },
  });
  return ok({ ...orderView(order), customerName: order.customerName, shipments });
});
