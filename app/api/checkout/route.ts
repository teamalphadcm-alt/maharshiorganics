import { route, readBody, created, ok, assertSameOrigin, clientIp, errors } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { db } from "@/lib/server/db";
import { cartContext } from "@/lib/server/cart";
import { createOrder } from "@/lib/server/orders";
import { orderView } from "@/lib/server/order-view";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { checkoutSchema } from "@/lib/validators/commerce";

/**
 * Turns the cart into an order. Customers must be signed in with a verified email. Prices, stock and coupons are re-checked on the server.
 * Razorpay orders return the details needed to open the payment sheet; COD orders are placed immediately.
 * A retried request with the same idempotencyKey returns the original order (200) instead of a new one.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  await consumeRateLimit(`checkout:${clientIp(req) ?? "unknown"}`, 30, 600);
  const auth = await requireUser();
  const input = await readBody(req, checkoutSchema);
  const account = await db.user.findUniqueOrThrow({ where: { id: auth.id }, select: { emailVerifiedAt: true } });
  if (!account.emailVerifiedAt) throw errors.forbidden("Verify your email address before placing an order.");

  const result = await createOrder({
    ctx: await cartContext(auth.id),
    userId: auth.id,
    // Order and receipts always go to the account email, so the verified address is the one used.
    customer: { ...input.customer, email: auth.email ?? input.customer.email },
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
