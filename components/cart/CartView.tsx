"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { notifyCartChanged, type CartData } from "@/lib/client/cart";
import { formatPaise } from "@/lib/server/money";
import { fieldCls, labelCls, primaryBtnCls, secondaryBtnCls } from "@/components/account/ui";

const PINCODE = /^[1-9][0-9]{5}$/;

export default function CartView({ initial }: { initial: CartData }) {
  const [cart, setCart] = useState<CartData>(initial);
  const [pincode, setPincode] = useState("");
  const [checkedPincode, setCheckedPincode] = useState<string | null>(null);
  const [coupon, setCoupon] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<CartData | undefined>) {
    setBusy(true);
    setError(null);
    try {
      const next = await fn();
      if (next) setCart(next);
      notifyCartChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const setQty = (variantId: string, quantity: number) =>
    run(() => api<CartData>("PATCH", `/api/cart/items/${variantId}`, { quantity }));

  const remove = (variantId: string) =>
    run(async () => {
      await api("DELETE", `/api/cart/items/${variantId}`);
      return api<CartData>("GET", "/api/cart");
    });

  const applyCoupon = () =>
    run(() => api<CartData>("POST", "/api/cart/coupon", { code: coupon.trim() })).then(() => setCoupon(""));

  const removeCoupon = () => run(() => api<CartData>("DELETE", "/api/cart/coupon"));

  const checkPincode = () => {
    if (!PINCODE.test(pincode)) {
      setError("Enter a valid 6-digit pincode");
      return;
    }
    setCheckedPincode(pincode);
    return run(() => api<CartData>("GET", `/api/cart?pincode=${pincode}&cod=0`));
  };

  const empty = cart.lines.length === 0;
  const blocked = cart.issues.length > 0;
  const checkoutHref = checkedPincode && cart.shippingQuoted ? `/checkout?pincode=${checkedPincode}` : "/checkout";

  if (empty) {
    return (
      <div className="rounded-3xl border border-line bg-canvas p-8 text-center">
        <h2 className="font-display text-2xl text-accent">Your cart is empty</h2>
        <p className="mt-2 text-sm text-ink/70">Browse our organic range and add what you need.</p>
        <Link href="/products" className="btn-primary mt-6 inline-flex">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        {cart.issues.length > 0 && (
          <ul role="alert" className="space-y-2 rounded-2xl border border-clay/40 bg-white px-4 py-3 text-sm text-ink">
            {cart.issues.map((i, n) => <li key={n}>{i.message}</li>)}
          </ul>
        )}

        <ul className="divide-y divide-line rounded-3xl border border-line bg-canvas">
          {cart.lines.map((l) => (
            <li key={l.variantId} className="flex flex-wrap items-center gap-4 p-5 sm:flex-nowrap">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">{l.productName}</p>
                <p className="text-sm text-ink/60">{l.variantTitle} · {formatPaise(l.unitPaise)} each</p>
                {l.discountPaise > 0 && <p className="text-xs text-leaf-500">You save {formatPaise(l.discountPaise)}</p>}
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor={`qty-${l.variantId}`} className="sr-only">Quantity for {l.productName}</label>
                <select
                  id={`qty-${l.variantId}`}
                  value={l.quantity}
                  disabled={busy}
                  onChange={(e) => setQty(l.variantId, Number(e.target.value))}
                  className="rounded-full border border-line bg-white px-3 py-2 text-sm font-semibold text-ink"
                >
                  {Array.from({ length: Math.max(l.quantity, Math.min(20, l.availableQty)) }, (_, n) => n + 1).map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                  <option value={0}>Remove</option>
                </select>
              </div>
              <p className="w-28 text-right font-semibold text-ink">{formatPaise(l.netPaise)}</p>
              <button type="button" onClick={() => remove(l.variantId)} disabled={busy} className="text-sm font-semibold text-clay hover:underline disabled:opacity-50">
                Remove
              </button>
            </li>
          ))}
        </ul>

        <div className="rounded-3xl border border-line bg-canvas p-6">
          <h2 className="font-display text-xl text-accent">Coupon</h2>
          {cart.couponCode ? (
            <div className="mt-3 flex items-center justify-between gap-4 text-sm">
              <p className="text-ink">Applied: <span className="font-bold">{cart.couponCode}</span></p>
              <button type="button" onClick={removeCoupon} disabled={busy} className="font-semibold text-clay hover:underline disabled:opacity-50">Remove</button>
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); if (coupon.trim()) applyCoupon(); }} className="mt-3 flex gap-3">
              <label htmlFor="coupon" className="sr-only">Coupon code</label>
              <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className={fieldCls} />
              <button type="submit" disabled={busy || !coupon.trim()} className={secondaryBtnCls}>Apply</button>
            </form>
          )}
          {cart.couponMessage && <p className="mt-3 text-sm text-clay">{cart.couponMessage}</p>}
        </div>
      </div>

      <aside className="h-fit space-y-6 rounded-3xl border border-line bg-canvas p-6 sm:p-8">
        <div>
          <h2 className="font-display text-2xl text-accent">Order summary</h2>
          <dl className="mt-5 space-y-2 text-sm">
            <Row label={`Items (${cart.itemCount})`} value={formatPaise(cart.subtotalPaise)} />
            {cart.discountPaise > 0 && <Row label="Discount" value={`−${formatPaise(cart.discountPaise)}`} />}
            <Row
              label="Delivery"
              value={!cart.shippingQuoted ? "Enter pincode" : cart.shippingPaise === 0 ? "Free" : formatPaise(cart.shippingPaise)}
            />
            <div className="flex justify-between border-t border-line pt-3 text-base font-bold text-ink">
              <dt>Total</dt>
              <dd>{formatPaise(cart.totalPaise)}</dd>
            </div>
            <p className="text-xs text-ink/50">Prices include GST.</p>
          </dl>
        </div>

        <div className="space-y-3 border-t border-line pt-6">
          <label htmlFor="pincode" className={labelCls}>Delivery pincode</label>
          <div className="flex gap-3">
            <input
              id="pincode"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
              className={fieldCls}
            />
            <button type="button" onClick={checkPincode} disabled={busy || pincode.length !== 6} className={secondaryBtnCls}>Check</button>
          </div>
          {cart.shippingQuoted && cart.etaDays !== null && (
            <p className="text-xs text-ink/60">Usually delivered in about {cart.etaDays} day{cart.etaDays === 1 ? "" : "s"}.</p>
          )}
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        </div>

        {blocked ? (
          <button type="button" disabled className={primaryBtnCls}>Fix the items above to continue</button>
        ) : (
          <Link href={checkoutHref} className={primaryBtnCls}>Checkout</Link>
        )}
      </aside>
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
