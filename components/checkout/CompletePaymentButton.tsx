"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { payWithRazorpay, type RazorpayPaymentDetails } from "@/lib/client/razorpay";
import { primaryBtnCls } from "@/components/account/ui";

/** Starts (or resumes) payment for an unpaid online order and reloads the page with the result. */
export default function CompletePaymentButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function onPay() {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api<{ payment: RazorpayPaymentDetails }>("POST", `/api/orders/${orderId}/pay`);
      const outcome = await payWithRazorpay(res.payment, (msg) => setNotice(msg));
      if (outcome.kind === "failed") {
        setError(outcome.message);
        return;
      }
      if (outcome.kind === "dismissed") {
        setNotice("Payment was not completed. You can try again.");
        return;
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start payment. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <button type="button" onClick={onPay} disabled={busy} className={`${primaryBtnCls} sm:w-auto`}>
        {busy ? "Opening payment…" : "Complete payment"}
      </button>
      {notice && <p role="status" className="text-sm text-ink/70">{notice}</p>}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
