import { db } from "@/lib/server/db";
import { route, readBody, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { refundOrder, transitionStatus } from "@/lib/server/orders";
import { returnUpdateSchema } from "@/lib/validators/admin";

const NEXT: Record<string, string[]> = {
  REQUESTED: ["APPROVED", "REJECTED"],
  APPROVED: ["PICKED_UP", "REJECTED"],
  PICKED_UP: ["RECEIVED"],
  RECEIVED: ["REFUNDED"],
};

/**
 * Walks a return through its steps. Marking it REFUNDED issues the refund for the amount given,
 * which must not exceed what is still refundable on the order.
 */
export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  const input = await readBody(req, returnUpdateSchema);

  const ret = await db.returnRequest.findUnique({ where: { id } });
  if (!ret) throw errors.notFound("Return");
  if (!(NEXT[ret.status] ?? []).includes(input.status)) {
    throw errors.unprocessable(`A return cannot move from ${ret.status.toLowerCase()} to ${input.status.toLowerCase()}`);
  }

  if (input.status === "REFUNDED") {
    await refundOrder(ret.orderId, { amountPaise: input.refundAmountPaise, reason: "Approved return" });
    await transitionStatus(ret.orderId, "RETURNED", actor.id, "Return received and refunded").catch(() => undefined);
  }

  if (input.status === "REJECTED") {
    // The order goes back to delivered so the customer can see it is no longer under return.
    await transitionStatus(ret.orderId, "DELIVERED", actor.id, "Return rejected").catch(() => undefined);
  }

  const updated = await db.returnRequest.update({
    where: { id },
    data: { status: input.status, adminNote: input.adminNote ?? ret.adminNote },
  });
  await audit({ actorId: actor.id, action: "return.update", entity: "ReturnRequest", entityId: id, meta: { to: input.status } });
  return ok({ return: updated });
});
