import "server-only";
import { db } from "@/lib/server/db";
import { effectivePrice, availableQty } from "@/lib/server/products";
import { taxIncluded } from "@/lib/server/money";
import { applyCoupon, bestAutomaticCoupon, type CouponContext } from "@/lib/server/coupons";
import { shippingConfig, shippingFor } from "@/lib/server/settings";

export type LineInput = { variantId: string; quantity: number };

export type PricedLine = {
  variantId: string;
  productId: string;
  productName: string;
  sku: string;
  variantTitle: string;
  mrpPaise: number;
  unitPaise: number;
  taxRateBps: number;
  quantity: number;
  grossPaise: number;
  discountPaise: number;
  netPaise: number;
  taxPaise: number;
  availableQty: number;
  categoryId: string | null;
};

export type CartIssue = { variantId: string | null; message: string };

export type CartSummary = {
  lines: PricedLine[];
  issues: CartIssue[];
  couponCode: string | null;
  couponMessage: string | null;
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  totalPaise: number;
};

/** Loads current prices and stock for the lines. The client's view of price is never used. */
export async function priceLines(lines: LineInput[]): Promise<{ priced: PricedLine[]; issues: CartIssue[] }> {
  const issues: CartIssue[] = [];
  const priced: PricedLine[] = [];
  const variants = await db.productVariant.findMany({
    where: { id: { in: lines.map((l) => l.variantId) } },
    include: { product: true },
  });
  const byId = new Map(variants.map((v) => [v.id, v]));

  for (const line of lines) {
    const v = byId.get(line.variantId);
    if (!v || !v.isActive || v.product.status !== "ACTIVE" || v.product.deletedAt) {
      issues.push({ variantId: line.variantId, message: "An item in your cart is no longer available and has been removed" });
      continue;
    }
    const price = effectivePrice(v.product, v);
    const available = availableQty(v);
    if (available < line.quantity) {
      issues.push({
        variantId: line.variantId,
        message: available > 0 ? `Only ${available} left of ${v.product.name} (${v.title})` : `${v.product.name} (${v.title}) is out of stock`,
      });
    }
    const gross = price.unitPaise * line.quantity;
    priced.push({
      variantId: v.id,
      productId: v.product.id,
      productName: v.product.name,
      sku: v.sku,
      variantTitle: v.title,
      mrpPaise: price.basePaise,
      unitPaise: price.unitPaise,
      taxRateBps: v.product.taxRateBps,
      quantity: line.quantity,
      grossPaise: gross,
      discountPaise: 0,
      netPaise: gross,
      taxPaise: 0,
      availableQty: available,
      categoryId: v.product.categoryId,
    });
  }
  return { priced, issues };
}

/**
 * Full cart summary: prices, the coupon (requested or automatic), tax and shipping.
 * Prices include GST, so the tax figure is the portion of the total that is tax.
 */
export async function summarise(lines: LineInput[], couponCode: string | null, ctx: CouponContext): Promise<CartSummary> {
  const { priced, issues } = await priceLines(lines);
  let discountTotal = 0;
  let appliedCode: string | null = null;
  let couponMessage: string | null = null;
  let allocations = new Map<string, number>();

  if (priced.length > 0) {
    if (couponCode) {
      try {
        const r = await applyCoupon(couponCode, priced, ctx);
        discountTotal = r.discountPaise;
        allocations = r.allocations;
        appliedCode = r.code;
      } catch (err) {
        couponMessage = err instanceof Error ? err.message : "This coupon cannot be applied";
      }
    } else {
      const auto = await bestAutomaticCoupon(priced, ctx);
      if (auto) {
        discountTotal = auto.discountPaise;
        allocations = auto.allocations;
        appliedCode = auto.code;
      }
    }
  }

  let subtotal = 0;
  let net = 0;
  let tax = 0;
  for (const line of priced) {
    line.discountPaise = allocations.get(line.variantId) ?? 0;
    line.netPaise = line.grossPaise - line.discountPaise;
    line.taxPaise = taxIncluded(line.netPaise, line.taxRateBps);
    subtotal += line.grossPaise;
    net += line.netPaise;
    tax += line.taxPaise;
  }

  const shipping = priced.length ? shippingFor(net, await shippingConfig()) : 0;
  return {
    lines: priced,
    issues,
    couponCode: appliedCode,
    couponMessage,
    subtotalPaise: subtotal,
    discountPaise: discountTotal,
    taxPaise: tax,
    shippingPaise: shipping,
    totalPaise: net + shipping,
  };
}
