"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { secondaryBtnCls } from "@/components/account/ui";

/** Ends the server-side session and clears the cookie. */
export default function SignOutButton({ redirectTo = "/", className = secondaryBtnCls }: { redirectTo?: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className={className}
      onClick={async () => {
        setBusy(true);
        await api("POST", "/api/auth/logout").catch(() => undefined);
        router.replace(redirectTo);
        router.refresh();
      }}
    >
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}
