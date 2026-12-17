"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Header link: "Sign in" for guests, "Account" for signed-in customers. Renders nothing until the check is done. */
export default function AccountLink({ light = false }: { light?: boolean }) {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { credentials: "same-origin" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { data?: { user: unknown } } | null) => {
        if (!cancelled) setSignedIn(Boolean(body?.data?.user));
      })
      .catch(() => {
        if (!cancelled) setSignedIn(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (signedIn === null) return null;
  return (
    <Link
      href={signedIn ? "/account" : "/account/sign-in"}
      className={`hidden whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-colors sm:inline-flex ${
        light ? "text-white hover:bg-white/15" : "text-accent hover:bg-mint"
      }`}
    >
      {signedIn ? "Account" : "Sign in"}
    </Link>
  );
}
