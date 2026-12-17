"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag } from "lucide-react";
import { CART_CHANGED_EVENT, type CartData } from "@/lib/client/cart";

/** Header cart icon with the item count. Refreshes whenever the cart changes on this page. */
export default function CartLink({ light = false }: { light?: boolean }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = () =>
      fetch("/api/cart", { credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then((body: { data?: CartData } | null) => {
          if (!cancelled) setCount(body?.data?.itemCount ?? 0);
        })
        .catch(() => {
          if (!cancelled) setCount(0);
        });
    load();
    window.addEventListener(CART_CHANGED_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(CART_CHANGED_EVENT, load);
    };
  }, []);

  return (
    <Link
      href="/cart"
      aria-label={count ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart"}
      className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full transition-colors ${light ? "text-white hover:bg-white/15" : "text-accent hover:bg-mint"}`}
    >
      <ShoppingBag className="h-5 w-5" strokeWidth={1.6} />
      {count !== null && count > 0 && (
        <span className="absolute -right-0.5 -top-0.5 grid min-h-5 min-w-5 place-items-center rounded-full bg-clay px-1 text-[11px] font-bold leading-none text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
