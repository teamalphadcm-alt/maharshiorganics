"use client";

import { useEffect, useState } from "react";
import AddToCartButton from "@/components/shop/AddToCartButton";

type VariantInfo = { variantId: string; available: number };

/**
 * "Add to cart" for static product sections that only know a SKU.
 * Renders nothing until the SKU matches an active product variant in the shop,
 * so the section's WhatsApp ordering keeps working before the product is listed.
 */
export default function SkuAddToCart({ sku, quantity = 1, className = "btn-primary" }: { sku: string; quantity?: number; className?: string }) {
  const [variant, setVariant] = useState<VariantInfo | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/cart/variants?skus=${encodeURIComponent(sku)}`, { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { data?: Record<string, VariantInfo> } | null) => {
        if (!cancelled) setVariant(body?.data?.[sku] ?? null);
      })
      .catch(() => {
        if (!cancelled) setVariant(null);
      });
    return () => {
      cancelled = true;
    };
  }, [sku]);

  if (!variant) return null;
  return <AddToCartButton variantId={variant.variantId} quantity={quantity} disabled={variant.available < quantity} className={className} />;
}
