"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/client/api";
import { fieldCls, labelCls, primaryBtnCls, secondaryBtnCls } from "@/components/account/ui";
import { normalizeIndianMobile } from "@/lib/phone";

type Props = { next: string; referralCode?: string };

const messageOf = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong. Please try again.");

/** Phone + WhatsApp one-time code sign-in. The code is sent on WhatsApp only. */
export default function WhatsAppSignIn({ next, referralCode }: Props) {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function requestCode(resend: boolean) {
    setError(null);
    setNotice(null);
    const normalized = normalizeIndianMobile(phone);
    if (!normalized) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    setBusy(true);
    try {
      const body = { phone: normalized, ...(name.trim() ? { name: name.trim() } : {}) };
      const res = await api<{ retryAfterSec: number }>("POST", resend ? "/api/auth/whatsapp/resend-otp" : "/api/auth/whatsapp/send-otp", body);
      setStep("code");
      setCode("");
      setCooldown(res.retryAfterSec ?? 60);
      setNotice("We sent a 6-digit code to your WhatsApp.");
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const normalized = normalizeIndianMobile(phone);
    if (!normalized) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    setBusy(true);
    try {
      await api("POST", "/api/auth/whatsapp/verify-otp", { phone: normalized, code, ...(referralCode ? { referralCode } : {}) });
      router.replace(next);
      router.refresh();
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  if (step === "phone") {
    return (
      <form
        className="space-y-5"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void requestCode(false);
        }}
      >
        <div>
          <label htmlFor="wa-phone" className={labelCls}>Mobile number</label>
          <div className="mt-2 flex">
            <span className="inline-flex items-center rounded-l-xl border border-r-0 border-line bg-mint px-4 text-sm font-semibold text-ink">+91</span>
            <input
              id="wa-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="98765 43210"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`${fieldCls} rounded-l-none`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="wa-name" className={labelCls}>Your name <span className="font-normal text-ink/50">(first time only)</span></label>
          <input id="wa-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={`${fieldCls} mt-2`} />
        </div>
        <p className="text-sm text-ink/65">We send a one-time code on WhatsApp to this number. We never send it by SMS.</p>
        {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
        <button type="submit" disabled={busy} className={primaryBtnCls}>
          {busy ? "Sending on WhatsApp…" : "Send code on WhatsApp"}
        </button>
      </form>
    );
  }

  return (
    <form className="space-y-5" noValidate onSubmit={verify}>
      <p className="text-sm text-ink/75">
        Enter the 6-digit code sent to <span className="font-semibold">+91 {phone.trim()}</span> on WhatsApp.
      </p>
      <div>
        <label htmlFor="wa-code" className={labelCls}>Code</label>
        <input
          id="wa-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          pattern="[0-9]{6}"
          required
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          className={`${fieldCls} mt-2 text-center font-mono text-xl tracking-[0.4em]`}
        />
      </div>
      {notice && !error && <p className="rounded-xl bg-mint px-4 py-3 text-sm text-ink/80">{notice}</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <button type="submit" disabled={busy || code.length !== 6} className={primaryBtnCls}>
        {busy ? "Verifying…" : "Verify and continue"}
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <button type="button" className="font-semibold text-accent underline-offset-4 hover:underline" onClick={() => { setStep("phone"); setError(null); setNotice(null); }}>
          Change number
        </button>
        <button type="button" disabled={busy || cooldown > 0} className={secondaryBtnCls} onClick={() => void requestCode(true)}>
          {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
        </button>
      </div>
    </form>
  );
}
