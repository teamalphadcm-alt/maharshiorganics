import { route, readBody, ok, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { adjust } from "@/lib/server/inventory";
import { audit } from "@/lib/server/audit";
import { db } from "@/lib/server/db";
import { inventoryAdjustSchema } from "@/lib/validators/catalog";

/** Signed stock change (restock with a positive number, correction with a negative one). Logged to history. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const actor = await requireRole("STAFF");
  const input = await readBody(req, inventoryAdjustSchema);
  const variant = await db.productVariant.findUnique({ where: { id: input.variantId }, select: { id: true } });
  if (!variant) throw errors.notFound("Variant");
  const result = await adjust(input.variantId, input.change, actor.id, input.note, input.change > 0 ? "RESTOCK" : "ADJUSTMENT");
  await audit({ actorId: actor.id, action: "inventory.adjust", entity: "ProductVariant", entityId: input.variantId, meta: { change: input.change, stock: result.stock } });
  return ok(result);
});
