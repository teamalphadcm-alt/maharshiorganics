"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, fromPaise, toPaise } from "@/lib/client/api";
import { Card, btnCls, btnDangerCls, inputCls } from "@/components/admin/ui";

const NEXT_STATUSES = ["CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"] as const;

export default function OrderActions(props: {
  orderId: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  refundablePaise: number;
  canRefund: boolean;
  canManage: boolean;
}) {
  const router = useRouter();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(label: string, fn: () => Promise<unknown>) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: `${label} done.` });
      router.refresh();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Failed" });
    } finally {
      setBusy(false);
    }
  }

  const id = props.orderId;
  return (
    <Card title="Actions">
      {msg && <p role="status" className={`mb-4 rounded-lg px-3 py-2 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}

      {props.canManage && (
        <form
          className="mb-6 space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run("Status update", () => api("PATCH", `/api/admin/orders/${id}/status`, { status: f.get("status"), note: f.get("note") || undefined }));
          }}
        >
          <label className="block text-sm font-semibold">Move to
            <select name="status" defaultValue="" required className={`${inputCls} mt-1`}>
              <option value="" disabled>Choose a status</option>
              {NEXT_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, " ").toLowerCase()}</option>)}
            </select>
          </label>
          <input name="note" placeholder="Note for the timeline (optional)" className={inputCls} />
          <button className={btnCls} disabled={busy}>Update status</button>
          <p className="text-xs text-ink/50">Only moves allowed by the order flow are accepted. Cancelling a paid order refunds it.</p>
        </form>
      )}

      {props.canManage && (
        <div className="mb-6 border-t border-line pt-6">
          <p className="mb-3 text-sm font-semibold">Shipping</p>
          <button className={btnCls} disabled={busy || props.paymentMethod === "RAZORPAY" && props.paymentStatus !== "PAID"} onClick={() => run("Shipment", () => api("POST", `/api/admin/orders/${id}/shipment`, {}))}>
            Create Shiprocket shipment
          </button>
          <p className="mt-2 text-xs text-ink/50">Uses the default parcel size (20 × 15 × 10 cm, 0.5 kg) until product weights are set.</p>
        </div>
      )}

      {props.canRefund && props.refundablePaise > 0 && props.paymentMethod === "RAZORPAY" && (
        <form
          className="space-y-3 border-t border-line pt-6"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const amount = String(f.get("amount") ?? "").trim();
            run("Refund", () => api("POST", `/api/admin/orders/${id}/refund`, {
              amountPaise: amount ? toPaise(amount) : undefined,
              reason: String(f.get("reason") ?? ""),
            }));
          }}
        >
          <p className="text-sm font-semibold">Refund</p>
          <input name="amount" inputMode="decimal" placeholder={`Amount in ₹ (max ${fromPaise(props.refundablePaise)}; blank = full)`} className={inputCls} />
          <input name="reason" required minLength={3} placeholder="Reason" className={inputCls} />
          <button className={btnDangerCls} disabled={busy}>Issue refund</button>
        </form>
      )}
    </Card>
  );
}
