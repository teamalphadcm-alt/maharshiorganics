import { route, readBody, ok, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { transitionStatus } from "@/lib/server/orders";
import { audit } from "@/lib/server/audit";
import { orderStatusSchema } from "@/lib/validators/admin";
import { orderView } from "@/lib/server/order-view";

/** Moves an order through fulfilment. Only transitions in the status map are accepted. */
export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("STAFF");
  const { id } = await ctx.params;
  const input = await readBody(req, orderStatusSchema);
  const order = await transitionStatus(id, input.status, actor.id, input.note);
  await audit({ actorId: actor.id, action: "order.status", entity: "Order", entityId: id, meta: { to: input.status } });
  return ok(orderView({ ...order, items: undefined }));
});
