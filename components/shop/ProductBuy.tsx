"use client";

import { useState } from "react";
import type { StorefrontVariant } from "@/lib/server/storefront";
import AddToCartButton from "@/components/shop/AddToCartButton";

/** Variant and quantity picker for a product page. Stock is checked again when the item is added. */
export default function ProductBuy({ variants }: { variants: StorefrontVariant[] }) {
  const firstInStock = variants.find((v) => v.isDefault && v.inStock) ?? variants.find((v) => v.inStock) ?? variants[0];
  const [variantId, setVariantId] = useState(firstInStock.id);
  const [quantity, setQuantity] = useState(1);
  const selected = variants.find((v) => v.id === variantId) ?? firstInStock;
  const maxQty = Math.max(1, Math.min(10, selected.availableQty));

  return (
    <div className="space-y-5">
      {variants.length > 1 && (
        <fieldset>
          <legend className="text-sm font-semibold text-ink">Size</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {variants.map((v) => (
              <button
                key={v.id}
                type="button"
                disabled={!v.inStock}
                onClick={() => {
                  setVariantId(v.id);
                  setQuantity(1);
                }}
                aria-pressed={v.id === selected.id}
                className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-40 ${
                  v.id === selected.id ? "border-accent bg-accent text-white" : "border-line bg-white text-ink hover:border-accent"
                }`}
              >
                {v.title}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex items-center gap-4">
        <label htmlFor="qty" className="text-sm font-semibold text-ink">Quantity</label>
        <select
          id="qty"
          value={Math.min(quantity, maxQty)}
          onChange={(e) => setQuantity(Number(e.target.value))}
          disabled={!selected.inStock}
          className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-ink"
        >
          {Array.from({ length: maxQty }, (_, n) => n + 1).map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        {selected.inStock && selected.availableQty <= 5 && (
          <span className="text-xs font-semibold text-clay">Only {selected.availableQty} left</span>
        )}
      </div>

      <AddToCartButton key={`${selected.id}-${quantity}`} variantId={selected.id} quantity={Math.min(quantity, maxQty)} disabled={!selected.inStock} className="btn-primary w-full sm:w-auto" />
    </div>
  );
}
