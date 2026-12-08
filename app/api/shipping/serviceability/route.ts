import { route, readQuery, ok, errors } from "@/lib/server/http";
import { cartContext, findCart } from "@/lib/server/cart";
import { getAuthUser } from "@/lib/server/auth";
import { shippingConfig } from "@/lib/server/settings";
import { serviceability } from "@/lib/server/shiprocket";
import { serviceabilityQuerySchema } from "@/lib/validators/commerce";

const DEFAULT_UNIT_WEIGHT_KG = 0.5; // Assumed until product weights are captured.

/** Can we deliver to this pincode, and roughly when. The courier name and rate stay server-side. */
export const GET = route(async (req) => {
  const { pincode } = readQuery(req, serviceabilityQuerySchema);
  const cfg = await shippingConfig();
  if (!cfg.pickupPincode) throw errors.unprocessable("Delivery checks are not configured yet");

  const auth = await getAuthUser();
  const cart = await findCart(await cartContext(auth?.id));
  const units = (cart?.items ?? []).reduce((n, i) => n + i.quantity, 0);
  const weight = Math.max(DEFAULT_UNIT_WEIGHT_KG, units * DEFAULT_UNIT_WEIGHT_KG);

  const quote = await serviceability(pincode, cfg.pickupPincode, weight, false);
  return ok({ pincode, serviceable: quote !== null, etaDays: quote?.etdDays ?? null });
});
