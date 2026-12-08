"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, fromPaise, toPaise } from "@/lib/client/api";
import { btnCls, btnGhostCls, inputCls } from "@/components/admin/ui";

const NEXT: Record<string, string[]> = {
  REQUESTED: ["APPROVED", "REJECTED"],
  APPROVED: ["PICKED_UP", "REJECTED"],
  PICKED_UP: ["RECEIVED"],
  RECEIVED: ["REFUNDED"],
};

export default function ReturnActions({ id, status, maxPaise }: { id: string; status: string; maxPaise: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const next = NEXT[status] ?? [];
  if (next.length === 0) return <span className="text-xs text-ink/50">Closed</span>;

  async function move(to: string, extra: Record<string, unknown> = {}) {
    setBusy(true);
    setErr(null);
    try {
      await api("PATCH", `/api/admin/returns/${id}`, { status: to, ...extra });
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {next.filter((s) => s !== "REFUNDED").map((s) => (
          <button key={s} className={s === "REJECTED" ? btnGhostCls : btnCls} disabled={busy} onClick={() => move(s)}>
            {s.replace(/_/g, " ").toLowerCase()}
          </button>
        ))}
      </div>
      {next.includes("REFUNDED") && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const amt = String(new FormData(e.currentTarget).get("amount") ?? "");
            move("REFUNDED", { refundAmountPaise: toPaise(amt) });
          }}
        >
          <input name="amount" required inputMode="decimal" placeholder={`₹ up to ${fromPaise(maxPaise)}`} className={`${inputCls} w-28`} />
          <button className={btnCls} disabled={busy}>Refund</button>
        </form>
      )}
      {err && <p role="alert" className="text-xs text-red-700">{err}</p>}
    </div>
  );
}
