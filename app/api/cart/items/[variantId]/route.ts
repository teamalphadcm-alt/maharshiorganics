import { db } from "@/lib/server/db";
import { route, readBody, ok, errors, noContent, assertSameOrigin } from "@/lib/server/http";
import { getAuthUser } from "@/lib/server/auth";
import { cartContext, findCart, MAX_LINE_QTY } from "@/lib/server/cart";
import { cartView } from "@/lib/server/cart-view";
import { updateCartItemSchema } from "@/lib/validators/commerce";
import { availableQty } from "@/lib/server/products";

export const PATCH = route(async (req, routeCtx) => {
  assertSameOrigin(req);
  const { variantId } = await routeCtx.params;
  const input = await readBody(req, updateCartItemSchema);
  const auth = await getAuthUser();
  const ctx = await cartContext(auth?.id);
  const cart = await findCart(ctx);
  if (!cart) throw errors.notFound("Cart item");

  if (input.quantity === 0) {
    await db.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
  } else {
    const variant = await db.productVariant.findUnique({ where: { id: variantId } });
    if (!variant || !variant.isActive) throw errors.notFound("Cart item");
    const quantity = Math.min(MAX_LINE_QTY, input.quantity);
    const available = availableQty(variant);
    if (quantity > available) throw errors.conflict(available > 0 ? `Only ${available} left of this item` : "This item is out of stock");
    const updated = await db.cartItem.updateMany({ where: { cartId: cart.id, variantId }, data: { quantity } });
    if (updated.count === 0) throw errors.notFound("Cart item");
  }
  return ok(await cartView(ctx, (auth?.email ?? undefined)));
});

export const DELETE = route(async (req, routeCtx) => {
  assertSameOrigin(req);
  const { variantId } = await routeCtx.params;
  const auth = await getAuthUser();
  const cart = await findCart(await cartContext(auth?.id));
  if (cart) await db.cartItem.deleteMany({ where: { cartId: cart.id, variantId } });
  return noContent();
});
