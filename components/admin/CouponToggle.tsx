"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { btnGhostCls } from "@/components/admin/ui";

export default function CouponToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      className={btnGhostCls}
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await api("PATCH", `/api/admin/coupons/${id}`, { isActive: !isActive }).catch(() => undefined);
        setBusy(false);
        router.refresh();
      }}
    >
      {isActive ? "Deactivate" : "Activate"}
    </button>
  );
}
