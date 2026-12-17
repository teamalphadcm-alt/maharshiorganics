/** Browser-side cart types and the event that tells the header to refresh after a change. Never import server modules here. */

export type CartLineData = {
  variantId: string;
  productId: string;
  productName: string;
  variantTitle: string;
  sku: string;
  unitPaise: number;
  mrpPaise: number;
  quantity: number;
  netPaise: number;
  discountPaise: number;
  availableQty: number;
};

/** The cart as returned by GET /api/cart (same shape as the server's CartView). */
export type CartData = {
  itemCount: number;
  couponCode: string | null;
  couponMessage: string | null;
  issues: { variantId: string | null; message: string }[];
  lines: CartLineData[];
  subtotalPaise: number;
  discountPaise: number;
  taxPaise: number;
  shippingPaise: number;
  shippingQuoted: boolean;
  etaDays: number | null;
  totalPaise: number;
};

export const CART_CHANGED_EVENT = "mo:cart-changed";

/** Call after anything changes the cart so the header count updates. */
export function notifyCartChanged(): void {
  window.dispatchEvent(new Event(CART_CHANGED_EVENT));
}
