import { route, readBody, created, ok, assertSameOrigin, clientIp } from "@/lib/server/http";
import { getAuthUser } from "@/lib/server/auth";
import { cartContext } from "@/lib/server/cart";
import { createOrder } from "@/lib/server/orders";
import { orderView } from "@/lib/server/order-view";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { checkoutSchema } from "@/lib/validators/commerce";

/**
 * Turns the cart into an order. Prices, stock and coupons are re-checked on the server.
 * Razorpay orders return the details needed to open the payment sheet; COD orders are placed immediately.
 * A retried request with the same idempotencyKey returns the original order (200) instead of a new one.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  await consumeRateLimit(`checkout:${clientIp(req) ?? "unknown"}`, 30, 600);
  const input = await readBody(req, checkoutSchema);
  const auth = await getAuthUser();

  const result = await createOrder({
    ctx: await cartContext(auth?.id),
    userId: auth?.id,
    customer: input.customer,
    shippingAddress: input.shippingAddress,
    billingAddress: input.billingAddress,
    paymentMethod: input.paymentMethod,
    couponCode: input.couponCode,
    deliveryInstructions: input.deliveryInstructions,
    idempotencyKey: input.idempotencyKey,
  });

  const body = { order: orderView(result.order), payment: result.payment };
  return result.reused ? ok(body) : created(body);
});
