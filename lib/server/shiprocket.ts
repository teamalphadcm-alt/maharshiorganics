import "server-only";
import { env, requireEnv } from "@/lib/server/env";
import { ApiError } from "@/lib/server/http";

/**
 * Shiprocket REST client. Endpoints follow Shiprocket's public API v1 (external).
 * Not verified against live credentials yet; see the integration report.
 */
const BASE = "https://apiv2.shiprocket.in/v1/external";

let cachedToken: { value: string; expiresAt: number } | undefined;

async function token(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  const staticToken = env().SHIPROCKET_TOKEN;
  if (staticToken) return staticToken;

  const res = await fetch(`${BASE}/auth/login`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email: requireEnv("SHIPROCKET_EMAIL"), password: requireEnv("SHIPROCKET_PASSWORD") }),
  });
  if (!res.ok) throw new ApiError(502, "SHIPPING_AUTH", "Shipping provider login failed");
  const body = (await res.json()) as { token?: string };
  if (!body.token) throw new ApiError(502, "SHIPPING_AUTH", "Shipping provider login failed");
  // Shiprocket tokens last about 10 days; refresh after 9.
  cachedToken = { value: body.token, expiresAt: Date.now() + 9 * 86400_000 };
  return body.token;
}

async function call<T>(method: "GET" | "POST", path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "content-type": "application/json", authorization: `Bearer ${await token()}` },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new ApiError(502, "SHIPPING_ERROR", "The shipping provider could not complete this request");
  return (await res.json()) as T;
}

export type Quote = { courier: string; rateRupees: number; etdDays: number | null };

/** Cheapest available courier for a delivery pincode. Null when the pincode is not serviceable. */
export async function serviceability(deliveryPincode: string, pickupPincode: string, weightKg: number, cod: boolean): Promise<Quote | null> {
  const qs = new URLSearchParams({ pickup_postcode: pickupPincode, delivery_postcode: deliveryPincode, weight: String(weightKg), cod: cod ? "1" : "0" });
  const data = await call<{ data?: { available_courier_companies?: { courier_name: string; rate: number; etd?: string; estimated_delivery_days?: string | number }[] } }>("GET", `/courier/serviceability/?${qs}`);
  const list = data.data?.available_courier_companies ?? [];
  if (list.length === 0) return null;
  const best = [...list].sort((a, b) => a.rate - b.rate)[0];
  const etd = best.estimated_delivery_days !== undefined ? Number(best.estimated_delivery_days) : null;
  return { courier: best.courier_name, rateRupees: best.rate, etdDays: Number.isFinite(etd) ? etd : null };
}

export type ShipOrderInput = {
  orderNumber: string;
  orderDate: string;
  pickupLocation: string;
  customer: { name: string; email: string; phone: string; address: string; address2?: string; city: string; state: string; pincode: string };
  items: { name: string; sku: string; units: number; sellingPriceRupees: number }[];
  paymentMethod: "Prepaid" | "COD";
  subTotalRupees: number;
  dimensions: { lengthCm: number; breadthCm: number; heightCm: number; weightKg: number };
};

/** Creates a Shiprocket order (adhoc). Returns Shiprocket's order and shipment ids. */
export async function createShipOrder(input: ShipOrderInput) {
  return call<{ order_id: number; shipment_id: number; status?: string }>("POST", "/orders/create/adhoc", {
    order_id: input.orderNumber,
    order_date: input.orderDate,
    pickup_location: input.pickupLocation,
    billing_customer_name: input.customer.name,
    billing_last_name: "",
    billing_address: input.customer.address,
    billing_address_2: input.customer.address2 ?? "",
    billing_city: input.customer.city,
    billing_pincode: Number(input.customer.pincode),
    billing_state: input.customer.state,
    billing_country: "India",
    billing_email: input.customer.email,
    billing_phone: Number(input.customer.phone),
    shipping_is_billing: true,
    order_items: input.items.map((i) => ({ name: i.name, sku: i.sku, units: i.units, selling_price: i.sellingPriceRupees, discount: 0, tax: 0, hsn: "" })),
    payment_method: input.paymentMethod,
    sub_total: input.subTotalRupees,
    length: input.dimensions.lengthCm,
    breadth: input.dimensions.breadthCm,
    height: input.dimensions.heightCm,
    weight: input.dimensions.weightKg,
  });
}

/** Assigns a courier and AWB (tracking number) to a Shiprocket shipment. */
export async function assignAwb(shipmentId: number) {
  return call<{ response?: { data?: { awb_code?: string; courier_name?: string } } }>("POST", "/courier/assign/awb", { shipment_id: shipmentId });
}

export async function generateLabel(shipmentId: number) {
  return call<{ label_url?: string }>("POST", "/courier/generate/label", { shipment_id: [shipmentId] });
}

export async function trackAwb(awb: string) {
  return call<{ tracking_data?: { track_status?: number; shipment_status?: string; etd?: string; track_url?: string } }>("GET", `/courier/track/awb/${encodeURIComponent(awb)}`);
}

export async function cancelShipOrder(shiprocketOrderIds: number[]) {
  return call<unknown>("POST", "/orders/cancel", { ids: shiprocketOrderIds });
}
