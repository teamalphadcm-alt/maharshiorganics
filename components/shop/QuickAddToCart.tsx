"use client";

import { useState } from "react";
import type { StorefrontVariant } from "@/lib/server/storefront";
import AddToCartButton from "@/components/shop/AddToCartButton";

/** Size picker and add-to-cart for a product card. Only in-stock sizes can be chosen. */
export default function QuickAddToCart({ variants }: { variants: StorefrontVariant[] }) {
  const inStock = variants.filter((v) => v.inStock);
  const [variantId, setVariantId] = useState(inStock[0]?.id ?? "");
  const selected = inStock.find((v) => v.id === variantId) ?? inStock[0];

  if (!selected) return <p className="text-sm font-semibold text-clay">Out of stock</p>;

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold uppercase tracking-[0.12em] text-ink/55" htmlFor={`size-${selected.id}`}>
        Size
      </label>
      <select
        id={`size-${selected.id}`}
        value={selected.id}
        onChange={(e) => setVariantId(e.target.value)}
        className="w-full rounded-xl border border-line bg-white px-4 py-2.5 text-sm font-semibold text-ink"
      >
        {inStock.map((v) => (
          <option key={v.id} value={v.id}>
            {v.title} — {(v.pricePaise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" })}
          </option>
        ))}
      </select>
      <AddToCartButton key={selected.id} variantId={selected.id} className="btn-primary w-full" />
    </div>
  );
}
