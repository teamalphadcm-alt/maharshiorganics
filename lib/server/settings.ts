import "server-only";
import { db } from "@/lib/server/db";

/** Reads a site setting, or the fallback when it has not been saved yet. */
export async function getSetting<T>(key: string, fallback: T): Promise<T> {
  const row = await db.websiteSetting.findUnique({ where: { key } });
  return row ? (row.value as T) : fallback;
}

export type ShippingConfig = { flatPaise: number; freeAbovePaise: number | null; pickupPincode: string | null };
export const shippingConfig = () => getSetting<ShippingConfig>("shipping", { flatPaise: 0, freeAbovePaise: null, pickupPincode: null });

export type PaymentConfig = { codEnabled: boolean; codMaxPaise: number };
export const paymentConfig = () => getSetting<PaymentConfig>("payments", { codEnabled: false, codMaxPaise: 0 });

/** Flat shipping rule until Shiprocket quotes are wired in. Free above the threshold when set. */
export function shippingFor(netPaise: number, cfg: ShippingConfig): number {
  if (cfg.freeAbovePaise !== null && netPaise >= cfg.freeAbovePaise) return 0;
  return cfg.flatPaise;
}
