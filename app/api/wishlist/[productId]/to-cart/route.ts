import { db } from "@/lib/server/db";
import { route, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { ensureCart, MAX_LINE_QTY } from "@/lib/server/cart";
import { availableQty } from "@/lib/server/products";

/** Moves one unit of a wishlisted product into the cart, using its default in-stock variant. */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { productId } = await ctx.params;

  const product = await db.product.findFirst({
    where: { id: productId, status: "ACTIVE", deletedAt: null },
    include: { variants: { where: { isActive: true }, orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }] } },
  });
  if (!product) throw errors.notFound("Product");
  const variant = product.variants.find((v) => availableQty(v) > 0);
  if (!variant) throw errors.conflict("This product is out of stock");

  const { cartId } = await ensureCart({ userId: auth.id });
  const existing = await db.cartItem.findUnique({ where: { cartId_variantId: { cartId, variantId: variant.id } } });
  const quantity = Math.min(MAX_LINE_QTY, (existing?.quantity ?? 0) + 1);
  if (quantity > availableQty(variant)) throw errors.conflict("Not enough stock for another unit");
  await db.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId: variant.id } },
    create: { cartId, variantId: variant.id, quantity },
    update: { quantity },
  });
  return ok({ variantId: variant.id, quantity });
});
