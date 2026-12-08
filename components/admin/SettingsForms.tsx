"use client";

import { useState } from "react";
import { api, fromPaise, toPaise } from "@/lib/client/api";
import { Card, btnCls, inputCls } from "@/components/admin/ui";

export default function SettingsForms({ shipping, payments }: {
  shipping: { flatPaise: number; freeAbovePaise: number | null; pickupPincode: string | null };
  payments: { codEnabled: boolean; codMaxPaise: number };
}) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function save(key: "shipping" | "payments", value: unknown) {
    setMsg(null);
    try {
      await api("PUT", "/api/admin/settings", { key, value });
      setMsg({ ok: true, text: `${key === "shipping" ? "Shipping" : "Payment"} settings saved.` });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : "Failed" });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Shipping">
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const free = String(f.get("free") ?? "").trim();
          const pin = String(f.get("pincode") ?? "").trim();
          save("shipping", {
            flatPaise: toPaise(String(f.get("flat") ?? "0")),
            freeAbovePaise: free ? toPaise(free) : null,
            pickupPincode: pin || null,
          });
        }}>
          <label className="block text-sm font-semibold">Flat shipping charge (₹)<input name="flat" inputMode="decimal" defaultValue={fromPaise(shipping.flatPaise)} className={`${inputCls} mt-1`} /></label>
          <label className="block text-sm font-semibold">Free shipping above (₹, blank = never)<input name="free" inputMode="decimal" defaultValue={fromPaise(shipping.freeAbovePaise)} className={`${inputCls} mt-1`} /></label>
          <label className="block text-sm font-semibold">Pickup pincode (for courier quotes)<input name="pincode" inputMode="numeric" maxLength={6} defaultValue={shipping.pickupPincode ?? ""} className={`${inputCls} mt-1`} /></label>
          <button className={btnCls}>Save shipping</button>
        </form>
      </Card>
      <Card title="Cash on delivery">
        <form className="space-y-4" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const max = String(f.get("max") ?? "").trim();
          save("payments", { codEnabled: f.get("enabled") === "on", codMaxPaise: max ? toPaise(max) : 0 });
        }}>
          <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="enabled" defaultChecked={payments.codEnabled} /> Offer cash on delivery</label>
          <label className="block text-sm font-semibold">Maximum order for COD (₹, 0 = no limit)<input name="max" inputMode="decimal" defaultValue={fromPaise(payments.codMaxPaise)} className={`${inputCls} mt-1`} /></label>
          <button className={btnCls}>Save payments</button>
        </form>
      </Card>
      {msg && <p role="status" className={`lg:col-span-2 rounded-lg px-3 py-2 text-sm ${msg.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"}`}>{msg.text}</p>}
    </div>
  );
}
