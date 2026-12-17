import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/server/db";
import { getAuthUser } from "@/lib/server/auth";
import { cartContext } from "@/lib/server/cart";
import { cartView } from "@/lib/server/cart-view";
import { paymentConfig } from "@/lib/server/settings";
import CheckoutForm from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };

const PINCODE = /^[1-9][0-9]{5}$/;

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<{ pincode?: string }> }) {
  const { pincode: rawPincode } = await searchParams;
  const pincode = rawPincode && PINCODE.test(rawPincode) ? rawPincode : "";
  const auth = await getAuthUser();
  if (!auth) redirect("/account/sign-in?next=/checkout");

  const user = await db.user.findUniqueOrThrow({
    where: { id: auth.id },
    select: { name: true, email: true, phone: true, emailVerifiedAt: true },
  });

  if (!user.emailVerifiedAt) {
    return (
      <Shell>
        <h1 className="font-display text-3xl text-accent">Verify your email to continue</h1>
        <p className="mt-3 text-sm text-ink/70">We send your order updates to your email address, so please verify it before placing an order.</p>
        <Link href="/account/verify" className="mt-6 inline-flex rounded-full bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover">
          Enter verification code
        </Link>
      </Shell>
    );
  }

  const [cart, pay] = await Promise.all([
    cartView(await cartContext(auth.id), auth.email ?? undefined, pincode ? { pincode, cod: false } : undefined),
    paymentConfig(),
  ]);

  if (cart.lines.length === 0) {
    return (
      <Shell>
        <h1 className="font-display text-3xl text-accent">Your cart is empty</h1>
        <p className="mt-3 text-sm text-ink/70">Add something to your cart before checking out.</p>
        <Link href="/products" className="mt-6 inline-flex rounded-full bg-accent px-6 py-3 font-semibold text-white hover:bg-accent-hover">
          Browse products
        </Link>
      </Shell>
    );
  }

  return (
    <section className="bg-mint py-12 sm:py-16">
      <div className="container-x mx-auto max-w-5xl">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-clay">Checkout</p>
        <h1 className="font-display mt-2 text-4xl text-accent">Delivery and payment</h1>
        <div className="mt-8">
          <CheckoutForm
            defaults={{ name: user.name, email: user.email ?? "", phone: user.phone ?? "" }}
            codEnabled={pay.codEnabled}
            initialPincode={pincode}
            cart={cart}
          />
        </div>
      </div>
    </section>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-mint py-16 sm:py-24">
      <div className="container-x">
        <div className="mx-auto max-w-md rounded-3xl border border-line bg-canvas p-8 shadow-soft sm:p-10">{children}</div>
      </div>
    </section>
  );
}
