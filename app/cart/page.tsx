import type { Metadata } from "next";
import { getAuthUser } from "@/lib/server/auth";
import { cartContext } from "@/lib/server/cart";
import { cartView } from "@/lib/server/cart-view";
import CartView from "@/components/cart/CartView";

export const metadata: Metadata = { title: "Your cart", robots: { index: false, follow: false } };

/** Guests can build a cart; signing in happens at checkout, and their cart carries over. */
export default async function CartPage() {
  const auth = await getAuthUser();
  const view = await cartView(await cartContext(auth?.id), (auth?.email ?? undefined));

  return (
    <section className="bg-mint py-12 sm:py-16">
      <div className="container-x mx-auto max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">Cart</p>
        <h1 className="font-display mt-2 text-4xl text-accent">Your cart</h1>
        <div className="mt-8">
          <CartView initial={view} />
        </div>
      </div>
    </section>
  );
}
