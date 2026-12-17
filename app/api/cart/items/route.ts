import { db } from "@/lib/server/db";
import { route, readBody, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { getAuthUser, setGuestCartCookie } from "@/lib/server/auth";
import { cartContext, ensureCart, MAX_LINE_QTY } from "@/lib/server/cart";
import { cartView } from "@/lib/server/cart-view";
import { addToCartSchema } from "@/lib/validators/commerce";
import { availableQty } from "@/lib/server/products";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const input = await readBody(req, addToCartSchema);
  const auth = await getAuthUser();
  const ctx = await cartContext(auth?.id);

  const variant = await db.productVariant.findUnique({
    where: { id: input.variantId },
    include: { product: { select: { status: true, deletedAt: true } } },
  });
  if (!variant || !variant.isActive || variant.product.status !== "ACTIVE" || variant.product.deletedAt) {
    throw errors.notFound("Product");
  }

  const { cartId, newGuestToken } = await ensureCart(ctx);
  const existing = await db.cartItem.findUnique({ where: { cartId_variantId: { cartId, variantId: variant.id } } });
  const quantity = Math.min(MAX_LINE_QTY, (existing?.quantity ?? 0) + input.quantity);
  const available = availableQty(variant);
  if (quantity > available) {
    throw errors.conflict(available > 0 ? `Only ${available} left of this item` : "This item is out of stock");
  }

  await db.cartItem.upsert({
    where: { cartId_variantId: { cartId, variantId: variant.id } },
    create: { cartId, variantId: variant.id, quantity },
    update: { quantity },
  });

  const res = ok(await cartView({ ...ctx, guestToken: newGuestToken ?? ctx.guestToken }, (auth?.email ?? undefined)));
  if (newGuestToken) setGuestCartCookie(res, newGuestToken);
  return res;
});
