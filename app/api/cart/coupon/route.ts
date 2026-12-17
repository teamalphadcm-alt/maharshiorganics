import { db } from "@/lib/server/db";
import { route, readBody, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { getAuthUser } from "@/lib/server/auth";
import { cartContext, findCart } from "@/lib/server/cart";
import { cartView } from "@/lib/server/cart-view";
import { couponCodeSchema } from "@/lib/validators/commerce";
import { summarise } from "@/lib/server/pricing";

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const { code } = await readBody(req, couponCodeSchema);
  const auth = await getAuthUser();
  const ctx = await cartContext(auth?.id);
  const cart = await findCart(ctx);
  if (!cart || cart.items.length === 0) throw errors.unprocessable("Add something to your cart first");

  // Check the code against the current cart before saving it.
  const check = await summarise(
    cart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
    code.toUpperCase(),
    { userId: auth?.id, email: (auth?.email ?? undefined) },
  );
  if (check.couponMessage) throw errors.unprocessable(check.couponMessage);

  await db.cart.update({ where: { id: cart.id }, data: { couponCode: check.couponCode } });
  return ok(await cartView(ctx, (auth?.email ?? undefined)));
});

export const DELETE = route(async (req) => {
  assertSameOrigin(req);
  const auth = await getAuthUser();
  const ctx = await cartContext(auth?.id);
  const cart = await findCart(ctx);
  if (cart) await db.cart.update({ where: { id: cart.id }, data: { couponCode: null } });
  return ok(await cartView(ctx, (auth?.email ?? undefined)));
});
