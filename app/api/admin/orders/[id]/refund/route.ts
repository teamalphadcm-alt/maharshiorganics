import { route, readBody, created, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { refundOrder } from "@/lib/server/orders";
import { refundSchema } from "@/lib/validators/admin";

/** Refunds the whole order or part of it through Razorpay. Final status arrives via the refund webhook. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  const input = await readBody(req, refundSchema);
  const refund = await refundOrder(id, { amountPaise: input.amountPaise, reason: input.reason });
  await audit({ actorId: actor.id, action: "order.refund", entity: "Order", entityId: id, meta: { amountPaise: refund.amountPaise, refundId: refund.id } });
  return created({ refund });
});
