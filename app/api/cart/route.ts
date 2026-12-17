import { route, ok, readQuery, clientIp } from "@/lib/server/http";
import { consumeRateLimit } from "@/lib/server/rate-limit";
import { getAuthUser } from "@/lib/server/auth";
import { cartContext } from "@/lib/server/cart";
import { cartView } from "@/lib/server/cart-view";
import { cartQuerySchema } from "@/lib/validators/commerce";

/** The cart as the browser shows it. With ?pincode= the delivery charge is quoted for that address. */
export const GET = route(async (req) => {
  const q = readQuery(req, cartQuerySchema);
  const auth = await getAuthUser();
  // Each pincode check calls the courier API, so it is limited per visitor.
  if (q.pincode) await consumeRateLimit(`cart-quote:${clientIp(req) ?? "unknown"}`, 60, 600);
  const delivery = q.pincode ? { pincode: q.pincode, cod: q.cod === "1" } : undefined;
  const view = await cartView(await cartContext(auth?.id), (auth?.email ?? undefined), delivery);
  return ok(view);
});
