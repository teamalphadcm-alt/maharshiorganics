import { route, ok } from "@/lib/server/http";
import { getAuthUser } from "@/lib/server/auth";
import { cartContext } from "@/lib/server/cart";
import { cartView } from "@/lib/server/cart-view";

export const GET = route(async () => {
  const auth = await getAuthUser();
  const view = await cartView(await cartContext(auth?.id), auth?.email);
  return ok(view);
});
