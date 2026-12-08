/** All money is integer paise. These helpers never create fractional paise. */

export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  return rupees.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
}

/** floor(amount * bps / 10000), e.g. 1000 bps = 10%. Rounds down, so the customer never over-pays a discount. */
export function percentOf(amountPaise: number, bps: number): number {
  return Math.floor((amountPaise * bps) / 10000);
}

/**
 * Prices are GST-inclusive (as shown on the product labels). This returns the tax
 * component contained in an inclusive amount: amount * rate / (100 + rate).
 */
export function taxIncluded(amountPaise: number, rateBps: number): number {
  return Math.round((amountPaise * rateBps) / (10000 + rateBps));
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/** Converts a rupee string or number such as "650" or "650.50" to paise. */
export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}
