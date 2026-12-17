import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getAuthUser } from "@/lib/server/auth";
import { loadOrderFor } from "@/lib/server/order-access";
import { formatPaise } from "@/lib/server/money";
import CompletePaymentButton from "@/components/checkout/CompletePaymentButton";

export const metadata: Metadata = { title: "Order status", robots: { index: false, follow: false } };

export default async function ThankYouPage({ params }: { params: Promise<{ id: string }> }) {
  const auth = await getAuthUser();
  if (!auth) redirect("/account/sign-in");
  const { id } = await params;

  let order;
  try {
    order = await loadOrderFor(id, auth);
  } catch {
    notFound();
  }

  const isPaidOnline = order.paymentMethod === "RAZORPAY";
  const needsPayment = isPaidOnline && order.paymentStatus !== "PAID" && order.status !== "CANCELLED";
  const cancelled = order.status === "CANCELLED";

  let heading: string;
  let body: string;
  if (cancelled) {
    heading = "This order was cancelled";
    body = "It was not paid for or it was cancelled. If money was taken, it will be refunded to the original payment method.";
  } else if (needsPayment) {
    heading = "Your order is saved, payment is pending";
    body = "Stock is held for a short time. Complete the payment to confirm your order.";
  } else if (isPaidOnline) {
    heading = "Thank you, your order is confirmed";
    body = "We have received your payment. You will get an email with your order details.";
  } else {
    heading = "Thank you, your order is placed";
    body = "You will pay in cash when it arrives. You will get an email with your order details.";
  }

  return (
    <section className="bg-mint py-12 sm:py-16">
      <div className="container-x mx-auto max-w-2xl">
        <div className="rounded-3xl border border-line bg-canvas p-6 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">Order {order.orderNumber}</p>
          <h1 className="font-display mt-2 text-3xl text-accent sm:text-4xl">{heading}</h1>
          <p className="mt-3 text-sm text-ink/70">{body}</p>

          {needsPayment && (
            <div className="mt-6">
              <CompletePaymentButton orderId={order.id} />
            </div>
          )}

          <ul className="mt-8 divide-y divide-line text-sm">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 py-3">
                <span className="text-ink">
                  {i.productName} <span className="text-ink/60">({i.variantTitle}) × {i.quantity}</span>
                </span>
                <span className="whitespace-nowrap font-semibold text-ink">{formatPaise(i.lineTotalPaise)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t border-line pt-4 text-base font-bold text-ink">
            <span>Total</span>
            <span>{formatPaise(order.totalPaise)}</span>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/account" className="inline-flex rounded-full border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-chip">
              My account
            </Link>
            <Link href="/products" className="inline-flex rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
