"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { btnGhostCls, inputCls } from "@/components/admin/ui";

export default function StockAdjuster({ variantId, label }: { variantId: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  return (
    <form
      className="flex flex-wrap items-end gap-2 border-t border-line pt-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setErr(null);
        try {
          await api("POST", "/api/admin/inventory/adjust", {
            variantId,
            change: Number(f.get("change")),
            note: String(f.get("note") ?? "") || undefined,
          });
          (e.target as HTMLFormElement).reset();
          router.refresh();
        } catch (error) {
          setErr(error instanceof Error ? error.message : "Failed");
        } finally {
          setBusy(false);
        }
      }}
    >
      <label className="text-xs font-semibold">Change stock: {label}
        <input name="change" type="number" required placeholder="+10 or −2" className={`${inputCls} mt-1 w-32`} />
      </label>
      <input name="note" placeholder="Reason (optional)" className={`${inputCls} w-48`} />
      <button className={btnGhostCls} disabled={busy}>Apply</button>
      {err && <p role="alert" className="w-full text-xs text-red-700">{err}</p>}
    </form>
  );
}
