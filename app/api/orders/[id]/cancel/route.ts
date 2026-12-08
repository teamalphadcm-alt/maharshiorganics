import { route, readBody, ok, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { cancelOrder } from "@/lib/server/orders";
import { orderView } from "@/lib/server/order-view";
import { cancelOrderSchema } from "@/lib/validators/commerce";

/** Customers can cancel only before the order is confirmed for dispatch. Paid orders are refunded. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { id } = await ctx.params;
  const input = await readBody(req, cancelOrderSchema).catch(() => ({ reason: undefined }));
  const order = await cancelOrder(id, { actorId: auth.id, customerId: auth.id, reason: input.reason ?? "Cancelled by customer" });
  return ok(orderView({ ...order, items: undefined }));
});
