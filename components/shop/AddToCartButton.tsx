"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { notifyCartChanged } from "@/lib/client/cart";

/** Adds one variant to the cart. The server re-checks stock and price; nothing is trusted from here. */
export default function AddToCartButton({
  variantId,
  quantity = 1,
  disabled = false,
  className = "btn-primary",
  label = "Add to cart",
}: {
  variantId: string;
  quantity?: number;
  disabled?: boolean;
  className?: string;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add() {
    setBusy(true);
    setError(null);
    try {
      await api("POST", "/api/cart/items", { variantId, quantity });
      notifyCartChanged();
      setAdded(true);
    } catch (err) {
      setAdded(false);
      setError(err instanceof Error ? err.message : "Could not add this to your cart.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <button type="button" onClick={add} disabled={busy || disabled} className={`${className} disabled:cursor-not-allowed disabled:opacity-50`}>
        {disabled ? "Out of stock" : busy ? "Adding…" : added ? "Added — add more" : label}
      </button>
      {added && (
        <p className="text-sm text-leaf-500">
          Added to your cart.{" "}
          <Link href="/cart" className="font-semibold underline-offset-4 hover:underline">View cart</Link>
        </p>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
