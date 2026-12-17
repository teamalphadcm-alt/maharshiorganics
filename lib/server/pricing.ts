import "server-only";
import { db } from "@/lib/server/db";
import { effectivePrice, availableQty } from "@/lib/server/products";
import { taxIncluded } from "@/lib/server/money";
import { applyCoupon, bestAutomaticCoupon, type CouponContext } from "@/lib/server/coupons";
import { cartWeightKg } from "@/lib/shipping";
import { quoteDelivery } from "@/lib/server/shipping-quote";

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
  /** Packed weight of one unit, or null when not captured yet. */
  weightGrams: number | null;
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
  /** False until a delivery pincode has been checked; the shipping figure is then not yet known. */
  shippingQuoted: boolean;
  /** Courier's estimated delivery time, when Shiprocket provided one. */
  etaDays: number | null;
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
      weightGrams: v.weightGrams,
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
export type DeliveryRequest = { pincode: string; cod: boolean };
export type SummaryContext = CouponContext & { delivery?: DeliveryRequest };

export async function summarise(lines: LineInput[], couponCode: string | null, ctx: SummaryContext): Promise<CartSummary> {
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

  // Delivery is only priced once a pincode is known. Without one the cart shows the charge as pending.
  let shipping = 0;
  let shippingQuoted = false;
  let etaDays: number | null = null;
  if (priced.length && ctx.delivery) {
    try {
      const quote = await quoteDelivery({
        netPaise: net,
        pincode: ctx.delivery.pincode,
        weightKg: cartWeightKg(priced.map((l) => ({ weightGrams: l.weightGrams, quantity: l.quantity }))),
        cod: ctx.delivery.cod,
      });
      if (!quote.serviceable) {
        issues.push({ variantId: null, message: `We do not deliver to pincode ${ctx.delivery.pincode} yet` });
      } else {
        shipping = quote.paise;
        shippingQuoted = true;
        etaDays = quote.etaDays;
      }
    } catch {
      // Reported as an issue, so checkout cannot continue with a missing delivery charge.
      issues.push({ variantId: null, message: "We could not check delivery to this pincode right now. Please try again in a moment." });
    }
  }

  return {
    lines: priced,
    issues,
    couponCode: appliedCode,
    couponMessage,
    subtotalPaise: subtotal,
    discountPaise: discountTotal,
    taxPaise: tax,
    shippingPaise: shipping,
    shippingQuoted,
    etaDays,
    totalPaise: net + shipping,
  };
}
