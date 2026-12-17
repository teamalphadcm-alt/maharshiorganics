import "server-only";
import { findCart, type CartCtx } from "@/lib/server/cart";
import { summarise, type CartSummary, type DeliveryRequest } from "@/lib/server/pricing";

export type CartView = {
  itemCount: number;
  couponCode: string | null;
  couponMessage: string | null;
  issues: CartSummary["issues"];
  lines: CartSummary["lines"];
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  shippingQuoted: boolean;
  etaDays: number | null;
  totalPaise: number;
};

/** The cart as the browser should display it. Prices and stock are always read from the database. */
export async function cartView(ctx: CartCtx, email?: string, delivery?: DeliveryRequest): Promise<CartView> {
  const cart = await findCart(ctx);
  const lines = (cart?.items ?? []).map((i) => ({ variantId: i.variantId, quantity: i.quantity }));
  const s = await summarise(lines, cart?.couponCode ?? null, { userId: ctx.userId, email, delivery });
  return {
    itemCount: lines.reduce((n, l) => n + l.quantity, 0),
    couponCode: s.couponCode,
    couponMessage: s.couponMessage,
    issues: s.issues,
    lines: s.lines,
    subtotalPaise: s.subtotalPaise,
    discountPaise: s.discountPaise,
    taxPaise: s.taxPaise,
    shippingPaise: s.shippingPaise,
    shippingQuoted: s.shippingQuoted,
    etaDays: s.etaDays,
    totalPaise: s.totalPaise,
  };
}
