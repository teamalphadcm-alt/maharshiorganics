"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { api } from "@/lib/client/api";
import { payWithRazorpay, type RazorpayPaymentDetails } from "@/lib/client/razorpay";
import { type CartData } from "@/lib/client/cart";
import { formatPaise } from "@/lib/server/money";
import { fieldCls, labelCls, primaryBtnCls } from "@/components/account/ui";

type CheckoutResponse = {
  order: { id: string; orderNumber: string; paymentMethod: "RAZORPAY" | "COD" };
  payment: RazorpayPaymentDetails | null;
};

type Props = {
  defaults: { name: string; email: string; phone: string };
  codEnabled: boolean;
  initialPincode: string;
  cart: CartData;
};

const PINCODE = /^[1-9][0-9]{5}$/;

/** A key per checkout attempt. Retrying the same attempt returns the same order instead of creating a second one. */
function newIdempotencyKey(): string {
  const c = globalThis.crypto as Crypto | undefined;
  return c?.randomUUID ? c.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

export default function CheckoutForm({ defaults, codEnabled, initialPincode, cart: initialCart }: Props) {
  const router = useRouter();
  const idempotencyKey = useRef(newIdempotencyKey());
  const [cart, setCart] = useState<CartData>(initialCart);
  const [pincode, setPincode] = useState(initialPincode);
  const [method, setMethod] = useState<"RAZORPAY" | "COD">("RAZORPAY");
  const [busy, setBusy] = useState(false);
  const [quoting, setQuoting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const quoted = cart.shippingQuoted;
  const blocked = cart.issues.length > 0 || !quoted;

  /** Asks the server for the delivery charge to this pincode. The browser never supplies the charge itself. */
  async function requote(nextPincode: string, nextMethod: "RAZORPAY" | "COD") {
    if (!PINCODE.test(nextPincode)) return;
    setQuoting(true);
    setError(null);
    try {
      const next = await api<CartData>("GET", `/api/cart?pincode=${nextPincode}&cod=${nextMethod === "COD" ? 1 : 0}`);
      setCart(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check delivery. Please try again.");
    } finally {
      setQuoting(false);
    }
  }

  function changeMethod(next: "RAZORPAY" | "COD") {
    setMethod(next);
    void requote(pincode, next);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || blocked) return;
    setBusy(true);
    setError(null);
    setNotice(null);

    const f = new FormData(e.currentTarget);
    const text = (k: string) => String(f.get(k) ?? "").trim();
    const address = {
      fullName: text("fullName"),
      phone: text("phone"),
      line1: text("line1"),
      line2: text("line2") || undefined,
      city: text("city"),
      state: text("state"),
      pincode: text("pincode"),
      country: "IN",
    };

    try {
      const res = await api<CheckoutResponse>("POST", "/api/checkout", {
        customer: { name: address.fullName, email: defaults.email, phone: address.phone },
        shippingAddress: address,
        paymentMethod: method,
        deliveryInstructions: text("instructions") || undefined,
        idempotencyKey: idempotencyKey.current,
      });

      if (!res.payment) {
        router.push(`/checkout/thank-you/${res.order.id}`);
        return;
      }

      const outcome = await payWithRazorpay(res.payment, (msg) => setNotice(msg));
      if (outcome.kind === "failed") {
        setError(outcome.message);
        return;
      }
      // Verified, or closed without paying. The thank-you page shows which one it is and lets them pay.
      router.push(`/checkout/thank-you/${res.order.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place your order. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const payLabel = method === "RAZORPAY" ? `Pay ${formatPaise(cart.totalPaise)}` : `Place order · ${formatPaise(cart.totalPaise)}`;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <form onSubmit={onSubmit} noValidate className="space-y-8 rounded-3xl border border-line bg-canvas p-6 sm:p-8">
        <fieldset className="space-y-5">
          <legend className="font-display text-2xl text-accent">Delivery address</legend>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="fullName" label="Full name" defaultValue={defaults.name} autoComplete="name" required />
            <Field id="phone" label="Mobile" defaultValue={defaults.phone} autoComplete="tel" inputMode="tel" type="tel" required />
          </div>
          <Field id="line1" label="Address line 1" autoComplete="address-line1" required />
          <Field id="line2" label="Address line 2 (optional)" autoComplete="address-line2" />
          <div className="grid gap-5 sm:grid-cols-3">
            <Field id="city" label="City" autoComplete="address-level2" required />
            <Field id="state" label="State" autoComplete="address-level1" required />
            <div>
              <label htmlFor="pincode" className={labelCls}>Pincode</label>
              <input
                id="pincode"
                name="pincode"
                inputMode="numeric"
                autoComplete="postal-code"
                maxLength={6}
                required
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                onBlur={() => requote(pincode, method)}
                className={`${fieldCls} mt-2`}
              />
            </div>
          </div>
          <div>
            <label htmlFor="instructions" className={labelCls}>Delivery instructions <span className="font-normal text-ink/50">(optional)</span></label>
            <textarea id="instructions" name="instructions" rows={2} maxLength={500} className={`${fieldCls} mt-2`} />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-display text-2xl text-accent">Payment</legend>
          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-white p-4">
            <input type="radio" name="method" checked={method === "RAZORPAY"} onChange={() => changeMethod("RAZORPAY")} className="mt-1 accent-accent" />
            <span>
              <span className="block font-semibold text-ink">Pay online</span>
              <span className="block text-sm text-ink/60">UPI, cards, net banking and wallets through Razorpay.</span>
            </span>
          </label>
          {codEnabled && (
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line bg-white p-4">
              <input type="radio" name="method" checked={method === "COD"} onChange={() => changeMethod("COD")} className="mt-1 accent-accent" />
              <span>
                <span className="block font-semibold text-ink">Cash on delivery</span>
                <span className="block text-sm text-ink/60">Pay in cash when your order arrives.</span>
              </span>
            </label>
          )}
        </fieldset>

        {cart.issues.length > 0 && (
          <ul role="alert" className="space-y-2 rounded-2xl border border-clay/40 bg-white px-4 py-3 text-sm text-ink">
            {cart.issues.map((i, n) => <li key={n}>{i.message}</li>)}
            <li>
              <a href="/cart" className="font-semibold text-accent underline-offset-4 hover:underline">Update your cart</a>
            </li>
          </ul>
        )}
        {!quoted && cart.issues.length === 0 && (
          <p className="text-sm text-ink/70">{quoting ? "Checking delivery…" : "Enter your pincode to see the delivery charge."}</p>
        )}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="text-sm text-ink/70">{notice}</p>}

        <button type="submit" disabled={busy || blocked || quoting} className={primaryBtnCls}>
          {busy ? "Please wait…" : payLabel}
        </button>
      </form>

      <aside className="h-fit rounded-3xl border border-line bg-canvas p-6 sm:p-8">
        <h2 className="font-display text-2xl text-accent">Order summary</h2>
        <ul className="mt-5 divide-y divide-line text-sm">
          {cart.lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-4 py-3">
              <span className="text-ink">
                {l.productName} <span className="text-ink/60">({l.variantTitle}) × {l.quantity}</span>
              </span>
              <span className="whitespace-nowrap font-semibold text-ink">{formatPaise(l.netPaise)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <Row label="Subtotal" value={formatPaise(cart.subtotalPaise)} />
          {cart.discountPaise > 0 && <Row label="Discount" value={`−${formatPaise(cart.discountPaise)}`} />}
          <Row label="Delivery" value={!quoted ? "Enter pincode" : cart.shippingPaise === 0 ? "Free" : formatPaise(cart.shippingPaise)} />
          <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
            <dt>Total</dt>
            <dd>{formatPaise(cart.totalPaise)}</dd>
          </div>
          <p className="text-xs text-ink/50">Prices include GST.</p>
        </dl>
      </aside>
    </div>
  );
}

function Field(props: { id: string; label: string; defaultValue?: string; autoComplete?: string; inputMode?: "numeric" | "tel"; type?: string; required?: boolean }) {
  const { id, label, ...rest } = props;
  return (
    <div>
      <label htmlFor={id} className={labelCls}>{label}</label>
      <input id={id} name={id} className={`${fieldCls} mt-2`} {...rest} />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-ink/80">
      <dt>{label}</dt>
      <dd className="font-semibold text-ink">{value}</dd>
    </div>
  );
}
