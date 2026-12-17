import { db } from "@/lib/server/db";
import { route, ok } from "@/lib/server/http";
import { availableQty } from "@/lib/server/products";

/**
 * Maps storefront SKUs to purchasable variants, so static product cards can add
 * the right item to the cart. Only active variants of ACTIVE products are returned.
 * GET /api/cart/variants?skus=URJA-500G,OTHER-SKU
 */
export const GET = route(async (req) => {
  const skus = (new URL(req.url).searchParams.get("skus") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 50);
  if (skus.length === 0) return ok({});

  const variants = await db.productVariant.findMany({
    where: { sku: { in: skus }, isActive: true, product: { status: "ACTIVE", deletedAt: null } },
    select: { id: true, sku: true, stock: true, reservedStock: true },
  });

  const map: Record<string, { variantId: string; available: number }> = {};
  for (const v of variants) map[v.sku] = { variantId: v.id, available: availableQty(v) };
  return ok(map);
});
