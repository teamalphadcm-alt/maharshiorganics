import "server-only";
import { db } from "@/lib/server/db";
import { optimizedUrl, thumbnailUrl } from "@/lib/server/cloudinary";

/**
 * Effective selling price. A variant's own price overrides the product price. A sale price
 * applies only when it is lower than the base price, so a stale sale can never raise a price.
 */
export function effectivePrice(
  product: { pricePaise: number; salePricePaise: number | null },
  variant?: { pricePaise: number | null; salePricePaise: number | null } | null,
) {
  const basePaise = variant?.pricePaise ?? product.pricePaise;
  const sale = variant?.salePricePaise ?? product.salePricePaise ?? null;
  const unitPaise = sale !== null && sale < basePaise ? sale : basePaise;
  return { basePaise, unitPaise, onSale: unitPaise < basePaise };
}

export const availableQty = (v: { stock: number; reservedStock: number }) => Math.max(0, v.stock - v.reservedStock);

/** Public product shape: no internal stock numbers beyond availability, and optimised image URLs. */
export function toPublicImage(img: { publicId: string; alt: string | null; isPrimary: boolean; sortOrder: number }) {
  return {
    url: optimizedUrl(img.publicId, 1200),
    thumbnailUrl: thumbnailUrl(img.publicId, 400),
    alt: img.alt,
    isPrimary: img.isPrimary,
    sortOrder: img.sortOrder,
  };
}

/** Loads approved-review rating summaries for a set of product ids in one query. */
export async function ratingSummaries(productIds: string[]): Promise<Map<string, { average: number; count: number }>> {
  const map = new Map<string, { average: number; count: number }>();
  if (productIds.length === 0) return map;
  const rows = await db.review.groupBy({
    by: ["productId"],
    where: { productId: { in: productIds }, status: "APPROVED" },
    _avg: { rating: true },
    _count: { _all: true },
  });
  for (const r of rows) {
    map.set(r.productId, { average: Math.round((r._avg.rating ?? 0) * 10) / 10, count: r._count._all });
  }
  return map;
}
