import "server-only";
import { env } from "@/lib/server/env";
import { errors } from "@/lib/server/http";
import { shippingConfig, shippingFor } from "@/lib/server/settings";
import { serviceability } from "@/lib/server/shiprocket";
import { deliveryChargePaise } from "@/lib/shipping";

export type DeliveryQuote = {
  /** Charge to the customer, in paise. */
  paise: number;
  serviceable: boolean;
  etaDays: number | null;
  /** True when the charge came from Shiprocket; false when the flat rate applies. */
  live: boolean;
};

/** Live quotes need either a static token or the account login. */
export function shiprocketConfigured(): boolean {
  const e = env();
  return Boolean(e.SHIPROCKET_TOKEN || (e.SHIPROCKET_EMAIL && e.SHIPROCKET_PASSWORD));
}

/**
 * Delivery charge and serviceability for one delivery. Uses Shiprocket's cheapest available courier
 * when credentials are set. Without credentials it falls back to the flat rule in Settings, and says so.
 */
export async function quoteDelivery(params: { netPaise: number; pincode: string; weightKg: number; cod: boolean }): Promise<DeliveryQuote> {
  const cfg = await shippingConfig();
  if (!shiprocketConfigured()) {
    return { paise: shippingFor(params.netPaise, cfg), serviceable: true, etaDays: null, live: false };
  }
  if (!cfg.pickupPincode) throw errors.unprocessable("Delivery charges are not set up yet. Please contact us on WhatsApp.");

  const quote = await serviceability(params.pincode, cfg.pickupPincode, params.weightKg, params.cod);
  if (!quote) return { paise: 0, serviceable: false, etaDays: null, live: true };
  return {
    paise: deliveryChargePaise({ netPaise: params.netPaise, freeAbovePaise: cfg.freeAbovePaise, liveRateRupees: quote.rateRupees, flatPaise: cfg.flatPaise }),
    serviceable: true,
    etaDays: quote.etdDays,
    live: true,
  };
}
