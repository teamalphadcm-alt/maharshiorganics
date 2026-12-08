import { route, ok, assertSameOrigin, errors } from "@/lib/server/http";
import { requireUser } from "@/lib/server/auth";
import { startRazorpayPayment } from "@/lib/server/orders";
import { loadOrderFor } from "@/lib/server/order-access";

/** Retry payment for an unpaid Razorpay order (for example after a failed or closed payment sheet). */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const auth = await requireUser();
  const { id } = await ctx.params;
  const order = await loadOrderFor(id, auth);
  if (order.paymentMethod !== "RAZORPAY") throw errors.unprocessable("This order is not paid online");
  return ok({ payment: await startRazorpayPayment(order.id) });
});
