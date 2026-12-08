import "server-only";
import { db } from "@/lib/server/db";
import { errors } from "@/lib/server/http";
import { percentOf } from "@/lib/server/money";
import type { PricedLine } from "@/lib/server/pricing";

export type CouponContext = { userId?: string; email?: string };
export type CouponResult = { code: string; discountPaise: number; allocations: Map<string, number> };

/** Splits `total` across lines in proportion to `weights`, rounding down and giving the remainder to the first line. */
export function allocate(total: number, weights: { id: string; weight: number }[]): Map<string, number> {
  const out = new Map<string, number>();
  const sum = weights.reduce((s, w) => s + w.weight, 0);
  if (sum <= 0 || total <= 0) return out;
  let assigned = 0;
  weights.forEach((w, i) => {
    const share = i === weights.length - 1 ? total - assigned : Math.floor((total * w.weight) / sum);
    out.set(w.id, share);
    assigned += share;
  });
  return out;
}

/** Validates a coupon against the priced cart. Throws a user-facing error when it does not apply. */
export async function applyCoupon(rawCode: string, lines: PricedLine[], ctx: CouponContext): Promise<CouponResult> {
  const code = rawCode.trim().toUpperCase();
  const coupon = await db.coupon.findUnique({ where: { code } });
  if (!coupon || !coupon.isActive) throw errors.badRequest("This coupon code is not valid");

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) throw errors.badRequest("This offer has not started yet");
  if (coupon.endsAt && coupon.endsAt < now) throw errors.badRequest("This offer has expired");
  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) throw errors.badRequest("This offer is no longer available");

  if (coupon.perUserLimit !== null) {
    if (!ctx.userId) throw errors.badRequest("Sign in to use this coupon");
    const used = await db.couponUsage.count({ where: { couponId: coupon.id, userId: ctx.userId } });
    if (used >= coupon.perUserLimit) throw errors.badRequest("You have already used this coupon");
  }

  if (coupon.firstOrderOnly) {
    const prior = await db.order.count({
      where: {
        status: { not: "CANCELLED" },
        OR: [...(ctx.userId ? [{ userId: ctx.userId }] : []), ...(ctx.email ? [{ customerEmail: ctx.email }] : [])],
      },
    });
    if (prior > 0) throw errors.badRequest("This offer is for first orders only");
  }

  // Scope: a product or category restriction limits which lines can be discounted.
  const eligible = lines.filter(
    (l) => (!coupon.productId || l.productId === coupon.productId) && (!coupon.categoryId || l.categoryId === coupon.categoryId),
  );
  if (eligible.length === 0) throw errors.badRequest("This coupon does not apply to the items in your cart");

  const eligibleSubtotal = eligible.reduce((s, l) => s + l.grossPaise, 0);
  if (eligibleSubtotal < coupon.minOrderPaise) {
    throw errors.badRequest(`Add items worth ₹${Math.ceil(coupon.minOrderPaise / 100)} or more to use this coupon`);
  }

  let discount = 0;
  let allocations = new Map<string, number>();

  if (coupon.type === "PERCENT") {
    discount = percentOf(eligibleSubtotal, coupon.value);
    if (coupon.maxDiscountPaise !== null) discount = Math.min(discount, coupon.maxDiscountPaise);
    allocations = allocate(discount, eligible.map((l) => ({ id: l.variantId, weight: l.grossPaise })));
  } else if (coupon.type === "FIXED") {
    discount = Math.min(coupon.value, eligibleSubtotal);
    allocations = allocate(discount, eligible.map((l) => ({ id: l.variantId, weight: l.grossPaise })));
  } else {
    // BUY_X_GET_Y: every full set of (buy + get) units gives `get` units free at the line's price.
    const buy = coupon.buyQuantity ?? 0;
    const get = coupon.getQuantity ?? 0;
    if (buy < 1 || get < 1) throw errors.badRequest("This offer is not set up correctly");
    for (const l of eligible) {
      const sets = Math.floor(l.quantity / (buy + get));
      const freeUnits = sets * get;
      const d = freeUnits * l.unitPaise;
      allocations.set(l.variantId, d);
      discount += d;
    }
    if (discount === 0) throw errors.badRequest(`Add ${buy + get} of an eligible item to get ${get} free`);
  }

  discount = Math.min(discount, eligibleSubtotal);
  return { code: coupon.code, discountPaise: discount, allocations };
}

/** Picks the most valuable automatic offer (festival or BOGO) the cart qualifies for. */
export async function bestAutomaticCoupon(lines: PricedLine[], ctx: CouponContext): Promise<CouponResult | null> {
  const now = new Date();
  const candidates = await db.coupon.findMany({
    where: { isActive: true, isAutomatic: true, AND: [{ OR: [{ startsAt: null }, { startsAt: { lte: now } }] }, { OR: [{ endsAt: null }, { endsAt: { gte: now } }] }] },
  });
  let best: CouponResult | null = null;
  for (const c of candidates) {
    try {
      const r = await applyCoupon(c.code, lines, ctx);
      if (!best || r.discountPaise > best.discountPaise) best = r;
    } catch {
      // Not eligible: skip silently.
    }
  }
  return best;
}
