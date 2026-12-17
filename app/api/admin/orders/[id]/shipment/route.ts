import { db } from "@/lib/server/db";
import { route, readBody, created, ok, assertSameOrigin } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { loadOrderFor } from "@/lib/server/order-access";
import { shipmentSchema } from "@/lib/validators/admin";
import { createShipmentForOrder } from "@/lib/server/shipments";

/** Staff can create a shipment by hand, for example to correct dimensions or retry a failed automatic one. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("STAFF");
  const { id } = await ctx.params;
  const dims = await readBody(req, shipmentSchema);
  await loadOrderFor(id, actor);

  const result = await createShipmentForOrder(id, dims);
  if (result.created) await audit({ actorId: actor.id, action: "shipment.create", entity: "Order", entityId: id, meta: { awb: result.shipment.awb } });
  return result.created ? created({ shipment: result.shipment }) : ok({ shipment: result.shipment });
});

export const GET = route(async (_req, ctx) => {
  const actor = await requireRole("STAFF");
  const { id } = await ctx.params;
  const shipments = await db.shipment.findMany({ where: { orderId: (await loadOrderFor(id, actor)).id }, orderBy: { createdAt: "desc" } });
  return ok({ shipments });
});
