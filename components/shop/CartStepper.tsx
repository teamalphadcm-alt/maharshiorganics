"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api } from "@/lib/client/api";
import { CART_CHANGED_EVENT, notifyCartChanged, type CartData } from "@/lib/client/cart";

const MAX_LINE = 20;

const ADD_BUTTON =
  "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-accent bg-canvas px-6 text-sm font-bold text-accent transition-colors hover:bg-accent hover:text-white disabled:cursor-not-allowed disabled:opacity-50";

/**
 * Add-to-cart control for a product card. Shows "+ Cart" until the variant is in the cart, then a
 * remove / "N in cart" / add-one bar. The quantity always comes from the server's cart.
 */
export default function CartStepper({
  variantId,
  addQuantity = 1,
  available,
  label = "+ Cart",
}: {
  variantId: string;
  addQuantity?: number;
  available: number;
  label?: string;
}) {
  const [qty, setQty] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const cart = await api<CartData>("GET", "/api/cart");
      setQty(cart.lines.find((l) => l.variantId === variantId)?.quantity ?? 0);
    } catch {
      setQty(0);
    }
  }, [variantId]);

  useEffect(() => {
    void load();
    window.addEventListener(CART_CHANGED_EVENT, load);
    return () => window.removeEventListener(CART_CHANGED_EVENT, load);
  }, [load]);

  async function addFirst() {
    setBusy(true);
    setError(null);
    try {
      await api("POST", "/api/cart/items", { variantId, quantity: addQuantity });
      notifyCartChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add this to your cart.");
    } finally {
      setBusy(false);
      void load();
    }
  }

  async function setTo(next: number) {
    setBusy(true);
    setError(null);
    try {
      await api("PATCH", `/api/cart/items/${variantId}`, { quantity: next });
      notifyCartChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update your cart.");
    } finally {
      setBusy(false);
      void load();
    }
  }

  const outOfStock = available < addQuantity;
  const cap = Math.min(available, MAX_LINE);

  let control: React.ReactNode;
  if (qty === null) {
    control = <button type="button" disabled className={ADD_BUTTON}>{label}</button>;
  } else if (qty === 0) {
    control = (
      <button type="button" onClick={addFirst} disabled={busy || outOfStock} className={ADD_BUTTON}>
        {busy ? "Adding…" : outOfStock ? "Out of stock" : label}
      </button>
    );
  } else {
    control = (
      <div className="flex min-h-11 w-full items-center justify-between rounded-full border-2 border-accent bg-canvas px-2 text-accent">
        <button
          type="button"
          onClick={() => setTo(0)}
          disabled={busy}
          aria-label="Remove from cart"
          className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-chip disabled:opacity-50"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
        <span className="text-sm font-bold" aria-live="polite">
          {qty} in cart
        </span>
        <button
          type="button"
          onClick={() => setTo(qty + 1)}
          disabled={busy || qty >= cap}
          aria-label="Add one more"
          className="grid h-9 w-9 place-items-center rounded-full transition-colors hover:bg-chip disabled:opacity-40"
        >
          <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {control}
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
