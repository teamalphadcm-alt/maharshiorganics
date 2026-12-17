import { route, readBody, ok, assertSameOrigin } from "@/lib/server/http";
import { getAuthUser } from "@/lib/server/auth";
import { cartContext, findCart } from "@/lib/server/cart";
import { couponCodeSchema } from "@/lib/validators/commerce";
import { summarise } from "@/lib/server/pricing";

/** Tells the browser whether a code would apply to the current cart, and how much it saves. */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const { code } = await readBody(req, couponCodeSchema);
  const auth = await getAuthUser();
  const cart = await findCart(await cartContext(auth?.id));
  const lines = (cart?.items ?? []).map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
  if (lines.length === 0) return ok({ valid: false, message: "Add something to your cart first", discountPaise: 0 });

  const s = await summarise(lines, code.toUpperCase(), { userId: auth?.id, email: (auth?.email ?? undefined) });
  if (s.couponMessage || !s.couponCode) {
    return ok({ valid: false, message: s.couponMessage ?? "This coupon code is not valid", discountPaise: 0 });
  }
  return ok({ valid: true, code: s.couponCode, discountPaise: s.discountPaise, message: "Coupon applied" });
});
