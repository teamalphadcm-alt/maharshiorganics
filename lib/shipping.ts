/** Shipping rules that do not touch the network. Shared by the server pricing code and its tests. */

/** Used for variants without a weight, so a missing value never makes a parcel weightless. */
export const DEFAULT_VARIANT_WEIGHT_GRAMS = 500;
/** Couriers never quote below this chargeable weight. */
export const MIN_CHARGE_WEIGHT_KG = 0.5;

/** Chargeable weight of a cart in kg, rounded up to 0.1 kg. */
export function cartWeightKg(lines: { weightGrams: number | null; quantity: number }[]): number {
  const grams = lines.reduce((sum, l) => sum + (l.weightGrams ?? DEFAULT_VARIANT_WEIGHT_GRAMS) * l.quantity, 0);
  const kg = Math.ceil(grams / 100) / 10;
  return Math.max(MIN_CHARGE_WEIGHT_KG, kg);
}

/**
 * Customer-facing delivery charge in paise. Orders at or above the free-shipping threshold pay nothing.
 * Otherwise the courier's live rate is used, or the flat rate when no live rate is available.
 */
export function deliveryChargePaise(params: { netPaise: number; freeAbovePaise: number | null; liveRateRupees?: number; flatPaise: number }): number {
  const { netPaise, freeAbovePaise, liveRateRupees, flatPaise } = params;
  if (freeAbovePaise !== null && netPaise >= freeAbovePaise) return 0;
  if (liveRateRupees !== undefined) return Math.round(liveRateRupees * 100);
  return flatPaise;
}
