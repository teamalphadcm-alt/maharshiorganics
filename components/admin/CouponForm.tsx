"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, toPaise } from "@/lib/client/api";
import { btnCls, inputCls } from "@/components/admin/ui";

export default function CouponForm() {
  const router = useRouter();
  const [type, setType] = useState("PERCENT");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const t = String(f.get("type"));
    const num = (k: string) => (String(f.get(k) ?? "").trim() ? Number(f.get(k)) : null);
    const rupees = (k: string) => (String(f.get(k) ?? "").trim() ? toPaise(String(f.get(k))) : null);
    const body = {
      code: String(f.get("code") ?? ""),
      description: String(f.get("description") ?? "") || undefined,
      type: t,
      value: t === "PERCENT" ? Math.round(Number(f.get("percent")) * 100) : t === "FIXED" ? toPaise(String(f.get("rupees") ?? "0")) : 0,
      buyQuantity: t === "BUY_X_GET_Y" ? num("buy") : null,
      getQuantity: t === "BUY_X_GET_Y" ? num("get") : null,
      minOrderPaise: rupees("minOrder") ?? 0,
      maxDiscountPaise: t === "PERCENT" ? rupees("maxDiscount") : null,
      usageLimit: num("usageLimit"),
      perUserLimit: num("perUserLimit"),
      startsAt: String(f.get("startsAt") ?? "") || undefined,
      endsAt: String(f.get("endsAt") ?? "") || undefined,
      firstOrderOnly: f.get("firstOrderOnly") === "on",
      isAutomatic: f.get("isAutomatic") === "on",
      isActive: true,
    };
    setBusy(true);
    setErr(null);
    try {
      await api("POST", "/api/admin/coupons", body);
      (e.target as HTMLFormElement).reset();
      router.refresh();
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-sm">
      <input name="code" required placeholder="Code, e.g. WELCOME10" className={`${inputCls} uppercase`} />
      <input name="description" placeholder="Internal description" className={inputCls} />
      <select name="type" value={type} onChange={(e) => setType(e.target.value)} className={inputCls}>
        <option value="PERCENT">Percent off</option>
        <option value="FIXED">Fixed amount off</option>
        <option value="BUY_X_GET_Y">Buy X get Y free</option>
      </select>
      {type === "PERCENT" && (
        <>
          <input name="percent" type="number" step="0.01" min="0.01" max="100" required placeholder="Percent off (e.g. 10)" className={inputCls} />
          <input name="maxDiscount" inputMode="decimal" placeholder="Max discount ₹ (optional)" className={inputCls} />
        </>
      )}
      {type === "FIXED" && <input name="rupees" inputMode="decimal" required placeholder="Amount off ₹" className={inputCls} />}
      {type === "BUY_X_GET_Y" && (
        <div className="grid grid-cols-2 gap-2">
          <input name="buy" type="number" min="1" required placeholder="Buy" className={inputCls} />
          <input name="get" type="number" min="1" required placeholder="Get free" className={inputCls} />
        </div>
      )}
      <input name="minOrder" inputMode="decimal" placeholder="Minimum order ₹ (optional)" className={inputCls} />
      <div className="grid grid-cols-2 gap-2">
        <input name="usageLimit" type="number" min="1" placeholder="Total uses" className={inputCls} />
        <input name="perUserLimit" type="number" min="1" placeholder="Per customer" className={inputCls} />
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs">
        <label>Starts<input name="startsAt" type="date" className={`${inputCls} mt-1`} /></label>
        <label>Ends<input name="endsAt" type="date" className={`${inputCls} mt-1`} /></label>
      </div>
      <label className="flex items-center gap-2"><input type="checkbox" name="firstOrderOnly" /> First order only</label>
      <label className="flex items-center gap-2"><input type="checkbox" name="isAutomatic" /> Apply automatically (no code entry)</label>
      {err && <p role="alert" className="text-xs text-red-700">{err}</p>}
      <button className={btnCls} disabled={busy}>{busy ? "Creating…" : "Create coupon"}</button>
    </form>
  );
}
