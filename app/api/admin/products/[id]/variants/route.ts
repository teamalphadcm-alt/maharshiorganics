import { db } from "@/lib/server/db";
import { route, readBody, created, ok, assertSameOrigin, errors } from "@/lib/server/http";
import { requireRole } from "@/lib/server/auth";
import { audit } from "@/lib/server/audit";
import { variantInputSchema } from "@/lib/validators/catalog";

export const GET = route(async (_req, ctx) => {
  await requireRole("STAFF");
  const { id } = await ctx.params;
  const variants = await db.productVariant.findMany({ where: { productId: id }, orderBy: { createdAt: "asc" } });
  return ok({ variants });
});

/** Adds a variant. Its opening stock is written through the ledger, so it shows in history. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const actor = await requireRole("ADMIN");
  const { id } = await ctx.params;
  const product = await db.product.findFirst({ where: { id, deletedAt: null }, select: { id: true, pricePaise: true, salePricePaise: true } });
  if (!product) throw errors.notFound("Product");
  const input = await readBody(req, variantInputSchema);

  const variant = await db.$transaction(async (tx) => {
    const v = await tx.productVariant.create({
      data: { ...input, productId: id, stock: 0, isActive: input.isActive ?? true, isDefault: input.isDefault ?? false },
    });
    if (input.isDefault) await tx.productVariant.updateMany({ where: { productId: id, NOT: { id: v.id } }, data: { isDefault: false } });
    if (input.stock > 0) {
      await tx.productVariant.update({ where: { id: v.id }, data: { stock: input.stock } });
      await tx.inventoryHistory.create({ data: { variantId: v.id, change: input.stock, stockAfter: input.stock, reason: "RESTOCK", actorId: actor.id, note: "Opening stock" } });
    }
    return v;
  });

  await audit({ actorId: actor.id, action: "variant.create", entity: "ProductVariant", entityId: variant.id, meta: { productId: id, sku: variant.sku } });
  return created({ variant });
});
