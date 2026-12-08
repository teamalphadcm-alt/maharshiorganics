import { db } from "@/lib/server/db";
import { route, readBody, ok, noContent, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { variantInputSchema } from "@/lib/validators/catalog";

// Stock is deliberately excluded: stock only changes through /api/admin/inventory/adjust.
const patchSchema = variantInputSchema.omit({ stock: true }).partial();

export const PATCH = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { variantId } = await ctx.params;
  const existing = await db.productVariant.findUnique({ where: { id: variantId }, include: { product: { select: { pricePaise: true, salePricePaise: true } } } });
  if (!existing) throw errors.notFound("Variant");
  const input = await readBody(req, patchSchema);

  const nextPrice = input.pricePaise ?? existing.pricePaise ?? existing.product.pricePaise;
  const nextSale = input.salePricePaise === undefined ? existing.salePricePaise : input.salePricePaise;
  if (nextSale !== null && nextSale >= nextPrice) throw errors.unprocessable("Sale price must be lower than the price");

  const variant = await db.$transaction(async (tx) => {
    if (input.isDefault) await tx.productVariant.updateMany({ where: { productId: existing.productId, NOT: { id: variantId } }, data: { isDefault: false } });
    return tx.productVariant.update({ where: { id: variantId }, data: input });
  });
  await audit({ actorId: actor.id, action: "variant.update", entity: "ProductVariant", entityId: variantId, meta: { fields: Object.keys(input) } });
  return ok({ variant });
});

/** Deactivates a variant so it can no longer be bought. Its history is kept. */
export const DELETE = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { variantId } = await ctx.params;
  const v = await db.productVariant.findUnique({ where: { id: variantId } });
  if (!v) throw errors.notFound("Variant");
  await db.productVariant.update({ where: { id: variantId }, data: { isActive: false, isDefault: false } });
  await audit({ actorId: actor.id, action: "variant.deactivate", entity: "ProductVariant", entityId: variantId });
  return noContent();
});
