import { route, readBody, ok, errors, assertSameOrigin } from "@/lib/server/http";
import { verifyPaymentSignature, fetchRazorpayPayment } from "@/lib/server/razorpay";
import { applyCapturedPayment } from "@/lib/server/orders";
import { verifyPaymentSchema } from "@/lib/validators/commerce";

/**
 * Called by the browser after the Razorpay sheet reports success. The browser's word is not enough:
 * the signature must match, and the payment is fetched from Razorpay to confirm its status and amount.
 * The webhook performs the same update, so whichever arrives first wins and the other is a no-op.
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  const input = await readBody(req, verifyPaymentSchema);

  if (!verifyPaymentSignature(input.razorpay_order_id, input.razorpay_payment_id, input.razorpay_signature)) {
    throw errors.badRequest("Payment could not be verified");
  }

  const payment = await fetchRazorpayPayment(input.razorpay_payment_id);
  if (payment.order_id !== input.razorpay_order_id) throw errors.badRequest("Payment could not be verified");

  if (payment.status === "authorized") {
    // Captured shortly after by the gateway; the webhook will confirm it.
    return ok({ status: "PENDING" });
  }
  if (payment.status !== "captured") throw errors.unprocessable("Payment was not completed");

  const result = await applyCapturedPayment({
    providerOrderId: input.razorpay_order_id,
    providerPaymentId: input.razorpay_payment_id,
    method: payment.method,
    amountPaise: Number(payment.amount),
  });
  return ok({ status: "PAID", orderId: result.orderId });
});
